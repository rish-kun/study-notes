# Instruction Level Parallelism I: Dynamic Scheduling and Tomasulo's Algorithm {slides:L37-25} {#l37b-instruction-level-parallelism-i}

The [first half of this lecture](#l37a-instruction-level-parallelism-i) let the compiler reorder instructions to hide stalls, for example by [loop unrolling](#l37a-loop-unrolling). That works only when the compiler knows, before the program runs, how long each instruction takes. A load that misses in the cache can take any number of cycles, and the compiler cannot know that in advance. While such a load waits, every instruction behind it waits too, even the ones that do not need its value.

Slide 25 is the title slide of this part: "Overcoming Data Hazards with Dynamic Scheduling". A data hazard, as in [the Lecture 21 notes](#l21a-pipelined-hazards), is a case where an instruction needs a value that an earlier instruction has not produced yet. In this part the hardware, not the compiler, reorders the instructions while the program runs. Then a data hazard need not hold up the instructions that do not use the missing value.

## Why Dynamic Scheduling {slides:L37-26} {#l37b-why-dynamic}

A pipeline meets data hazards often. This section asks what the pipelines of the earlier lectures do when forwarding cannot remove a hazard, and what a pipeline could do instead.

### Static against Dynamic Scheduling {#l37b-static-vs-dynamic}

The pipelines of Lectures 21 and 25 run the instructions in exactly the order the compiler left them. Slide 26 calls this **static pipeline scheduling**: the order is fixed before the program runs. The slide draws, as a flowchart, what such a pipeline does with each instruction.

1. **Is there a data hazard?** If not, the instruction goes on with normal pipeline processing.
2. **If there is one, can the value be bypassed?** Bypassing is another word for [forwarding](#l21a-forwarding-unit): taking the value from a pipeline register before it reaches the register file. If forwarding works, the instruction goes on with normal processing.
3. **If forwarding cannot help, stall the instruction.** It waits, then goes on with normal processing. Every instruction behind it waits as well, because the pipeline keeps program order.

A small case from Lecture 21: a load word instruction, `lw`, followed at once by an instruction that uses its result. Forwarding cannot bring the loaded value back in time, so the [hazard detection unit](#l21a-hazard-detection-unit) stalls the user for one cycle. The instruction after the user is held up for that cycle too, even if it needs nothing from the load.

Instruction level parallelism (ILP) means that several instructions are in progress at the same time. The slide writes beside the stall box: "Dynamic scheduling reduces this stall via ILP: Instruction Level Parallelism". The slide states its goal as getting "as many instructions as possible executing in parallel while respecting dependencies". Respecting dependences means that each instruction still gets its values from the instructions it depends on. {{fig:l37b-static-vs-dynamic-flow}} redraws the flowchart; in the drawings of this chapter, red marks an instruction that is held up.

:::diagram l37b-static-vs-dynamic-flow
Slide 26's flowchart: what a statically scheduled pipeline does with a data hazard, and the stall that dynamic scheduling attacks.
:::

:::explain
The flowchart shows the three outcomes for one instruction in a statically scheduled pipeline. Start at the box on the left and follow the two diamonds. "No" at the first diamond leads straight down to normal pipeline processing, and "Yes" at the second leads to forwarding. Find the red box where the path from "No" at the second diamond ends: that stall is the one dynamic scheduling reduces. All three paths end in the same processing box, because a stalled instruction does go on after its wait.
:::

The two kinds of scheduling differ in who chooses the order and when.

| | Static scheduling | Dynamic scheduling |
| :- | :- | :- |
| Who reorders the instructions | the compiler (or the programmer) | the hardware |
| When | before the program runs | while the program runs |
| A hazard that forwarding cannot fix | the instruction stalls, and all later instructions wait behind it | later instructions that do not need the missing value go ahead |
| Delays it can plan around | those the compiler knows, such as fixed latencies | also delays found only while running, such as a cache miss |

{slides:L37-27}

Slide 27 defines the idea. **Dynamic scheduling** means that the hardware rearranges the order in which instructions execute, to reduce stalls. It must keep two things that the [first half of the lecture](#l37a-instruction-level-parallelism-i) set out. The first is data flow: each instruction gets its values from the same instructions as in program order. The second is exception behaviour: reordering must not change which exceptions the program raises.

The slide lists five advantages.

- **It handles dependences that are unknown at compile time.** The compiler sees only register names and address expressions. For example (an instance these notes add), whether the store `S.D F4,0(R1)` and the load `L.D F6,0(R2)` touch the same word depends on the values in `R1` and `R2`. The hardware sees those values while the program runs.
- **It allows the processor to tolerate unpredictable delays such as cache misses.** The slide says how: by "executing other code while waiting for the miss to resolve". So while a load misses, instructions that do not need the loaded value can still run.
- **It allows code compiled for one pipeline to run efficiently on a different pipeline.** The hardware reorders for its own latencies, so a schedule made for other latencies does not have to be redone.
- **It simplifies the compiler**, because the compiler no longer has to find the best order by itself.
- **Hardware speculation builds on it.** The slide calls speculation "a technique with significant performance advantages". It means running instructions before the processor knows whether a branch lets them run; [Lecture 42](#l42-instruction-level-parallelism-ii) teaches it.

### Letting Instructions Pass a Stall {slides:L37-28} {#l37b-pass-the-stall}

A stalled instruction should not hold up instructions that do not need its result. Slide 28 shows this on three floating point (FP) instructions.

```text
DIVD  F0,F2,F4
ADDD  F10,F0,F8
SUBD  F12,F8,F14
```

`DIVD` divides two double precision FP numbers, `ADDD` adds and `SUBD` subtracts. The first register is the destination and the other two are the sources. Other slides of this deck spell the same operations `DIV.D`, `ADD.D` and `SUB.D`, and later `MULTD` and `MUL.D` for multiply: both spellings name the same operations.

`ADDD` reads `F0`, which `DIVD` writes. A divide takes many cycles, so `ADDD` must wait for it. This is a true dependence, which can cause a read after write (RAW) hazard ([dependences](#l37a-data-dependences)). `SUBD` reads only `F8` and `F14`, and neither earlier instruction writes them. Yet in a pipeline that keeps program order, `SUBD` waits behind the stalled `ADDD`.

:::keyidea Let instructions behind a stall go ahead
The slide writes: **Allow instructions behind stall to proceed**. An instruction that does not need the missing value should run while the stalled one waits.
:::

To **issue** an instruction is to send it from decode towards the unit that will execute it. In a dynamically scheduled pipeline the slide keeps one thing in order: "all instructions still pass through issue stage in order". This is **in-order issue**. After issue, the order may change in two ways.

- **Out-of-order execution:** an instruction starts executing before an earlier one does. Here `SUBD` starts while `ADDD` still waits for `F0`.
- **Out-of-order completion:** an instruction finishes before an earlier one. Here `SUBD` finishes before `ADDD`, which the slide gives as its example.

So the notes must tell apart the cycle in which an instruction begins execution and the cycle in which it completes. Between the two, the slide says, the instruction is **in execution**. {{fig:l37b-stall-blocks}} puts the two orders side by side; amber marks an instruction that is executing.

:::diagram l37b-stall-blocks
Slide 28's three instructions over time: in order, the subtract waits behind the stalled add; out of order, it runs during the divide.
:::

:::explain
The drawing shows one bar per instruction, with time running to the right, in two panels. Read the upper panel first: `ADDD` waits in red until the divide ends, and `SUBD` waits in red behind it, although it needs nothing from either. Compare the lower panel, where the amber bar of `SUBD` lies under the long amber bar of `DIVD`. Find the place where `SUBD` finishes in each panel. The drawing carries no cycle numbers; {{q:l37b-q-pass-the-stall}} adds them.
:::

The slide ends with a warning about two more kinds of hazard, write after read (WAR) and write after write (WAW). Dynamic execution "creates WAR and WAW hazards and makes exceptions harder". Take a fourth instruction that writes `F8`, say `MULTD F8,F2,F4`. Out of order, it could finish while `ADDD` still waits for `F0`. `ADDD` would then read the new `F8`, not the one it should see. That is a WAR hazard. In the same way, a later instruction that writes `F10` and finishes before `ADDD` would have its value overwritten by `ADDD`'s late write: a WAW hazard. Exceptions get harder too. If `DIVD` raises an exception after `SUBD` has already written `F12`, the registers no longer look as if the program had stopped at `DIVD` ([precise interrupts](#l37c-precise-interrupts)).

### Splitting ID into Issue and Read Operands {slides:L37-29} {#l37b-issue-read-operands}

An instruction that waits for an operand needs a place to wait where it does not block the instructions behind it. In the five stage pipeline an instruction that must wait for an operand waits in the instruction decode (ID) stage. While it waits there, no instruction behind it can pass.

Slide 29 says that the simple pipeline checks both kinds of hazard in this one stage, ID, "also called Instruction Issue". A structural hazard means two instructions need the same piece of hardware at the same time. The fix is to split ID into two stages.

- **Issue:** decode the instruction and check for structural hazards. Instructions pass this stage in program order.
- **Read operands:** wait until there is no data hazard, then read the operands. An instruction waiting here does not stop the next one from issuing.

On slide 28's three instructions: `ADDD` issues and then waits in read operands for `F0`. `SUBD` issues in the next cycle, finds `F8` and `F14` ready and reads them at once. {{fig:l37b-issue-read-operands}} shows the split.

:::diagram l37b-issue-read-operands
Slide 29's split: the single ID stage of the five stage pipeline becomes Issue followed by Read operands, with a place to wait between them.
:::

:::explain
The upper row is the five stage pipeline, with ID drawn as one blue box. The lower row splits that box into Issue and Read operands, and adds a waiting area between them. Follow `ADDD` into the waiting area in red, and find `SUBD` passing it to reach Read operands first.
:::

So in a dynamically scheduled pipeline, issue keeps program order, and after issue each instruction waits for its own operands, not for the instructions ahead of it.

## Tomasulo's Algorithm {slides:L37-30} {#l37b-tomasulo}

Splitting ID says where instructions wait, but not how the hardware keeps track of who waits for which value. Tomasulo's algorithm is a complete design that does this. The rest of this chapter studies it.

### Where It Came From {#l37b-tomasulo-origin}

**Tomasulo's algorithm** was designed for the FP unit of the IBM (International Business Machines) 360/91, a 1966 computer. Slide 30 gives four reasons why it looks the way it does.

- **Before caches.** The 360/91 had no cache, so every memory access had a long latency. A design that lets other instructions run during those waits was worth a lot.
- **High performance without special compilers.** The hardware does the reordering, so ordinary compiled code runs fast.
- **Few registers.** The 360 had only 4 FP registers. That "prevented interesting compiler scheduling", because a compiler needs spare registers to reorder code. For example, the [loop unrolled four times](#l37a-loop-unrolling) uses four pairs of registers plus `F2`: $4 \times 2 + 1 = 8 + 1 = 9$ FP registers, more than twice the 360's 4.
- **Renaming in hardware.** So Tomasulo looked for a way to get more effective registers, and found register renaming done by the hardware.

The slide asks why a 1966 computer is worth studying. Its answer: "The descendants of this have flourished", for example the Alpha 21264, the Pentium 4, the AMD (Advanced Micro Devices) Opteron and the Power 5.

### The Tomasulo Organisation {slides:L37-31} {#l37b-tomasulo-organization}

A waiting instruction needs a place to sit with the operands it already has. It also needs a way to receive the missing operand the moment it is computed. Slide 31 gives Tomasulo's answers. Take a small case: `MUL.D F0,F2,F4` has just been sent to a multiply unit, and `ADD.D F6,F0,F8` comes next. `ADD.D` needs `F0` from the multiply.

- **Reservation stations.** Control and buffers sit with the functional units. A **functional unit** (FU) is the hardware that does one kind of operation, such as the FP adder. Each FU has a few buffers in front of it called **reservation stations**: each one holds one issued instruction and its operands until it can execute. Here `MUL.D` sits in a multiply station named Mult1, and `ADD.D` in an add station named Add1.
- **Register renaming.** When an instruction issues, each source register name is replaced by its value, or by the name of the station that will produce it. Here `ADD.D` gets "Mult1" in place of `F0`, and the value of `F8` in place of `F8`. These station names are called **tags**. They have nothing to do with the tag of a cache address in Lecture 30: here a tag names a station. Replacing names this way is [register renaming](#l37a-data-dependences), done here by the hardware.
- **Renaming avoids WAR and WAW hazards.** `ADD.D` has already copied the value of `F8`. So a later instruction that writes `F8` cannot change what `ADD.D` uses, and no WAR hazard can happen.
- **More names than registers.** The slide writes: "More reservation stations than registers, so can do optimizations compilers can't!" The tags are the extra names that the compiler did not have.
- **The common data bus.** A result does not go to the waiting stations through the registers. It goes out on the **common data bus** (CDB), which broadcasts each result to all FUs at once. Here the multiply's result goes out with the tag Mult1, and Add1 takes it because it waits for Mult1.
- **No RAW hazard.** An instruction executes only when both its operands are there. `ADD.D` cannot start with a stale `F0`, because it holds no `F0` value until Mult1's result arrives.
- **Loads and stores** are treated like FUs, with stations of their own: load buffers and store buffers.

{slides:L37-32}

Slide 32 draws the whole organisation, and {{fig:l37b-tomasulo-organization}} redraws it. The stations and the units are amber, as on the slide, and the CDB is violet.

:::diagram l37b-tomasulo-organization
Slide 32's Tomasulo organisation: the FP op queue, FP registers, load and store buffers, the add and multiply reservation stations in front of their units, and the common data bus.
:::

:::explain
The drawing shows where each part sits and how values travel. Start at the FP op queue at the top: an instruction leaves it into one of the amber stations, Add1 to Add3 or Mult1 and Mult2. It takes its operands from the FP registers along the plain lines. Then follow the violet CDB at the bottom: it starts at the outputs of the load buffers, the FP adders and the FP multipliers. It ends at the FP registers, at every station and at the store buffers. Find the arrow marked "From Mem" into Load1 to Load6 and the arrow marked "To Mem" out of the store buffers.
:::

| Part on slide 32 | How many | What it does |
| :- | :- | :- |
| FP op queue | one queue | Holds the FP instructions in program order until they issue. |
| FP registers | the register file | Gives operands to issuing instructions, and takes results from the CDB. |
| Load buffers | six, Load1 to Load6 | Each holds one load waiting for memory ("From Mem"), then sends the loaded value onto the CDB. |
| Store buffers | three drawn | Each holds one store and the value to store until it goes "To Mem". |
| Add stations | three, Add1 to Add3 | Hold instructions for the FP adders, which add and subtract. |
| Multiply stations | two, Mult1 and Mult2 | Hold instructions for the FP multipliers, which multiply and divide. |
| CDB | one bus | Carries each result, with its tag, to the registers, the stations and the store buffers. |

{slides:L37-33}

Slide 33 lists what a reservation station holds. The two source operands of an instruction are called j and k: in `ADD.D F6,F0,F8`, j is `F0` and k is `F8`. The slides write a register value as `R(F8)`, which means the value in `F8` when the instruction issues.

| Field | What it holds | Add1 in the small case |
| :- | :- | :- |
| Busy | Yes when the station, or its FU, is in use | Yes |
| Op | The operation the unit must do, for example add or subtract | `ADD.D` |
| Vj, Vk | The values of the source operands j and k, once known | Vj empty; Vk = `R(F8)` |
| Qj, Qk | The tag of the station that will produce operand j or k. The slide writes "Qj,Qk=0 => ready": 0, or an empty cell, means the value is already in Vj or Vk | Qj = Mult1; Qk empty |

For each operand exactly one of the two fields is used: a value in V, or a tag in Q. Load and store buffers carry fewer fields. For a load, the slide says, "the Vk field is used to hold the offset field". A store buffer has a V field for the value to be stored. It has only one Q field, which the slide calls Qi: the station that will produce that value.

Beside the stations sits one more table. The **register result status** gives, for each register, the station that will write it. The slide says it is "blank when no pending instructions that will write that register". In the small case it shows `F0`: Mult1 and `F6`: Add1. This table is what stops WAW hazards. Suppose a later instruction also writes `F6`. Then `F6`'s cell moves to that instruction's station, and Add1's older result no longer goes into `F6`. {{fig:l37b-reservation-station-entry}} shows Add1 and this table together; green marks a value that is ready, and blue a tag whose value is still awaited.

:::diagram l37b-reservation-station-entry
One reservation station entry with every field of slide 33 named, filled for Add1 holding ADD.D F6,F0,F8, with the register result status below it.
:::

:::explain
The upper row is the Add1 entry, with one box per field and a note under each box. Start at the two value fields: Vk is green because it already holds `R(F8)`. Then look at the two tag fields: Qj is blue because it holds the tag Mult1, the station that will produce `F0`. Find the register result status row at the bottom, and the cell of `F6` that names Add1.
:::

So in Tomasulo's organisation an instruction carries values and tags, not register names, and every result reaches the waiting stations over one shared bus.

### The Three Stages {slides:L37-34} {#l37b-three-stages}

Each instruction now passes three stages, and each stage has a condition. An instruction that does not meet the condition waits in that stage. Slide 34 names the stages; here they run on the small case first. The number of clock cycles an operation takes to execute is its **execution latency**; take 10 for the multiply and 2 for the add.

In cycle 1 `MUL.D F0,F2,F4` issues to Mult1. No station is about to write `F2` or `F4`, so both values go into Vj and Vk at once. The multiply executes in the next 10 cycles, 2 to 11, so it completes in cycle $1 + 10 = 11$. In cycle 2 `ADD.D F6,F0,F8` issues to Add1 with Qj = Mult1 and Vk = `R(F8)`. It waits, watching the CDB. In cycle 12 Mult1 puts its result on the CDB with the tag Mult1. Add1 sees its Qj match and takes the value; register `F0` takes it too, and Mult1 is free again. The add executes in cycles 13 and 14, so it completes in cycle $12 + 2 = 14$ and writes in cycle 15.

:::steps The three stages of Tomasulo's algorithm {#l37b-three-stages-steps}
Every instruction runs these three steps once, in this order. The register result status and the CDB are as defined above.

1. **Issue.** Take the next instruction from the FP op queue, in program order, at most one per cycle.
   - *A station of the right kind is free:* put the instruction in it, so there is no structural hazard. For each source register, look at its register result status. If it names a station, copy that tag into Qj or Qk. If it names none, copy the register's value into Vj or Vk. If the named station writes its result in this same cycle, take that value from the CDB into Vj or Vk. Then write this station's tag into the register result status of the destination register.
   - *No station of that kind is free:* a structural hazard. The instruction stays in the queue, and every instruction behind it waits too, because issue is in order. Try again in the next cycle.
2. **Execute.** The slide marks it "(EX)".
   - *Both operands are values:* execute. The instruction runs for the next execution latency cycles.
   - *An operand is still a tag:* watch the CDB. When a result with that tag appears, take its value, then go back to the first branch of this step.
3. **Write result.** The slide marks it "(WB)". In the cycle after execution completes, put the result on the CDB with this station's tag.
   - *Another result is on the CDB in that cycle:* wait one cycle and try again. The slides never show this case; these notes, like the widget, let the instruction that is earlier in program order go first.
   - Every station whose Qj or Qk holds this tag takes the value. A register takes it only if its register result status still names this tag. If a later instruction has renamed that register since, the register keeps waiting for the later one.
   - Mark the station free. The slides show it free in its write cycle; a new instruction can take it from the next cycle.
:::

The CDB is what makes step 3 work. Slide 34 contrasts it with a normal bus. A normal data bus carries data and a destination: a "go to" bus. The CDB carries data and its source: a "come from" bus. On this machine that is 64 bits of data plus 4 bits that name the source unit. A waiting unit takes the data if the source is the one it expects, so one write reaches every unit that needs it: the CDB "does the broadcast". {{fig:l37b-three-stages-flow}} draws the three stages with the broadcast.

:::diagram l37b-three-stages-flow
The three stages of slide 34 as a flow: Issue needs a free station, Execute needs both operands, and Write result broadcasts on the CDB to every waiting station and register.
:::

:::explain
The three boxes from left to right are the three stages, with the condition to leave each one written under it. Follow the violet CDB out of Write result: it fans out to the stations, the store buffers and the registers, each of which compares the tag. Find the loop marked "watch the CDB", where an instruction whose operand is a tag waits in Execute.
:::

The cycle numbers come from three counts. The small case gives the numbers.

:::formula Cycle counts used in this chapter {#l37b-cycle-counts}
$$
\text{ready cycle} = \text{issue cycle, or the cycle the last missing operand is written on the CDB}
$$

$$
\text{completion cycle} = \text{ready cycle} + \text{execution latency}
$$

$$
\text{write cycle} = \text{completion cycle} + 1 \quad \text{(when the CDB is free)}
$$
:::

Here `MUL.D` has its ready cycle in its issue cycle, 1, while `ADD.D` has its ready cycle in cycle 12, when Mult1 writes.

So each instruction issues when a station is free, executes when its operands have arrived, and writes once on the CDB to everyone who waits for it.

## The Six-Instruction Example {slides:L37-35} {#l37b-example}

Slides 35 to 57 run Tomasulo's algorithm on six instructions, one slide per clock cycle. This worked example follows them and computes every cycle from the three stages and the cycle counts.

### The Listing and the Latencies {#l37b-example-setup}

The example mixes two loads with four FP operations of very different lengths. Watch which instructions overtake which.

**Given.** Slide 35's six instructions, in its spelling:

```text
1. L.D    F6, 34(R2)
2. L.D    F2, 45(R3)
3. MUL.D  F0, F2, F4
4. SUB.D  F8, F2, F6
5. DIV.D  F10, F0, F6
6. ADD.D  F6, F8, F2
```

The tables from slide 37 on spell them `LD`, `MULTD`, `SUBD`, `DIVD` and `ADDD`. Slide 35 lists instruction 4 as `SUB.D F8, F2, F6`, which computes `F2` minus `F6`. Every table writes it as `SUBD F8 F6 F2`, with j = `F6` and k = `F2`, which computes `F6` minus `F2`. These notes follow the tables, because every later cycle is read from them. The swap changes only the value of the result, not any cycle number: either way one source is `F2` and the other `F6`.

{slides:L37-36}

Slide 36 gives the execution latencies: load 2 clock cycles, add or subtract 2, multiply 10 and divide 40. Slide 35 gives the same speeds in its corner. In the [first half of the lecture](#l37a-loop-unrolling), "latency" meant the number of stall cycles needed between a producer and a user. From here on it means the number of cycles an operation takes to execute.

{slides:L37-37}

Slide 37 shows the three tables at cycle 0, all empty. The slide's green labels name the parts: "Instruction stream", "3 Load/Buffers", "3 FP Adder R.S." and "2 FP Mult R.S.", where R.S. stands for reservation stations.

The **instruction status** table lists the instructions and the cycles of their three stages. Its columns j and k hold the two sources; for a load they hold the offset and the base register, "34+" and `R2`.

| # | Instruction | Destination | j | k | Issue | Exec comp | Write result |
| :- | :- | :- | :- | :- | :- | :- | :- |
| 1 | `LD` | `F6` | 34+ | `R2` | | | |
| 2 | `LD` | `F2` | 45+ | `R3` | | | |
| 3 | `MULTD` | `F0` | `F2` | `F4` | | | |
| 4 | `SUBD` | `F8` | `F6` | `F2` | | | |
| 5 | `DIVD` | `F10` | `F0` | `F6` | | | |
| 6 | `ADDD` | `F6` | `F8` | `F2` | | | |

The load buffers have only two columns, Busy and Address. The tables show three of them, Load1 to Load3, while slide 32 draws six. The example has two loads, so three buffers are enough and no cycle changes.

| Load buffer | Busy | Address |
| :- | :- | :- |
| Load1 | No | |
| Load2 | No | |
| Load3 | No | |

The reservation stations table has one row per station. Above Vj and Vk the slide writes S1 and S2, for source 1 and source 2. Above Qj and Qk it writes RS (reservation station), for the station that will produce each source. The extra column **Time** is labelled "FU count down": it gives the cycles left until the station's execution completes.

| Time | Name | Busy | Op | Vj | Vk | Qj | Qk |
| :- | :- | :- | :- | :- | :- | :- | :- |
| | Add1 | No | | | | | |
| | Add2 | No | | | | | |
| | Add3 | No | | | | | |
| | Mult1 | No | | | | | |
| | Mult2 | No | | | | | |

The register result status row is labelled FU and has one cell for each of `F0`, `F2`, `F4` up to `F30`; all cells are empty at cycle 0. Beside it, "Clock" is the clock cycle counter. Slide 33 says a cell is blank when no write is pending. Once a value has arrived, the slides write the value in the cell instead, to show what the register now holds.

The values get names of their own. `M(A1)` is the word that Load1 brings from memory, where A1 is Load1's address, 34 plus the value in `R2`. In the same way `M(A2)` is the word from Load2, at address A2, 45 plus the value in `R3`. `R(F4)` is the value in `F4`, as in the small case.

**Find.** For each instruction, the cycles in which it issues, completes execution and writes its result, and the three tables after every cycle.

**Method.** Apply [the three stages](#l37b-three-stages-steps) cycle by cycle, with the [cycle counts](#l37b-cycle-counts). The Time of a busy station is its completion cycle minus the current cycle; it first appears in the ready cycle.

:::widget tomasulo preset=l37-37
Step one cycle at a time. Before each step, say which station will change and which register result status cell will change, then check.
:::

### Cycles 1 to 6: Issue {slides:L37-38} {#l37b-example-issue}

In the first six cycles one instruction issues in each cycle, and the two loads deliver their values. Watch which operands arrive as values and which as tags.

**Cycle 1** ([slide 38](#slide:L37-38)). `LD F6,34(R2)` issues to Load1, which was free. Its address needs only the integer register `R2`, so the load is ready at once and completes in cycle $1 + 2 = 3$. The register result status of `F6` now names Load1.

{slides:L37-39}

**Cycle 2** ([slide 39](#slide:L37-39)). `LD F2,45(R3)` issues to Load2 and completes in cycle $2 + 2 = 4$. `F2` now names Load2. The slide notes: "Can have multiple loads outstanding". Two loads are in progress at once.

{slides:L37-40..43}

| Cycle | Issues | Completes | Writes on the CDB | Register result status | Why |
| :- | :- | :- | :- | :- | :- |
| [1](#slide:L37-38) | `LD F6` to Load1, address 34+`R2` | none | none | `F6`: Load1 | Load1 is free; the address needs only `R2`, so ready in cycle 1 |
| [2](#slide:L37-39) | `LD F2` to Load2, address 45+`R3` | none | none | `F2`: Load2 | Load2 is free; ready in cycle 2 |
| [3](#slide:L37-40) | `MULTD` to Mult1: Qj = Load2, Vk = `R(F4)` | `LD F6`: $1 + 2 = 3$ | none | `F0`: Mult1 | `F2` names Load2, so a tag; `F4` names nobody, so its value |
| [4](#slide:L37-41) | `SUBD` to Add1: Vj = `M(A1)`, Qk = Load2 | `LD F2`: $2 + 2 = 4$ | Load1: `M(A1)` to `F6` | `F6`: `M(A1)`; `F8`: Add1 | Load1 writes in this cycle, so `SUBD` takes `M(A1)` as it issues; Load1 is free |
| [5](#slide:L37-42) | `DIVD` to Mult2: Qj = Mult1, Vk = `M(A1)` | none | Load2: `M(A2)` to Mult1, Add1 and `F2` | `F2`: `M(A2)`; `F10`: Mult2 | Mult1 is ready: completes $5 + 10 = 15$, Time 10. Add1 is ready: completes $5 + 2 = 7$, Time 2 |
| [6](#slide:L37-43) | `ADDD` to Add2: Qj = Add1, Vk = `M(A2)` | none | none | `F6`: Add2 | `F8` names Add1, so a tag; `F2` holds `M(A2)`. Time: Add1 1, Mult1 9 |

Slide 40 adds a note: "registers names are removed ('renamed') in Reservation Stations". Mult1 holds the tag Load2 and the value `R(F4)`, never the names `F2` and `F4`. Slide 42 says "Timer starts down for Add1, Mult1": their Time column starts in cycle 5, their ready cycle.

The slides ask "what is waiting?" each time a unit completes.

- **Slide 40, Load1 completing:** no station waits for Load1. Only register `F6` does. `SUBD`, which reads `F6`, issues in cycle 4, the same cycle that Load1 writes, so it takes the value directly.
- **Slide 41, Load2 completing:** Mult1 waits for it in Qj, Add1 in Qk, and register `F2` in its result status. All three take `M(A2)` in cycle 5.

Slide 43 asks: "Issue `ADDD` here despite name dependency on `F6`?" `ADDD` writes `F6`, and two earlier instructions read `F6`: `SUBD` and `DIVD`. A WAR hazard would happen if `ADDD`'s write reached them before they read `F6`. But `SUBD` copied `M(A1)` into its Vj when it issued in cycle 4, and `DIVD` copied it into its Vk in cycle 5. Neither will read register `F6` again. So yes: `ADDD` issues in cycle 6, and `F6`'s cell changes from `M(A1)` to Add2. This is register renaming at work.

{{fig:l37b-snapshot-cycle6}} draws the three tables after cycle 6, in the colours used so far, with grey for a free station.

:::diagram l37b-snapshot-cycle6
The three tables of slide 43 after cycle 6, with an arrow from each tag in Qj to the station it names.
:::

:::explain
The drawing shows the instruction status on the left, the reservation stations in the middle and the register result status at the bottom. Start at the two blue Qj cells: the arrow from Add2 points to Add1, and the arrow from Mult2 points to Mult1. Each arrow ends at an amber station that is executing, with its Time beside it. Find the cell of `F6` in the register result status: it names Add2, although Vk of Mult2 still holds the green `M(A1)`.
:::

:::question Reading the stations after cycle 5 {#l37b-q-qj-qk}
Take the six-instruction example of slides 35 to 57 at the end of cycle 5, before `ADDD` issues.

- **(a)** Give every busy reservation station with its Op, Vj, Vk, Qj and Qk, and the register result status of `F0`, `F2`, `F6`, `F8` and `F10`.
- **(b)** Which busy stations still wait for a tag, and for which one?
:::

:::solution
**Given.** The first five instructions, with their stations and issue cycles. Load1 writes `M(A1)` in cycle 4 and Load2 writes `M(A2)` in cycle 5.

| Instruction | Station | Issued in cycle |
| :- | :- | :-: |
| `LD F6,34(R2)` | Load1 | 1 |
| `LD F2,45(R3)` | Load2 | 2 |
| `MULTD F0,F2,F4` | Mult1 | 3 |
| `SUBD F8,F6,F2` | Add1 | 4 |
| `DIVD F10,F0,F6` | Mult2 | 5 |

**Find.** (a) The busy stations and five register result status cells after cycle 5. (b) The stations still waiting for a tag.

**Method.** A source becomes a value once its producer has written on the CDB, in or before cycle 5; until then it is the producer's tag. A register's cell names its latest issued writer until that writer's result arrives.

**(a) The tables.**

1. **Load buffers.** Load1 wrote in cycle 4 and Load2 in cycle 5, so both are free: no load buffer is busy.
2. **Mult1, `MULTD`.** Source j is `F2`. At issue in cycle 3 it was the tag Load2, and Load2 wrote `M(A2)` in cycle 5, so Vj = `M(A2)` and Qj is empty. Source k is `F4`, which no instruction writes, so Vk = `R(F4)`.
3. **Add1, `SUBD`.** Source j is `F6`. Load1 wrote it in cycle 4, the issue cycle, so Vj = `M(A1)`. Source k is `F2`: the tag Load2 at issue, and the value `M(A2)` since cycle 5. So Vk = `M(A2)` and Qk is empty.
4. **Mult2, `DIVD`.** Source j is `F0`, whose cell names Mult1, which has not written. So Qj = Mult1 and Vj is empty. Source k is `F6`, which holds `M(A1)` since cycle 4, so Vk = `M(A1)`.
5. **Add2, Add3.** Not used yet: free.
6. **Register result status.** `F0`: Mult1, its pending writer. `F2`: `M(A2)`, written in cycle 5. `F6`: `M(A1)`, written in cycle 4; `ADDD` has not yet renamed it. `F8`: Add1. `F10`: Mult2.

| Station | Busy | Op | Vj | Vk | Qj | Qk |
| :- | :- | :- | :- | :- | :- | :- |
| Add1 | Yes | `SUBD` | `M(A1)` | `M(A2)` | | |
| Mult1 | Yes | `MULTD` | `M(A2)` | `R(F4)` | | |
| Mult2 | Yes | `DIVD` | | `M(A1)` | Mult1 | |

**(b) Who still waits.** Only Mult2 has a tag left: Qj = Mult1. Add1 and Mult1 have both values, so they are executing.

**Check.** Count the tags another way, from the producers. In cycle 5 the only issued instruction that has not written and is named in some Q field is `MULTD` in Mult1. `SUBD` in Add1 is named by nobody yet, because `ADDD` issues only in cycle 6. So exactly one Q field can be filled, and it is Mult2's Qj. This check fails if a Load2 tag was left in Mult1 or Add1.

**Answer.** (a) Add1 holds `SUBD` with `M(A1)` and `M(A2)`. Mult1 holds `MULTD` with `M(A2)` and `R(F4)`. Mult2 holds `DIVD` with Qj = Mult1 and Vk = `M(A1)`. The cells read `F0` Mult1, `F2` `M(A2)`, `F6` `M(A1)`, `F8` Add1 and `F10` Mult2. (b) **Only Mult2 waits**, for the tag Mult1.
:::

### Cycles 7 to 16: The Quick Instructions Finish {slides:L37-44} {#l37b-example-quick}

All six instructions have issued, so from cycle 7 on nothing new enters the stations. The short operations finish first, while the multiply counts down. Watch Add1's result go to Add2 in one cycle.

**Cycle 7** ([slide 44](#slide:L37-44)). `SUBD` in Add1 has run in cycles 6 and 7, so it completes in cycle $5 + 2 = 7$; its Time reads 0. Its result goes on the CDB only in the next cycle. Mult1's Time falls to 8.

The slides name each result by what it computes. `(M-M)` is `SUBD`'s result, `M(A1)` minus `M(A2)`. `(M-M+M)` is `ADDD`'s result, `(M-M)` plus `M(A2)`; slide 48 cuts it off at the edge of its box. `M*F4` is `MULTD`'s result, `M(A2)` times `R(F4)`.

{slides:L37-45..53}

| Cycle | Completes | Writes on the CDB | Register result status | Time after the cycle | Why |
| :- | :- | :- | :- | :- | :- |
| [7](#slide:L37-44) | `SUBD`: $5 + 2 = 7$ | none | no change | Add1 0, Add2 none, Mult1 8 | `SUBD` was ready in cycle 5 |
| [8](#slide:L37-45) | none | Add1: `(M-M)` to Add2 and `F8` | `F8`: `(M-M)` | Add2 2, Mult1 7 | Add2 now has both values: completes $8 + 2 = 10$. Add1 is free |
| [9](#slide:L37-46) | none | none | no change | Add2 1, Mult1 6 | each busy Time falls by 1 |
| [10](#slide:L37-47) | `ADDD`: $8 + 2 = 10$ | none | no change | Add2 0, Mult1 5 | `ADDD` was ready in cycle 8 |
| [11](#slide:L37-48) | none | Add2: `(M-M+M)` to `F6` | `F6`: `(M-M+M)` | Mult1 4 | no station waits for Add2; Add2 is free |
| [12](#slide:L37-49) | none | none | no change | Mult1 3 | Mult1's Time falls by 1 |
| [13](#slide:L37-50) | none | none | no change | Mult1 2 | Mult1's Time falls by 1 |
| [14](#slide:L37-51) | none | none | no change | Mult1 1 | Mult1's Time falls by 1 |
| [15](#slide:L37-52) | `MULTD`: $5 + 10 = 15$ | none | no change | Mult1 0 | `MULTD` was ready in cycle 5 |
| [16](#slide:L37-53) | none | Mult1: `M*F4` to Mult2 and `F0` | `F0`: `M*F4` | Mult2 40 | Mult2 now has both values: completes $16 + 40 = 56$. Mult1 is free |

The slides ask "what is waiting?" at each later completion too.

- **Slide 44, Add1 completing:** Add2 waits for it in Qj, and register `F8` waits in its result status. Both take `(M-M)` in cycle 8.
- **Slide 47, Add2 completing:** no station waits for it; only register `F6` does.
- **Slide 48** asks "Write result of `ADDD` here?" Yes, in cycle 11, and it adds: "All quick instructions complete in this cycle!" The four short instructions, both loads, `SUBD` and `ADDD`, have now written.
- **Slide 52, Mult1 completing:** Mult2 waits for it in Qj, and register `F0` in its result status. Slide 53 says the machine is now "just waiting for Mult2 (DIVD) to complete".

{{fig:l37b-snapshot-cycle16}} draws the tables after cycle 16, when only the divide is left.

:::diagram l37b-snapshot-cycle16
The three tables of slide 53 after cycle 16: every instruction has written except the divide, which has just received its last operand.
:::

:::explain
The drawing shows the same three tables as for cycle 6. Start at the instruction status: five rows have all three cycles filled, and only `DIVD` has no completion cycle yet. Then look at the stations: four are grey and free, and the amber Mult2 holds two green values with Time 40. Find the cell of `F10` in the register result status: it is the only cell that still names a station.
:::

### Cycles 17 to 57: The Divide {slides:L37-54} {#l37b-example-divide}

Only the divide is left, and it has 40 cycles to run. Slide 54 says "skip a couple of cycles", and indeed nothing happens in cycles 17 to 54 except that Mult2's Time counts down. It equals the completion cycle minus the current cycle: $56 - 17 = 39$ after cycle 17, falling by 1 each cycle to $56 - 54 = 2$ after cycle 54.

{slides:L37-55}

**Cycle 55** ([slide 55](#slide:L37-55)). Mult2's Time reads $56 - 55 = 1$.

{slides:L37-56}

**Cycle 56** ([slide 56](#slide:L37-56)). `DIVD` completes in cycle $16 + 40 = 56$, and its Time reads 0. The slide asks what is waiting for Mult2. No station is: no later instruction reads `F10`. Only register `F10` waits, in its result status.

{slides:L37-57}

**Cycle 57** ([slide 57](#slide:L37-57)). `DIVD` writes its result on the CDB, and register `F10` takes it. The slide prints the word "Result" in `F10`'s cell, since it gives the quotient no name of its own.

So the collected instruction status reads:

| # | Instruction | Station | Issue | Exec comp | Write result |
| :- | :- | :- | :-: | :-: | :-: |
| 1 | `LD F6,34(R2)` | Load1 | 1 | 3 | 4 |
| 2 | `LD F2,45(R3)` | Load2 | 2 | 4 | 5 |
| 3 | `MULTD F0,F2,F4` | Mult1 | 3 | 15 | 16 |
| 4 | `SUBD F8,F6,F2` | Add1 | 4 | 7 | 8 |
| 5 | `DIVD F10,F0,F6` | Mult2 | 5 | 56 | 57 |
| 6 | `ADDD F6,F8,F2` | Add2 | 6 | 10 | 11 |

The write column reads 4, 5, 8, 11, 16 and 57. No two results were due in the same cycle, so no result ever had to wait for the CDB.

**Check.** Slide 57 prints its own instruction status table, and every one of the eighteen cycle numbers matches the collected table. The rules were applied independently of those printed numbers. This check fails if a rule was applied one cycle off. For example, suppose `SUBD` were made ready when Load2 completed, in cycle 4, and not when it wrote, in cycle 5. It would then complete in 6, while the slide shows 7.

Slide 57 has two slips in its other tables. First, it still shows Mult2 busy with `DIVD`. But `DIVD` has written its result in this cycle, and slide 34 says the write step marks the station available. Slides 45, 48 and 53 did so for Add1, Add2 and Mult1. So Mult2 should read No. Second, its title says "Cycle 57" while its Clock box reads 56. The title is right: the instruction status shows the write of `DIVD` in cycle 57, so the clock should read 57. The widget follows the rule, unlike slide 57.

:::widget tomasulo preset=l37-37 step=end
Look at Mult2 after cycle 57: the widget shows it free, because `DIVD` wrote its result in that cycle, while slide 57 still shows it busy.
:::

{{fig:l37b-example-timeline}} turns the collected table into one bar per instruction.

:::diagram l37b-example-timeline
The six instructions of the example on a time line: waiting, executing and writing, cycles 1 to 16, then a break, then cycles 55 to 57.
:::

:::explain
Each row is one instruction, with time running to the right and a break after cycle 16. A small mark shows the issue cycle, a blue bar the wait for a tag, an amber bar the execution and a violet square the CDB write. Follow the amber bars to see execution start in a different order from issue: `ADDD` starts in cycle 9, long before `DIVD` starts in cycle 17. Find the two violet squares in cycles 8 and 11 that come before the multiply writes in cycle 16.
:::

### What the Example Shows {slides:L37-57} {#l37b-example-lessons}

The example was built to show the three orders of the slide 28 discussion on real cycles. Slide 57 sums it up: "Once again: In-order issue, out-of-order execution and out-of-order completion." The collected table shows each of the three.

- **In-order issue.** The Issue column reads 1, 2, 3, 4, 5, 6: one instruction per cycle, in program order.
- **Out-of-order execution.** An instruction starts executing in the cycle after its ready cycle. `ADDD` (instruction 6) was ready in cycle 8 and starts in cycle 9. `DIVD` (instruction 5) was ready in cycle 16 and starts only in cycle 17.
- **Out-of-order completion.** The Exec comp column reads 3, 4, 15, 7, 56, 10. `SUBD` and `ADDD` complete in cycles 7 and 10, before `MULTD` and `DIVD`, which come earlier in the program.

{{fig:l37b-war-renaming}} follows register `F6` through the whole example. It shows why `ADDD`'s write in cycle 11 does no harm to `DIVD`, which uses `F6` much later.

:::diagram l37b-war-renaming
Register F6 in the example: Load1 writes it, SUBD and DIVD copy its value at issue, ADDD renames it to Add2 and writes it in cycle 11, and DIVD still uses its own copy.
:::

:::explain
The time line at the top runs from cycle 1 to cycle 57, with a break after cycle 16. Read the row of `F6` first: it names Load1, then holds the green `M(A1)`, then names Add2, then holds `(M-M+M)`. Follow the green arrows down from the `M(A1)` part to the Vj of Add1 in cycle 4 and the Vk of Mult2 in cycle 5. Find the amber execution bar of `DIVD`, cycles 17 to 56: it reads the copy in Mult2, not register `F6`.
:::

:::pitfall Three mistakes in Tomasulo tables
- **Putting a register name in Qj or Qk.** It is tempting to write "waits for `F2`". But Qj and Qk hold the tag of a station, such as Load2. Two instructions can write `F6` in the same program, so a register name would not say which result to wait for.
- **Making `ADDD` wait for `DIVD` to read `F6`.** Program order suggests a WAR hazard. But `DIVD` copied `M(A1)` into its Vk when it issued in cycle 5, so `ADDD` may issue in cycle 6 and write in cycle 11.
- **Sending results to the register file first.** It is tempting to think a waiting station reads the register after the write. The CDB delivers the value to the stations and the register in the same cycle. In cycle 8, Add2 got `(M-M)` in Vj in the very cycle that `F8` did.
:::

So the stations and the CDB let instructions issue in program order and still execute and complete in the order their operands allow.

:::question Multiply latency of 5 cycles {#l37b-q-mul-five}
Run the six-instruction example of slides 35 to 57 again with a multiply latency of 5 cycles in place of 10. Every other latency and the stations stay the same: load 2, add and subtract 2, divide 40; Load1 to Load3, Add1 to Add3, Mult1 and Mult2.

- **(a)** Give the issue, completion and write cycle of every instruction.
- **(b)** Give the busy reservation stations, with Time, Vj, Vk, Qj and Qk, and the register result status of `F0`, `F6`, `F8` and `F10`, after cycle 11.
- **(c)** Explain why one instruction writes its result later than its completion cycle plus 1.
:::

:::solution
**Given.**

| # | Instruction | Kind | Execution latency |
| :- | :- | :- | :- |
| 1 | `LD F6,34(R2)` | load | 2 |
| 2 | `LD F2,45(R3)` | load | 2 |
| 3 | `MULTD F0,F2,F4` | multiply | 5 |
| 4 | `SUBD F8,F6,F2` | add | 2 |
| 5 | `DIVD F10,F0,F6` | divide, in a multiply station | 40 |
| 6 | `ADDD F6,F8,F2` | add | 2 |

Stations: Load1 to Load3, Add1 to Add3, Mult1 and Mult2, each taken lowest number first. One CDB.

**Find.** (a) Issue, completion and write cycles. (b) The stations and four register cells after cycle 11. (c) The reason for the late write.

**Method.** Issue one instruction per cycle in order. Completion cycle = ready cycle + execution latency; write cycle = completion cycle + 1 when the CDB is free. If two results are due in one cycle, the instruction earlier in program order writes first and the other waits a cycle.

**(a) The cycles.**

1. **`LD F6`.** Issues in 1 to Load1, ready at once. Completes $1 + 2 = 3$, writes **4**.
2. **`LD F2`.** Issues in 2 to Load2, ready at once. Completes $2 + 2 = 4$, writes **5**.
3. **`MULTD`.** Issues in 3 to Mult1 with Qj = Load2. Load2 writes in 5, so ready in 5. Completes $5 + 5 = 10$. Wants the CDB in 11, which is free, so writes **11**.
4. **`SUBD`.** Issues in 4 to Add1 and takes `M(A1)` as Load1 writes. Waits for Load2: ready in 5. Completes $5 + 2 = 7$, writes **8**.
5. **`DIVD`.** Issues in 5 to Mult2 with Qj = Mult1. Mult1 writes in 11, so ready in 11. Completes $11 + 40 = 51$, writes **52**.
6. **`ADDD`.** Issues in 6 to Add2 with Qj = Add1. Add1 writes in 8, so ready in 8. Completes $8 + 2 = 10$. It wants the CDB in 11, but `MULTD` also wants it in 11 and is earlier in program order. So `ADDD` waits and writes in $11 + 1 = \mathbf{12}$.

| # | Issue | Exec comp | Write result |
| :- | :-: | :-: | :-: |
| 1 | 1 | 3 | 4 |
| 2 | 2 | 4 | 5 |
| 3 | 3 | 10 | 11 |
| 4 | 4 | 7 | 8 |
| 5 | 5 | 51 | 52 |
| 6 | 6 | 10 | 12 |

**(b) After cycle 11.**

1. **Add1.** `SUBD` wrote in cycle 8, so Add1 is free.
2. **Add2, `ADDD`.** Busy. Vj = `(M-M)`, which arrived in 8, and Vk = `M(A2)`, copied at issue. No tags. It completed in 10, so it has no Time left; it waits for the CDB.
3. **Mult1.** `MULTD` writes in cycle 11, so Mult1 is shown free in this cycle.
4. **Mult2, `DIVD`.** Busy. Vj = `M*F4`, taken from the CDB in this cycle, and Vk = `M(A1)`. No tags. Time = $51 - 11 = 40$.
5. **Register result status.** `F0` = `M*F4`, written in 11. `F6` = Add2, still pending. `F8` = `(M-M)`, written in 8. `F10` = Mult2.

**(c) Why `ADDD` is late.** Two results were complete and due on the CDB in cycle 11, and the CDB carries one result per cycle.

**Why.**

1. `MULTD` completed in 10, because the shorter multiply makes it finish $15 - 10 = 5$ cycles earlier than on the slides.
2. `ADDD` also completed in 10, as on the slides, because its timing depends only on `SUBD`.
3. So both want to write in cycle 11. The CDB has one data path, and slide 59 notes that only one unit can complete per cycle. `MULTD` goes first by the program order convention, and `ADDD` writes in 12.

**Common wrong answer.** "`ADDD` writes in 11 as on the slides." That copies the slide run, where `MULTD` wrote in 16 and the CDB was free in cycle 11.

**Check.**

- (a): the write column reads 4, 5, 11, 8, 52 and 12, with no cycle twice, as one CDB requires. This fails if `ADDD` had been given cycle 11 as well.
- (b): Mult2's Time 40 must equal the divide latency, because cycle 11 is its ready cycle.

**Answer.** (a) Issue, completion, write: 1, 3, 4; 2, 4, 5; 3, 10, 11; 4, 7, 8; 5, 51, 52; 6, 10, **12**. (b) Two stations are busy. Add2 holds `ADDD` with `(M-M)` and `M(A2)`; it has finished and waits for the bus. Mult2 holds `DIVD` with `M*F4` and `M(A1)`, Time 40. The cells read `F0` = `M*F4`, `F6` = Add2, `F8` = `(M-M)`, `F10` = Mult2. (c) `ADDD` and `MULTD` both completed in cycle 10, and the single CDB took the earlier instruction, `MULTD`, first.
:::

{slides:L37-34}

:::question Fewer reservation stations {#l37b-q-fewer-stations}
Run the six-instruction example of slides 35 to 57 with the slide latencies (load 2, add and subtract 2, multiply 10, divide 40) and three load buffers, but with fewer stations.

- **(a)** One multiply station, Mult1, and three add stations. Give the issue, completion and write cycles of `DIVD` and `ADDD`, and the cycle in which the last result is written.
- **(b)** Two multiply stations, Mult1 and Mult2, as on the slides, and only one add station, Add1. Give the same cycles for `ADDD`, and the cycle in which the last result is written.
:::

:::solution
**Given.** The six instructions `LD F6,34(R2)`, `LD F2,45(R3)`, `MULTD F0,F2,F4`, `SUBD F8,F6,F2`, `DIVD F10,F0,F6`, `ADDD F6,F8,F2`. Latencies: load 2, add 2, multiply 10, divide 40. `MULTD` and `DIVD` both use multiply stations; `SUBD` and `ADDD` use add stations. On the slides, the first four instructions run like this:

| Instruction | Station | Issue | Exec comp | Write result |
| :- | :- | :-: | :-: | :-: |
| `LD F6` | Load1 | 1 | 3 | 4 |
| `LD F2` | Load2 | 2 | 4 | 5 |
| `MULTD` | Mult1 | 3 | 15 | 16 |
| `SUBD` | Add1 | 4 | 7 | 8 |

**Find.** (a) With one multiply station: `DIVD`'s and `ADDD`'s cycles and the last write. (b) With one add station: `ADDD`'s cycles and the last write.

**Method.** An instruction issues only when a station of its kind is free, and a station is free from the cycle after its write. While one instruction waits to issue, all later ones wait too. Then completion = ready + latency and write = completion + 1.

**(a) One multiply station.** The first four instructions do not need a second multiply station, so they keep the slide cycles of the Given table.

1. **`DIVD` in cycle 5.** Mult1 holds `MULTD`, and there is no other multiply station: a structural hazard. `DIVD` stays in the queue.
2. **`ADDD` in cycle 6.** It needs only an add station, and Add2 is free. But issue is in order and `DIVD` has not issued, so `ADDD` waits as well.
3. **`DIVD` issues.** Mult1 writes in 16, so it is free from cycle $16 + 1 = 17$. `DIVD` issues in **17**. `F0` now holds `M*F4` and `F6` holds `M(A1)`, so both operands are values: ready in 17.
4. **`DIVD` completes and writes.** Completes $17 + 40 = 57$, writes $57 + 1 = 58$.
5. **`ADDD` issues.** One instruction issues per cycle, so `ADDD` issues in $17 + 1 = 18$, into Add1, free since cycle 9. `F8` holds `(M-M)` and `F2` holds `M(A2)`: ready in 18.
6. **`ADDD` completes and writes.** Completes $18 + 2 = 20$, writes $20 + 1 = 21$.
7. **Last write.** The writes are 4, 5, 16, 8, 58 and 21, so the last is in cycle **58**.

**(b) One add station.** The first four instructions keep the cycles of the Given table, with `SUBD` in the only add station, Add1. `DIVD` takes Mult2 in cycle 5 and, as on the slides, completes in 56 and writes in 57.

1. **`ADDD` in cycle 6.** Add1 holds `SUBD`, and there is no other add station: a structural hazard. `ADDD` waits in the queue.
2. **`ADDD` issues.** Add1 writes in 8, so it is free from cycle $8 + 1 = 9$. `ADDD` issues in **9**. `SUBD` has written `(M-M)` into `F8`, and `F2` holds `M(A2)`: ready in 9.
3. **`ADDD` completes and writes.** Completes $9 + 2 = 11$, writes $11 + 1 = 12$.
4. **Last write.** The writes are 4, 5, 16, 8, 57 and 12, so the last is in cycle **57**.

**Check.**

- (a): the divide alone needs a free station, 40 cycles and a write. The earliest free cycle is 17, so the last write is at least $17 + 40 + 1 = 58$. That matches, so nothing else delayed it.
- (b): `DIVD` comes before `ADDD` in program order and uses no add station, so the wait for Add1 cannot delay it. Its write stays in 57, later than `ADDD`'s 12, so the end stays at 57. This fails if `DIVD` had been held behind `ADDD`.

**Answer.** (a) `DIVD` issues, completes and writes in 17, 57 and 58, and `ADDD` in 18, 20 and 21. The last result is written in **cycle 58**, one cycle later than on the slides. (b) `ADDD` issues, completes and writes in 9, 11 and 12. The last result is still written in **cycle 57**, because the divide decides the end.
:::

{slides:L37-33}

:::question A register written twice {#l37b-q-waw-listing}
A Tomasulo machine has the slide latencies (load 2, add and subtract 2, multiply 10, divide 40), three load buffers, three add stations and two multiply stations. It runs:

```text
L.D    F2,0(R1)
MUL.D  F4,F2,F0
ADD.D  F6,F4,F2
SUB.D  F4,F6,F8
```

- **(a)** Give the reservation stations and the register result status of `F2`, `F4` and `F6` after cycle 4.
- **(b)** Give the issue, completion and write cycle of each instruction.
- **(c)** When `MUL.D` puts its result on the CDB, does register `F4` take it? What value does `F4` hold at the end?
:::

:::solution
**Given.** The four instructions in program order, numbered 1 to 4. `MUL.D` and `SUB.D` both write `F4`. Stations are taken lowest number first. `R(F0)` and `R(F8)` are the values in `F0` and `F8`, which no instruction here writes. The value that Load1 brings is `M(A1)`.

**Find.** (a) The stations and three register cells after cycle 4. (b) The cycles of each instruction. (c) Whether `F4` takes `MUL.D`'s result, and its final value.

**Method.** At issue, a source whose register cell names a station becomes that tag; otherwise it becomes a value. A destination's cell is overwritten with the new station's tag. On a write, stations take the value if they wait for that tag, and a register takes it only if its cell still names that tag.

**(a) After cycle 4.** Narrating the issues:

1. **Cycle 1.** `L.D` issues to Load1; ready at once, completes $1 + 2 = 3$. `F2`: Load1.
2. **Cycle 2.** `MUL.D` issues to Mult1. `F2` names Load1, so Qj = Load1; `F0` names nobody, so Vk = `R(F0)`. `F4`: Mult1.
3. **Cycle 3.** `ADD.D` issues to Add1. `F4` names Mult1, so Qj = Mult1; `F2` names Load1, so Qk = Load1. `F6`: Add1.
4. **Cycle 4.** Load1 writes `M(A1)`: Mult1 takes it in Vj and Add1 in Vk, and register `F2` takes it. Mult1 is now ready: completes $4 + 10 = 14$, Time 10. Then `SUB.D` issues to Add2: `F6` names Add1, so Qj = Add1; `F8` names nobody, so Vk = `R(F8)`. `F4`: Add2, replacing Mult1.

| Station | Busy | Time | Op | Vj | Vk | Qj | Qk |
| :- | :- | :- | :- | :- | :- | :- | :- |
| Load1 | No (wrote in 4) | | | | | | |
| Add1 | Yes | | `ADD.D` | | `M(A1)` | Mult1 | |
| Add2 | Yes | | `SUB.D` | | `R(F8)` | Add1 | |
| Mult1 | Yes | 10 | `MUL.D` | `M(A1)` | `R(F0)` | | |

Register result status: `F2` = `M(A1)`, `F4` = Add2, `F6` = Add1.

**(b) The cycles.**

1. **`L.D`.** Issue 1, completes 3, writes $3 + 1 = 4$.
2. **`MUL.D`.** Issue 2, ready 4, completes 14, writes $14 + 1 = 15$.
3. **`ADD.D`.** Issue 3. Its last operand comes from Mult1 in 15, so ready 15. Completes $15 + 2 = 17$, writes $17 + 1 = 18$.
4. **`SUB.D`.** Issue 4. Its operand from Add1 comes in 18, so ready 18. Completes $18 + 2 = 20$, writes $20 + 1 = 21$.

**(c) Does `F4` take `MUL.D`'s result?**

**Why.**

1. Since cycle 4, `F4`'s register result status names Add2, because `SUB.D` issued then and renamed `F4`.
2. In cycle 15, Mult1 writes with the tag Mult1. Add1 waits for Mult1 in Qj, so it takes the value. `F4`'s cell names Add2, not Mult1, so register `F4` does not take it.
3. In cycle 21, Add2 writes with the tag Add2, and `F4`'s cell matches. So `F4` ends with `SUB.D`'s result, the later write in program order.

**Common wrong answer.** "`F4` takes `MUL.D`'s result in 15 and is overwritten in 21, so the end is the same." The end value is the same here, but `F4` never holds `MUL.D`'s result. In a program where the later writer finishes first, the rule still leaves the later value in the register; writing in order of time would not.

**Check.** (b): each instruction depends on the one before, so the writes must be at least latency plus 1 apart: $15 - 4 = 11 = 10 + 1$, $18 - 15 = 3 = 2 + 1$, $21 - 18 = 3 = 2 + 1$. They are.

**Answer.** (a) Load1 is free. Mult1 holds `MUL.D` with `M(A1)`, `R(F0)` and Time 10. Add1 holds `ADD.D` with Qj = Mult1 and `M(A1)`. Add2 holds `SUB.D` with Qj = Add1 and `R(F8)`. The cells read `F2` = `M(A1)`, `F4` = Add2 and `F6` = Add1. (b) Issue, completion and write: 1, 3, 4; 2, 14, 15; 3, 17, 18; 4, 20, 21. (c) **No**: only Add1 takes it, and `F4` ends with `SUB.D`'s result from cycle 21.
:::

{slides:L37-31}

:::question Reading registers too late {#l37b-q-war-without-renaming}
Slide 28's three instructions get a fourth one that writes `F8`:

```text
DIVD   F0,F2,F4
ADDD   F10,F0,F8
SUBD   F12,F8,F14
MULTD  F8,F2,F4
```

The latencies are the slide ones: add and subtract 2, multiply 10, divide 40; there are three add and two multiply stations. Compare two machines. Machine T is Tomasulo's. Machine N issues the same way but has no renaming: an instruction reads its source registers in the cycle before it starts executing. Which value of `F8` does `ADDD` use on each machine, and which one is right?
:::

:::solution
**Answer.** On machine T, `ADDD` uses the old value of `F8`, copied when it issued in cycle 2, and that is right. On machine N it reads `F8` only in cycle 42, after `MULTD` has written the new `F8` in cycle 15, so it uses the wrong value.

**Why.**

1. In program order `ADDD` comes before `MULTD`, so it must see the `F8` from before `MULTD`. `ADDD` reads `F8` and `MULTD` writes it later: an anti-dependence, which can cause a WAR hazard.
2. `ADDD` cannot start before `DIVD` writes `F0`. `DIVD` issues in 1, completes $1 + 40 = 41$ and writes in 42.
3. `MULTD` issues in 4 into Mult2, with both sources ready. It completes $4 + 10 = 14$ and writes `F8` in 15.
4. On machine T, `ADDD` issued in cycle 2 and copied `R(F8)` into its Vk then. The write in cycle 15 changes register `F8`, not Add1's Vk. So `ADDD` computes with the old `F8`.
5. On machine N, `ADDD` reads its registers in cycle 42, the cycle before it starts. By then `F8` has held `MULTD`'s result for $42 - 15 = 27$ cycles. So `ADDD` gets the new `F8`: the WAR hazard has happened.

**Common wrong answer.** "Machine N is safe, because `ADDD` issued before `MULTD`." Issuing in order protects nothing if the operands are read later. What counts is when each value is read, and on machine N that is cycle 42.
:::

{slides:L37-28}

:::question Slide 28's instructions on Tomasulo {#l37b-q-pass-the-stall}
Run slide 28's three instructions on a Tomasulo machine with the slide latencies (add and subtract 2, multiply 10, divide 40), three add stations and two multiply stations. No earlier instruction is still writing `F2`, `F4`, `F8` or `F14`.

```text
DIVD  F0,F2,F4
ADDD  F10,F0,F8
SUBD  F12,F8,F14
```

- **(a)** Give the issue, completion and write cycle of each instruction.
- **(b)** How many cycles before `ADDD` does `SUBD` write its result?
:::

:::solution
**Given.** Three instructions in program order. `DIVD` goes to a multiply station; `ADDD` and `SUBD` go to add stations. Latencies: divide 40, add and subtract 2. All four source registers named hold their values at the start.

**Find.** (a) Issue, completion and write cycles. (b) The gap between the writes of `SUBD` and `ADDD`.

**Method.** Issue one per cycle in order; completion = ready + latency; write = completion + 1 when the CDB is free.

**(a) The cycles.**

| Instruction | Station | Issue | Ready, and why | Exec comp = ready + latency | Write = comp + 1 |
| :- | :- | :-: | :- | :-: | :-: |
| `DIVD` | Mult1 | 1 | 1: `F2` and `F4` are values at issue | $1 + 40 = 41$ | $41 + 1 = 42$ |
| `ADDD` | Add1 | 2 | 42: Qj = Mult1 until `DIVD` writes | $42 + 2 = 44$ | $44 + 1 = 45$ |
| `SUBD` | Add2 | 3 | 3: `F8` and `F14` are values at issue | $3 + 2 = 5$ | $5 + 1 = 6$ |

`DIVD` issues in cycle 1 into Mult1 and finds both sources as values, so it is ready at once. `ADDD` issues in cycle 2 into Add1; `F0`'s cell names Mult1, so Qj = Mult1 and it waits until cycle 42.

**(b) The gap.** `SUBD` writes in 6 and `ADDD` in 45: $45 - 6 = $ **39** cycles earlier.

**Check.** No two writes share a cycle (42, 45, 6), so the CDB never delayed anyone. And `SUBD`'s timing does not involve `DIVD` at all: issued in 3, it needs only its own 2 cycles plus the write, $3 + 2 + 1 = 6$.

**Answer.** (a) `DIVD` 1, 41, 42; `ADDD` 2, 44, 45; `SUBD` 3, 5, 6. (b) `SUBD` writes **39 cycles** before `ADDD`: it passed the stalled add, as slide 28 wants.
:::

## Tomasulo in Summary {slides:L37-58} {#l37b-summary}

The example showed the machine at work. Slide 58 names the two ideas behind it, and slide 59 lists what it costs.

### Tags and the CDB as Forwarding {#l37b-tags}

A machine with renaming must be able to say "this value will come from there" for every operand that is not ready. Slide 58 says the data used to find and remove hazards are tags. They are attached to the reservation stations, the register file and the load and store buffers.

- **A tag is a name.** The slide calls tags "names for an extended set of virtual registers used for renaming". There is one unique tag for each station and each load and store buffer. In the example, Add1 and Load2 are tags.
- **A tag says who will produce a value.** It names the station or buffer that holds the instruction producing a needed source operand. In cycle 6, Add2's Qj held the tag Add1, because Add1 would produce `F8`.

The second idea links Tomasulo to the pipelines of Lecture 21. The CDB, together with the stations taking results from it, does the job of forwarding and bypassing in a statically scheduled pipeline. In the [forwarding unit](#l21a-forwarding-unit), a value went from a pipeline register straight to the input of the arithmetic logic unit (ALU) that needed it. Here a value goes from the CDB straight into every station that needs it, without a trip through the register file.

The CDB of slide 34 names its source in 4 bits. With 4 bits there are $2^4 = 16$ codes. Slide 33 uses 0 to mean "ready", so $16 - 1 = 15$ codes are left to name units. Slide 32 draws 6 load buffers, 3 store buffers, 3 add stations and 2 multiply stations: $6 + 3 + 3 + 2 = 14$ units. So 4 bits are enough for this machine, with one code to spare. This count is the notes' own reasoning; the slides give only the 4 bits.

:::question Tag bits for a bigger machine {#l37b-q-tag-bits}
A Tomasulo machine has 8 load buffers, 4 store buffers, 4 add stations and 2 multiply stations. Every one of them needs its own tag, and the tag 0 is kept to mean "ready", as on slide 33.

- **(a)** How many bits must a tag have?
- **(b)** How many more stations or buffers could be added before the tag needs another bit?
:::

:::solution
**Given.** 8 load buffers, 4 store buffers, 4 add stations, 2 multiply stations. One code, 0, means "ready".

**Find.** (a) The tag width in bits. (b) The spare codes at that width.

**Method.** A tag of $b$ bits, with $b$ the tag width, has $2^b$ codes, of which $2^b - 1$ can name units. Take the smallest $b$ whose count is at least the number of units.

**(a) Tag width.**

1. **Units.** $8 + 4 + 4 + 2 = \mathbf{18}$ units need a tag.
2. **Try 4 bits.** $2^4 = 16$ codes, so $16 - 1 = 15$ names. $15 < 18$: too few.
3. **Try 5 bits.** $2^5 = 32$ codes, so $32 - 1 = 31$ names. $31 \ge 18$: enough. So a tag needs **5** bits.

**(b) Room to grow.**

1. **Spare names at 5 bits.** $31 - 18 = \mathbf{13}$ more units fit before a sixth bit is needed.

**Check.** At 6 bits there are $2^6 = 64$ codes and 63 names. The 32nd unit would be the first that 5 bits cannot name, and $18 + 13 = 31$ is one below it.

**Answer.** (a) A tag needs **5 bits**, because 4 bits name only 15 units and this machine has 18. (b) **13** more stations or buffers fit before the tag needs a sixth bit. Slide 34's CDB, with its 4 source bits, would have to widen.
:::

### Drawbacks {slides:L37-59} {#l37b-drawbacks}

Tomasulo's algorithm buys its speed with hardware. Slide 59 lists four drawbacks.

- **Complex hardware and control logic.** Every station needs comparators for its tags, and the control must track the stations, the register result status and the CDB in every cycle.
- **Performance limited by the CDB.** The slide gives two reasons. Each CDB must go to many units, which means "high capacitance, high wiring density": a long, heavily loaded bus takes longer to drive. And only one unit can complete per cycle, because one CDB carries one result. More CDBs would help, but then every station needs more logic, "for parallel associative stores": it must compare its tags against every bus at once.
- **Difficult to extend to wide superscalar machines.** A superscalar machine issues several instructions per cycle, so it produces several results per cycle, and the single CDB becomes a bottleneck.
- **Hard to support precise interrupts.** Instructions complete out of order. When one of them raises an exception, later ones may already have written their results. [Precise interrupts](#l37c-precise-interrupts) explains the fix.

So Tomasulo's algorithm renames registers with station tags and forwards over the CDB, and it pays for this with comparators, a heavily loaded bus and one result per cycle.

:::question Counting the tag comparisons on the CDB {#l37b-q-cdb-limit}
On the Tomasulo organisation of slide 32, every result on the CDB must be compared with every place that may be waiting for it. Count three kinds of place. The first is each Qj and each Qk of the 5 reservation stations. The second is the Qi of each of the 3 store buffers. The third is the register result status of each FP register `F0`, `F2`, `F4` up to `F30`. The load buffers wait for no tag.

- **(a)** How many tag comparisons does one result on the CDB need?
- **(b)** A designer adds a second CDB, so that two results can be written per cycle. How many tag comparators are needed now?
:::

:::solution
**Given.** 5 reservation stations with two Q fields each, 3 store buffers with one Qi each, and FP registers `F0` to `F30` counted in steps of 2. One comparison per waiting place per bus.

**Find.** (a) Comparisons for one result. (b) Comparators with two CDBs.

**Method.** Count the waiting places, then multiply by the number of buses, since each place must compare its tag with every bus in the same cycle.

**(a) One CDB.**

1. **Station fields.** $5 \times 2 = 10$ Q fields.
2. **Store buffers.** $3 \times 1 = 3$ Qi fields.
3. **Registers.** The register numbers go from 0 to 30 in steps of 2: $30 / 2 = 15$ steps, so $15 + 1 = 16$ registers.
4. **Total.** $10 + 3 + 16 = \mathbf{29}$ comparisons for each result.

**(b) Two CDBs.**

1. **Comparators.** Each of the 29 places compares with both buses: $29 \times 2 = \mathbf{58}$ comparators.

**Check.** Count the registers from the other end: the slides show `F0`, `F2`, `F4`, `F6`, `F8`, `F10`, `F12`, then up to `F30`. That is 7 registers up to `F12`, and `F14` to `F30` is $(30 - 14) / 2 + 1 = 16 / 2 + 1 = 8 + 1 = 9$ more, so $7 + 9 = 16$. It matches step 3.

**Answer.** (a) **29** comparisons per result on one CDB. (b) **58** comparators with two CDBs: the second bus doubles the comparison logic at every waiting place. This is the "more FU logic" slide 59 warns about. The count is the notes' own model of the slide's warning; the slides give no numbers.
:::

## Quick Revision: Tomasulo's Algorithm {slides:none} {#l37b-rev-tomasulo}

:::recap Dynamic scheduling {#l37b-rev-dynamic}
- Static scheduling stalls every later instruction when forwarding cannot remove a hazard; ==dynamic scheduling== lets the hardware run later independent instructions instead. [Static against dynamic](#l37b-static-vs-dynamic)
- Issue stays ==in order==; execution and completion may be ==out of order==. [Passing a stall](#l37b-pass-the-stall)
- ID is split into ==Issue== (structural hazards) and ==Read operands== (data hazards). [The split](#l37b-issue-read-operands)
:::

:::recap Station fields {#l37b-rev-fields}
| Field | Holds | Where |
| :- | :- | :- |
| Vj, Vk | the ==values== of the two sources | [Organisation](#l37b-tomasulo-organization) |
| Qj, Qk | the ==tags of the stations== that will produce them; 0 or empty means ready | [Organisation](#l37b-tomasulo-organization) |
| Register result status | for each register, ==which station will write it== | [Organisation](#l37b-tomasulo-organization) |
:::

:::recap Three stages {#l37b-rev-stages}
1. ==Issue==: needs a free station of the right kind; copies values or tags. [Three stages](#l37b-three-stages)
2. ==Execute==: needs both operands; completion cycle = ready cycle + ==execution latency==. [Three stages](#l37b-three-stages)
3. ==Write result==: one result per cycle on the CDB, which carries data and its ==source tag==; frees the station. [Three stages](#l37b-three-stages)
:::

:::recap The six-instruction example {#l37b-rev-example}
| Instruction | Issue, complete, write | Where |
| :- | :- | :- |
| `LD F6` | ==1, 3, 4== | [Example](#l37b-example-divide) |
| `LD F2` | ==2, 4, 5== | [Example](#l37b-example-divide) |
| `MULTD` | ==3, 15, 16== | [Example](#l37b-example-divide) |
| `SUBD` | ==4, 7, 8== | [Example](#l37b-example-divide) |
| `DIVD` | ==5, 56, 57== | [Example](#l37b-example-divide) |
| `ADDD` | ==6, 10, 11== | [Example](#l37b-example-divide) |
:::

:::recap Drawbacks {#l37b-rev-drawbacks}
- The CDB lets only ==one unit complete per cycle==, and it is a long, heavily loaded bus. [Drawbacks](#l37b-drawbacks)
- The hardware is complex, it is hard to widen to superscalar machines, and ==precise interrupts== are hard to support. [Drawbacks](#l37b-drawbacks)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| static pipeline scheduling | static scheduling; statically scheduled | #l37b-static-vs-dynamic | Running the instructions in the order fixed before the program runs; a hazard that forwarding cannot fix stalls every later instruction. |
| dynamic scheduling | dynamically scheduled | #l37b-static-vs-dynamic | The hardware rearranges the order in which instructions execute, to reduce stalls, while keeping data flow and exception behaviour. |
| issue | issues; issued; issuing | #l37b-pass-the-stall | Sending an instruction from decode towards the unit that will execute it; in Tomasulo's algorithm, putting it into a free reservation station. |
| in-order issue | | #l37b-pass-the-stall | Instructions pass the issue stage in program order, even when they execute out of order. |
| out-of-order execution | | #l37b-pass-the-stall | An instruction starts executing before an instruction that comes earlier in the program. |
| out-of-order completion | | #l37b-pass-the-stall | An instruction finishes executing before an instruction that comes earlier in the program. |
| read operands | | #l37b-issue-read-operands | The stage after issue in which an instruction waits until no data hazard is left, then reads its operands. |
| Tomasulo's algorithm | Tomasulo | #l37b-tomasulo-origin | A dynamic scheduling design from the IBM 360/91 that renames registers with reservation station tags and broadcasts results on a common data bus. |
| functional unit | functional units; FU | #l37b-tomasulo-organization | The hardware that does one kind of operation, such as the FP adder or the FP multiplier. |
| reservation station | reservation stations; station; stations | #l37b-tomasulo-organization | A buffer in front of a functional unit that holds one issued instruction and its operands, as values or tags, until it can execute. |
| tag | tags | #l37b-tomasulo-organization | The name of a reservation station or buffer, used in place of a register name to say which unit will produce a value. |
| common data bus | CDB | #l37b-tomasulo-organization | The bus that broadcasts each result, with the tag of its source, to the registers, every reservation station and the store buffers. |
| load buffer | load buffers | #l37b-tomasulo-organization | A station for a load: it holds the address and waits for memory, then puts the loaded value on the CDB. |
| store buffer | store buffers | #l37b-tomasulo-organization | A station for a store: it holds the value to store, or in Qi the tag of the station that will produce it. |
| register result status | | #l37b-tomasulo-organization | For each register, the tag of the station that will write it; blank when no issued instruction will write it. |
| execution latency | execution latencies | #l37b-three-stages | The number of clock cycles an operation takes to execute; in the example 2 for a load, add or subtract, 10 for a multiply and 40 for a divide. |
| instruction status | | #l37b-example-setup | The table of the example that gives, for each instruction, the cycles in which it issued, completed execution and wrote its result. |
| Time | | #l37b-example-setup | The column of the reservation stations that counts the cycles left until the station's execution completes. |
| in execution | | | hide |
:::
