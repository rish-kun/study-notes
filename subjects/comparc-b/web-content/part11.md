# Pipelined Hazards: Data Hazards, Forwarding and Stalls {slides:L21-1} {#l21a-pipelined-hazards}

A pipeline works on up to five instructions at once, each one in a different step. Sometimes an instruction needs a result that an instruction ahead of it has not stored yet. The Lecture 18 notes, on the page for Lectures 1 to 20, named this problem a data hazard and showed it on one pair of instructions. This chapter asks how the hardware finds data hazards by itself, and how it fixes them.

The facts from Lectures 1 to 20 that this chapter uses are collected here; the full explanation is in Part 1.

| Fact from Lectures 1 to 20 | What it says |
| :- | :- |
| Five stages | Every instruction goes through five stages, one clock cycle each. Instruction fetch (IF) fetches it, and instruction decode (ID) decodes it and reads its registers. Execute (EX) uses the arithmetic logic unit (ALU), memory access (MEM) uses data memory, and write back (WB) writes the result into a register. |
| Pipeline registers | A pipeline register sits between two stages: IF/ID, ID/EX, EX/MEM and MEM/WB. Each one holds what its instruction still needs in the later stages. |
| Control fields | The control unit makes every control signal in ID. ID/EX carries them in three fields: EX (signals for the EX stage), M (for MEM) and WB (for WB). The M and WB fields move on into EX/MEM, and the WB field into MEM/WB. |
| Register fields | An R-format instruction names two source registers, Rs and Rt, and a destination, Rd. A load or an `addi` reads Rs and writes Rt. The control signal `RegDst` chooses Rt or Rd as the destination. |
| Register file timing | The register file is written in the first half of a clock cycle and read in the second half. So a value written in a cycle can be read in that same cycle. |
| Cycle count | With no stalls, $n$ instructions take $5 + (n - 1) = n + 4$ clock cycles. The first one needs 5 cycles, and each later one finishes 1 cycle after the one before it. |

{slides:L21-2,L21-3}

Slide 2 lists what this half of the lecture covers: how hardware detects a hazard, how it forwards a value to remove the hazard, and how it stalls the pipeline when forwarding is not enough. Slide 3 says why this is needed. The datapath and control built so far ignore hazards, so a program with a hazard would simply get a wrong value. The same kind of hardware is then built for branches in the second half of the lecture, [Control Hazards and Performance](#l21b-pipelined-hazards).

## Data Hazards in the Pipeline {slides:L21-4} {#l21a-data-hazards}

Before fixing anything, we need to see exactly which instructions get a wrong value, and why. Two words help. An instruction has a **dependence** on an earlier one when it reads a register that the earlier one writes. A dependence becomes a **data hazard** when the pipeline would let the reader read that register before the writer has written it.

### Finding the Dependences on Slide 4 {#l21a-dependences}

Slide 4 runs five instructions that all use register `$2`. The first one, `sub`, changes `$2`; the other four read it.

```text
sub $2, $1, $3
and $12, $2, $5
or  $13, $6, $2
add $14, $2, $2
sw  $15, 100($2)
```

The slide gives `$2` the value 10 before `sub` and -20 after it. Its top row shows what the register file holds for `$2` in each clock cycle. Clock cycle 5 is written **CC5**, as on the slide, and the same for every cycle.

| Clock cycle | CC1 | CC2 | CC3 | CC4 | CC5 | CC6 to CC9 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| `$2` in the register file | 10 | 10 | 10 | 10 | 10, then -20 | -20 |

The slide's drawing has one row per instruction and one column per clock cycle. The boxes in a row are the units that instruction uses, in stage order. The instruction memory (IM) is used in IF. Reg is the register file. ALU stands for the EX stage, and the data memory (DM) is used in MEM. The first Reg box is the register read in ID; the last one is the register write in WB.

Each reader reads `$2` in its ID stage, one cycle after it is fetched. The instruction in place $k$ of the list (`sub` is place 1) is fetched in CC$k$, so it reads its registers in CC$(k + 1)$. Now take the four readers in turn.

1. **`and`** (place 2) reads `$2` in CC3. The register file still holds 10, so `and` gets **10**: wrong.
2. **`or`** (place 3) reads `$2` in CC4 and gets **10**: wrong.
3. **`add`** (place 4) reads `$2` in CC5. `sub` writes -20 in the first half of CC5, and `add` reads in the second half, so `add` gets **-20**: right.
4. **`sw`** (place 5) reads `$2` in CC6 and gets **-20**: right.

So there are 4 dependences on `$2`, and 2 of them are data hazards: the ones of `and` and `or`.

**Check.** The slide draws each dependence as an arrow from `sub`'s write in CC5 to the reader's read. The arrows to `and` (CC3) and `or` (CC4) point back to an earlier cycle. The arrow to `add` goes straight down in CC5, and the one to `sw` points ahead to CC6. Slide 4 puts it in words: dependences that **go backward in time** are data hazards. This check fails if a reader was placed in the wrong cycle, because its arrow would then point the other way.

{{fig:l21a-data-hazards-l21-4}} redraws slide 4 with these arrows. In the drawings of this chapter, red marks a path that goes back in time or is blocked, and green marks a path that works.

:::diagram l21a-data-hazards-l21-4
Slide 4 on a multiple clock cycle diagram: one arrow from the register write of the first instruction to each later read of the same register.
:::

:::explain
Each row is one instruction and each column one clock cycle; the thin grey bars between the boxes are the pipeline registers. Start at the Reg box of `sub` in CC5, where -20 is written, and follow the four arrows down to the Reg boxes where the other instructions read `$2`. The two red arrows end in CC3 and CC4, earlier than CC5: these are the two data hazards. Find the green arrow that goes straight down inside CC5 and say why `add` still gets -20.
:::

The **distance** of a dependence is how many places later the reader comes in the list: `and` is at distance 1 from `sub`, and `sw` at distance 4. The four lines above show the rule for this pipeline. In general, a writer fetched in CC$k$ writes in CC$(k + 4)$, and a reader at distance $d$ reads in CC$(k + d + 1)$. The read sees the new value when $k + d + 1 \ge k + 4$, which means $d \ge 3$. So a reader at distance 1 or 2 meets a data hazard, and a reader at distance 3 or more does not.

### The Software Solution: Reorder or Insert nops {slides:L21-5} {#l21a-software-solution}

The compiler sees the whole program before it runs, so it can keep each reader far enough from its writer. Slide 5 asks for exactly that: the compiler guarantees that no data hazard is ever left in the code. It has two tools.

- **Move an independent instruction into the gap.** An instruction from elsewhere in the program can sit between the writer and the reader, as long as moving it changes no value that any instruction reads.
- **Insert a nop.** Do this when no such instruction exists. A **nop** ("no operation") is an instruction that changes nothing. Slide 5 gives the one for MIPS (Microprocessor without Interlocked Pipeline Stages), the instruction set of this course: the 32-bit word of all zeros, which is the instruction `sll $0, $0, 0`. It shifts `$0` by 0 places and writes the result into `$0`, and `$0` always holds 0, so nothing changes.

Here `and` is at distance 1 from `sub` and must be at distance 3. So two instructions must go between them. Slide 5's right listing uses two nops:

```text
sub $2, $1, $3
nop
nop
and $12, $2, $5
or  $13, $6, $2
add $14, $2, $2
sw  $15, 100($2)
```

Now `and` is in place 4. It is fetched in CC4 and reads `$2` in CC5, the cycle in which `sub` writes it, so it gets -20. `or` is at distance 4 and reads in CC6. The price is time: seven instructions take $7 + 4 = 11$ cycles, against $5 + 4 = 9$ cycles for the original five. The two nops cost $11 - 9 = 2$ cycles. {{fig:l21a-software-nops}} shows the new timing.

:::diagram l21a-software-nops
Slide 5 with two nops after the first instruction: the multiple clock cycle diagram of the seven instructions.
:::

:::explain
The two grey rows are the nops: they pass through every stage and change nothing. Start at the Reg box of `sub` in CC5 and follow the green arrows. The first one goes straight down to the read of `and`, also in CC5, and the others go to later cycles. Count the columns: the last write, by `sw`, is in CC11, two cycles later than on slide 4.
:::

Slide 5's left listing fills the same two places with real instructions, `lw $10, 40($3)` and `slt $5, $6, $7`. The load is a correct filler. It reads `$3`, which no instruction here writes, and it writes `$10`, which none of them reads.

**Slide issue.** The `slt` is not a correct filler. Slide 5 puts `slt $5, $6, $7` just before `and $12, $2, $5`, and `slt` writes `$5`, which `and` reads. So `and` now gets the `slt` result in place of the `$5` it had before: the move changes what the program computes. It also makes a new data hazard, because `and` reads `$5` at distance 1 from `slt`. Read the left listing as the pattern (two independent instructions in the gap), not as a legal pair.

Slide 5 ends with two warnings. Such compiler solutions **may not always be possible**, because a program may have no independent instruction to move. And nops slow the machine down, by one clock cycle each.

{slides:L21-5}

:::question Spacing a load chain with nops {#l21a-q-nops-reorder}
A pipeline has no forwarding. Its register file is written in the first half of a clock cycle and read in the second half. It must run these five instructions:

```text
lw  $1, 0($5)
add $2, $1, $6
sub $3, $2, $7
lw  $4, 4($5)
or  $8, $5, $6
```

- **(a)** Keep the order. Insert the fewest nops that leave no data hazard, and give the number of clock cycles.
- **(b)** Now you may also reorder the instructions. Find an order that needs the fewest nops, and give its number of clock cycles.
:::

:::solution
**Given.** The five instructions above, in places 1 to 5. No forwarding. A register written in a cycle can be read in that same cycle.

| Place | Instruction | Reads | Writes |
| :- | :- | :- | :- |
| 1 | `lw $1, 0($5)` | `$5` | `$1` |
| 2 | `add $2, $1, $6` | `$1`, `$6` | `$2` |
| 3 | `sub $3, $2, $7` | `$2`, `$7` | `$3` |
| 4 | `lw $4, 4($5)` | `$5` | `$4` |
| 5 | `or $8, $5, $6` | `$5`, `$6` | `$8` |

**Find.** (a) The nops and clock cycles in the given order. (b) The best order, its nops and its clock cycles.

**Method.** A reader must come at distance 3 or more after its writer. With $n$ instructions in all, nops included, the program takes $n + 4$ clock cycles.

**(a) Given order.** Only two reads use a register written in the list: `add` reads `$1` from place 1, and `sub` reads `$2` from place 2. The last two instructions read only `$5` and `$6`, which nobody writes.

1. **Nops before `add`.** It must be in place $1 + 3 = 4$ or later. It is in place 2, so $4 - 2 = 2$ nops go before it, and `add` moves to place **4**.
2. **Where `sub` must go.** It must be in place $4 + 3 = 7$ or later.
3. **Nops before `sub`.** The two nops moved it to place $3 + 2 = 5$, so $7 - 5 = 2$ more nops go before it, and `sub` moves to place **7**.
4. **Nops.** $2 + 2 = \mathbf{4}$.
5. **Clock cycles.** $5 + 4 = 9$ instructions, so $9 + 4 = \mathbf{13}$ cycles.

**(b) Reordering.**

1. **The chain.** `lw $1`, `add` and `sub` form a chain: `add` is at least 3 places after `lw $1`, and `sub` at least 3 places after `add`. With `lw $1` in place 1, `sub` can be no earlier than place $1 + 3 + 3 = 7$. Putting anything before `lw $1` only pushes the chain later.
2. **Fewest nops.** Seven places hold the 5 instructions, so at least $7 - 5 = \mathbf{2}$ nops are needed, whatever the order.
3. **An order that reaches 2.** `lw $1, 0($5)`, `lw $4, 4($5)`, `or $8, $5, $6`, `add $2, $1, $6`, `nop`, `nop`, `sub $3, $2, $7`. The two moved instructions are independent: they read only `$5` and `$6`, which nobody writes, and nobody reads the `$4` and `$8` they write.
4. **Clock cycles.** $5 + 2 = 7$ instructions, so $7 + 4 = \mathbf{11}$ cycles.

**Check.**

- (a): each of the two hazards is at distance 1 and needs $3 - 1 = 2$ places of padding, so $2 \times 2 = 4$ nops, as counted.
- (b): in the new order `add` is in place 4 and reads `$1` in CC5, when `lw $1` (fetched in CC1) writes it in CC$(1 + 4) = $ CC5. `sub` is in place 7 and reads `$2` in CC8, when `add` writes it in CC$(4 + 4) = $ CC8.

**Answer.** (a) **4 nops** and **13 clock cycles**. (b) **2 nops** and **11 clock cycles**, for example with `lw $4` and `or` moved up between `lw $1` and `add`. Reordering saves 2 cycles here, but it cannot remove every nop, because the chain needs seven places.
:::

### The Hardware Solution: Forwarding {slides:L21-6} {#l21a-forwarding-idea}

Nops cost a clock cycle each, and the hardware can do better. Look at slide 4 again. `sub` computes -20 in its ALU in CC3, and from then on the value sits inside the pipeline. Only the register file gets it late, in CC5.

:::keyidea Forwarding
Slide 6's idea: use the intermediate data. Take the new value from the pipeline register where it already sits, and do not wait until it is written into its destination register.
:::

Sending a value this way is called **forwarding**. Many textbooks also call it bypassing; that name is an addition, not on the slides. Slide 6 splits forwarding into two steps: first detect the data hazard, then forward the intermediate data to remove it.

{slides:L21-7,L21-21}

To build both steps we need the pipelined datapath with control, which slide 7 shows again "as before". Its side note says that control signals come from the control parts of the pipeline registers: each stage reads its signals from the field of the pipeline register in front of it. Three parts of slide 7 matter in this chapter.

| Part of slide 7 | Where it is | What it does here |
| :- | :- | :- |
| `RegWrite` | the WB field | It is 1 when the instruction will write a register. It tells whether an instruction ahead has a value to give. |
| `MemRead` | the M field | It is 1 when the instruction reads data memory, which only a load does. It tells the hardware that an instruction is a load. |
| The `RegDst` multiplexor | the EX stage | It picks Instruction [20-16], the Rt field, on input 0, or Instruction [15-11], the Rd field, on input 1. Its output is the destination register number that EX/MEM and MEM/WB carry on. |

In short, a reader at distance 1 or 2 from its writer meets a data hazard. The compiler can space the two apart with independent instructions or nops, or the hardware can forward the value.

## The Forwarding Unit {slides:L21-8} {#l21a-forwarding-unit}

To forward, the hardware must notice in every clock cycle that the instruction in EX needs a value that is still on its way to the register file. This section builds that test, the multiplexors that pick the value, and the unit that drives them.

### The Four Hazard Conditions {#l21a-hazard-conditions}

Start with where the writer can be while its reader is in EX. At distance 1 the writer is one stage ahead, in MEM. At distance 2 it is two stages ahead, in WB. At distance 3 the reader already read the new value in ID. So the test compares the two source registers of the instruction in EX with the destination register of the instructions in MEM and in WB.

The slides name a field by its pipeline register and its name. For example, `ID/EX.RegisterRs` is the Rs number stored in ID/EX, and it belongs to the instruction now in EX.

| Field | It belongs to | What it holds |
| :- | :- | :- |
| `ID/EX.RegisterRs`, `ID/EX.RegisterRt` | the instruction in EX (the reader) | its two source register numbers |
| `EX/MEM.RegisterRd` | the instruction in MEM, one ahead | its destination register number |
| `MEM/WB.RegisterRd` | the instruction in WB, two ahead | its destination register number |

The slides call the destination field RegisterRd even for a load, which writes Rt: the field holds whichever number the `RegDst` multiplexor chose. Slide 8 lists the four **hazard conditions**:

| Condition | Test | When it is true |
| :- | :- | :- |
| 1a | `EX/MEM.RegisterRd = ID/EX.RegisterRs` | the instruction one ahead writes the reader's first source |
| 1b | `EX/MEM.RegisterRd = ID/EX.RegisterRt` | the instruction one ahead writes the reader's second source |
| 2a | `MEM/WB.RegisterRd = ID/EX.RegisterRs` | the instruction two ahead writes the reader's first source |
| 2b | `MEM/WB.RegisterRd = ID/EX.RegisterRt` | the instruction two ahead writes the reader's second source |

Slide 8's own instance comes from slide 4. In CC4, `and $12, $2, $5` is in EX and `sub $2, $1, $3` is in MEM. `EX/MEM.RegisterRd` is 2 and `ID/EX.RegisterRs` is 2, so condition 1a holds. One cycle later (a check these notes add), `or $13, $6, $2` is in EX and `sub` is in WB. `MEM/WB.RegisterRd` is 2 and `ID/EX.RegisterRt` is 2, so condition 2b holds.

A number match is not enough to forward. Slide 8 adds two tests on the instruction ahead, which the slide calls "the later instruction": it is later along the pipeline, which means earlier in program order.

- **It must write a register.** `RegWrite` must be 1. A store such as `sw` writes no register, but its destination field still holds some number. If that number matched, forwarding would pass on a value that is not a register value at all.
- **Its destination must not be `$0`.** `$0` always reads as 0 and is never overwritten. An instruction that names `$0` as its destination has nothing to forward.

{{fig:l21a-hazard-conditions}} draws the four tests as comparators between the three pipeline registers.

:::diagram l21a-hazard-conditions
The four hazard conditions of slide 8 as comparators between ID/EX, EX/MEM and MEM/WB, with the two extra tests on the instruction ahead.
:::

:::explain
On the left is ID/EX with the two source numbers of the reader; on the right are EX/MEM and MEM/WB with the destination number of the instructions one and two ahead. Each circle marked "=" is one comparator. Follow the wire from `EX/MEM.RegisterRd` to the comparators 1a and 1b, then the wire from `MEM/WB.RegisterRd` to 2a and 2b. Inside each right-hand box, under its field, find the two extra tests that must also pass before a match leads to forwarding.
:::

### Forwarding Paths and the ALU Input Multiplexors {slides:L21-9} {#l21a-forwarding-muxes}

Once a hazard is found, the right value must reach the ALU. Slide 9's plan has two parts. First, let the ALU take its inputs not only from ID/EX but also from the later pipeline registers, EX/MEM and MEM/WB. Second, put multiplexors with control signals in front of the ALU to choose.

Slide 9 adds two rows to the timing of slide 4. They show when each pipeline register holds the -20 that `sub` computes; X means the register holds nothing of interest here.

| Clock cycle | CC1 | CC2 | CC3 | CC4 | CC5 | CC6 to CC9 |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| `$2` in the register file | 10 | 10 | 10 | 10 | 10, then -20 | -20 |
| EX/MEM | X | X | X | -20 | X | X |
| MEM/WB | X | X | X | X | -20 | X |

Read the rows with the instruction timing. `sub`'s ALU result enters EX/MEM at the end of CC3, so EX/MEM holds it during CC4. One cycle later it is in MEM/WB.

- `and` is in EX in CC4, so it takes -20 from EX/MEM.
- `or` is in EX in CC5, so it takes -20 from MEM/WB.
- `add` and `sw` read -20 from the register file in CC5 and CC6, as they did on slide 4.

Each value now travels to the same cycle or a later one. Slide 9 says it this way: **dependencies between pipelines move forward in time**. {{fig:l21a-forwarding-paths}} shows the new arrows.

:::diagram l21a-forwarding-paths
Slide 9: the program of slide 4 with forwarding, where the second and third instructions take the new value from EX/MEM and from MEM/WB.
:::

:::explain
The top rows give the value of `$2` in the register file, in EX/MEM and in MEM/WB for each cycle; the green -20 marks the cycle each pipeline register holds it. Start at the EX/MEM bar of `sub` at the end of CC3 and follow the first green arrow to the ALU of `and` in CC4. Then follow the second one from the MEM/WB bar of `sub` to the ALU of `or` in CC5. Notice that every arrow now ends in the same column or one further right: no red arrow is left.
:::

{slides:L21-10}

Slide 10 shows the hardware in the EX stage, before and after forwarding. Before, each ALU input came straight from ID/EX. After, a 3-input multiplexor sits in front of each ALU input. The upper one feeds the first operand, the value of Rs, and its select signal is **ForwardA**. The lower one feeds the second operand, the value of Rt, and its select signal is **ForwardB**. A new block, the **forwarding unit**, compares register numbers and sets both select signals. {{fig:l21a-forwarding-ex-muxes}} redraws both halves of slide 10.

:::diagram l21a-forwarding-ex-muxes
Slide 10: the EX stage before forwarding, and after it, with two 3-input multiplexors in front of the ALU and the forwarding unit that drives them.
:::

:::explain
Panel (a) is the EX stage before forwarding: ID/EX feeds the ALU directly. In panel (b), start at the upper multiplexor and read its three inputs from top to bottom: 00 from ID/EX, 10 from EX/MEM, 01 from MEM/WB. Follow the two green wires back into both multiplexors: one from the ALU result held in EX/MEM, and one from the multiplexor after MEM/WB. Then find the four register numbers that enter the forwarding unit, and the two select signals that leave it: ForwardA in blue and ForwardB in violet.
:::

{slides:L21-11}

Slide 11 gives the meaning of each select value; slide 10 prints the same codes beside its drawing.

| Select value | Source | What the ALU operand is |
| :- | :- | :- |
| `ForwardA = 00` | ID/EX | The first ALU operand comes from the register file. |
| `ForwardA = 10` | EX/MEM | The first ALU operand is forwarded from the prior ALU result. |
| `ForwardA = 01` | MEM/WB | The first ALU operand is forwarded from data memory or an earlier ALU result. |
| `ForwardB = 00` | ID/EX | The second ALU operand comes from the register file. |
| `ForwardB = 10` | EX/MEM | The second ALU operand is forwarded from the prior ALU result. |
| `ForwardB = 01` | MEM/WB | The second ALU operand is forwarded from data memory or an earlier ALU result. |

Why "data memory or an earlier ALU result" for MEM/WB? The slide's footnote says it depends on the selection in the rightmost multiplexor of the datapath. That multiplexor is driven by `MemtoReg` in WB. For a load it passes on the word read from data memory, and for an ALU instruction it passes on the ALU result. The forwarded MEM/WB value is taken after this multiplexor, so it is always the value about to be written into the register file.

:::widget pipeline-diagram preset=l21-4
Select CC4 and then CC5, and read ForwardA and ForwardB for `and` and for `or`. Then turn Forwarding off and watch where stall cycles appear in place of the forwards.
:::

### The Forwarding Rules: EX Hazard and MEM Hazard {slides:L21-12} {#l21a-forwarding-rules}

The forwarding unit turns the four conditions and the two extra tests into values of ForwardA and ForwardB. Slide 12 gives the rule for a hazard with the instruction one ahead. It is called an **EX hazard**, because the value comes from EX/MEM, just after that instruction's EX stage. The slide writes the not-equal sign as ≠; the listing writes it `!=`.

```text
if (    EX/MEM.RegWrite                          // E1: if there is a write ...
    and (EX/MEM.RegisterRd != 0)                 // E2: ... to a non-$0 register ...
    and (EX/MEM.RegisterRd = ID/EX.RegisterRs) ) // E3: ... which matches, then
        ForwardA = 10
```

| Line | What it tests | Why it is there | What goes wrong without it |
| :- | :- | :- | :- |
| E1 `EX/MEM.RegWrite` | The instruction one ahead will write a register. | Only an instruction that writes a register has a value to give. | An `sw` one ahead has an ALU result, its store address. With a matching number field, that address would be forwarded as if it were a register value. |
| E2 `EX/MEM.RegisterRd != 0` | Its destination is not `$0`. | `$0` always reads as 0, whatever an instruction tries to write into it. | A reader of `$0` would get the result of an instruction that "wrote" `$0`, in place of 0. |
| E3 `EX/MEM.RegisterRd = ID/EX.RegisterRs` | Its destination is the reader's first source: condition 1a. | This is the dependence itself. | Every result would be forwarded, needed or not. |

The rule for ForwardB is the same, with `ID/EX.RegisterRt` in line E3 (condition 1b) and `ForwardB = 10` as the result.

{slides:L21-13}

Slide 13 gives the rule for a hazard with the instruction two ahead. It is called a **MEM hazard**, because the value comes from MEM/WB, just after that instruction's MEM stage.

```text
if (    MEM/WB.RegWrite                          // M1: if there is a write ...
    and (MEM/WB.RegisterRd != 0)                 // M2: ... to a non-$0 register ...
    and (EX/MEM.RegisterRd != ID/EX.RegisterRs)  // M3: ... and not already a register match
                                                 //     with the earlier pipeline register ...
    and (MEM/WB.RegisterRd = ID/EX.RegisterRs) ) // M4: ... but a match with the later
        ForwardA = 01                            //     pipeline register, then
```

Lines M1, M2 and M4 are lines E1, E2 and E3 moved one pipeline register along, to MEM/WB; M4 is condition 2a. The rule for ForwardB uses `ID/EX.RegisterRt` in M3 and M4 (condition 2b) and gives `ForwardB = 01`. The slide calls EX/MEM the earlier pipeline register and MEM/WB the later one, by their order along the pipeline.

The new line is M3. It is there for the case where both instructions ahead write the reader's register, so that EX/MEM and MEM/WB both hold a new value of it. This case is a **double data hazard**. The instruction in EX/MEM comes later in program order, so its value is the newer one, and that is the value the reader must get. M3 stops the MEM rule when EX/MEM already matches, so the EX rule's 10 stands.

Slide 13's example is three adds in a row into `$1`; the slide guesses that such code comes from summing an array ("array summing?"). Give the registers values of our own: `$1` = 1, `$2` = 2, `$3` = 3, `$4` = 4.

```text
add $1, $1, $2
add $1, $1, $3
add $1, $1, $4
```

The first `add` computes $1 + 2 = 3$. The second gets that 3 from EX/MEM and computes $3 + 3 = 6$. When the third is in EX, EX/MEM holds the 6 of the second `add`, and MEM/WB holds the 3 of the first. Both destinations are 1. The program means $6 + 4 = 10$. With the MEM/WB value the ALU would compute $3 + 4 = 7$. M3 sees `EX/MEM.RegisterRd` = 1 = `ID/EX.RegisterRs`, so the MEM rule does not fire, ForwardA stays 10, and the ALU gets 6.

:::pitfall Two wrong ways to forward
- **Taking the MEM/WB value in a double data hazard.** It tempts because MEM/WB is the register nearer to the register file, so its value looks more final. But it is the older value: in the three adds above it gives 7 where the program means 10.
- **Forwarding whenever the register numbers match.** It tempts because conditions 1a to 2b are only number tests. But an instruction that writes no register, such as `sw`, still carries a number in its destination field, and without E1 or M1 its meaningless value would be forwarded.
:::

**Correction to slide 13 (labelled; not on the slides).** Line M3 tests only register numbers. It forgets to ask whether the instruction in EX/MEM writes a register at all. An instruction that writes nothing still carries a destination number, and if that number equals the source, M3 wrongly blocks a MEM forward that is needed. The complete test, as the Patterson and Hennessy textbook writes it in its later editions, replaces M3:

```text
if (    MEM/WB.RegWrite
    and (MEM/WB.RegisterRd != 0)
    and not (    EX/MEM.RegWrite
             and (EX/MEM.RegisterRd != 0)
             and (EX/MEM.RegisterRd = ID/EX.RegisterRs) )
    and (MEM/WB.RegisterRd = ID/EX.RegisterRs) )
        ForwardA = 01
```

In words: the MEM rule backs off only when the EX rule really fires, which means when EX/MEM passes E1, E2 and E3. ForwardB changes in the same way, with Rt.

The usual instruction in EX/MEM that writes nothing is a **bubble**: an empty instruction with every control signal 0. The hardware sends one down the pipeline when it must hold an instruction back one cycle after a load; [How the Hardware Stalls](#l21a-stall-mechanics) builds it. A bubble keeps the register numbers of the instruction it stands in for. Its zeroed `RegDst` picks Rt, so its destination field is that instruction's Rt. Take `lw $2, 20($1)` followed at once by `add $3, $2, $2`.

- `add` is held back one cycle, and a bubble goes ahead of it. When `add` is in EX, EX/MEM holds the bubble, whose destination field is 2 (the Rt of `add`). MEM/WB holds `lw`, with the loaded word for `$2`.
- **Slide 13's test.** M3 asks whether 2 ≠ 2, which is false, so the MEM rule does not fire: ForwardA stays 00, and ForwardB stays 00 in the same way. `add` uses the old `$2` it read before the load wrote it: wrong.
- **Complete test.** `EX/MEM.RegWrite` is 0, so the bracket after `not` is false and the `not` is true. ForwardA = 01 and ForwardB = 01, and `add` gets the loaded word on both inputs: right.

Every example on the slides gives the same answer under both tests; the one cycle of the slides with a bubble in EX/MEM is checked in the stalling example. Where the two tests differ, the complete test is the one that gives the right value, so use it.

### The Datapath with the Forwarding Unit {slides:L21-14} {#l21a-forwarding-datapath}

Slide 14 puts the forwarding unit into the whole pipeline, which answers one question: where do the unit's inputs come from? {{fig:l21a-datapath-forwarding}} redraws it.

:::diagram l21a-datapath-forwarding
Slide 14: the pipelined datapath with the forwarding unit and its control wires; branch hardware and the ALUSrc multiplexor are left out.
:::

:::explain
Start at the forwarding unit below the ALU multiplexors and follow its inputs back. The Rs and Rt numbers come from ID/EX, and the destination numbers come from EX/MEM and MEM/WB. The two amber wires on its right bring the `RegWrite` bits from the WB fields of those registers. Then follow ForwardA, in blue, and ForwardB, in violet, up into the two multiplexors. Find the small `RegDst` multiplexor that picks Rt or Rd as the destination number carried into EX/MEM.
:::

| Input or output | Where it comes from or goes | What it means |
| :- | :- | :- |
| Rs and Rt numbers of the instruction in EX | ID/EX | The reader's two sources. Slide 14 labels these wires `IF/ID.RegisterRs` and `IF/ID.RegisterRt`, by where they leave IF/ID one stage earlier. |
| `EX/MEM.RegisterRd` | EX/MEM, after the `RegDst` multiplexor | The destination of the instruction one ahead. |
| `MEM/WB.RegisterRd` | MEM/WB | The destination of the instruction two ahead. |
| `EX/MEM.RegWrite`, `MEM/WB.RegWrite` | the WB fields of EX/MEM and MEM/WB | Whether those instructions write a register. |
| ForwardA, ForwardB | out to the two ALU input multiplexors | The select values of slide 11. |

Slide 14 draws `IF/ID.RegisterRt` twice because Rt has two uses. As a source it goes to the forwarding unit, and as a possible destination it goes to the `RegDst` multiplexor beside Rd.

The slide adds two notes. First, the block is called the forwarding unit, not the hazard detection unit, because once the data is forwarded there is no hazard left. Second, so far only forwarding to R-type instructions is handled. The drawing leaves out the `ALUSrc` multiplexor, which picks the immediate for instructions such as `lw`, `sw` and `addi`, and its caption says that the branch hardware is left out to keep the drawing simple.

In every clock cycle the forwarding unit compares the Rs and Rt of the instruction in EX with the destinations of the two instructions ahead. The newest matching value wins, and an instruction that writes no register, or writes `$0`, never forwards.

## Forwarding, Clock by Clock {slides:L21-15} {#l21a-forwarding-trace}

Slides 15 to 19 run the forwarding rules on a short program and show the datapath in each clock cycle. Watch which multiplexor input each cycle picks, and which rule picks it.

**Given.** The program of slide 15:

```text
sub $2, $1, $3
and $4, $2, $5
or  $4, $4, $2
add $9, $4, $2
```

| Instruction | Rs | Rt | Destination | Fetched in |
| :- | :-: | :-: | :-: | :-: |
| `sub $2, $1, $3` | 1 | 3 | 2 | CC1 |
| `and $4, $2, $5` | 2 | 5 | 4 | CC2 |
| `or $4, $4, $2` | 4 | 2 | 4 | CC3 |
| `add $9, $4, $2` | 4 | 2 | 9 | CC4 |

The slides call the instructions before `sub` `before<1>` and `before<2>`, and the ones after `add` `after<1>` and `after<2>`. These notes take it that none of them writes a register these four use. The slides colour each new value: red for the `$2` that `sub` makes, green for the `$4` that `and` makes, blue for the `$4` that `or` makes. The arrows in the slide drawings carry the same colours. Beside each WB field the slides print its two control bits; 10 means `RegWrite` = 1 and `MemtoReg` = 0.

**Find.** ForwardA and ForwardB in each of CC3 to CC6.

**Method.** In each cycle take the instruction in EX. For each of its sources, try the EX rule, lines E1 to E3, and then the MEM rule, lines M1 to M4. If neither fires, the select is 00.

In CC3 ([Slide 16](#slide:L21-16)), `sub` is in EX. Its sources are `$1` and `$3`, and the two instructions ahead, `before<1>` and `before<2>`, write neither, so ForwardA and ForwardB are both 00. In CC4 ([Slide 17](#slide:L21-17)), `and` is in EX and `sub` is in MEM. For Rs: E1 holds because `sub` writes a register, E2 holds because 2 ≠ 0, and E3 holds because 2 = 2, so ForwardA = 10. For Rt = 5, neither instruction ahead writes `$5`, so ForwardB = 00. The table runs all four cycles.

{slides:L21-16..19}

| Cycle | In EX (Rs, Rt) | In MEM (destination) | In WB (destination) | ForwardA | ForwardB | Why |
| :- | :- | :- | :- | :-: | :-: | :- |
| CC3 ([Slide 16](#slide:L21-16)) | `sub` (1, 3) | `before<1>` | `before<2>` | 00 | 00 | Nothing ahead writes `$1` or `$3`. |
| CC4 ([Slide 17](#slide:L21-17)) | `and` (2, 5) | `sub` (2) | `before<1>` | 10 | 00 | A: EX rule, 1a, 2 = 2. B: nothing ahead writes `$5`. |
| CC5 ([Slide 18](#slide:L21-18)) | `or` (4, 2) | `and` (4) | `sub` (2) | 10 | 01 | A: EX rule, 1a, 4 = 4. B: the EX rule fails because 4 ≠ 2; the MEM rule fires by 2b, 2 = 2, and M3 passes because 4 ≠ 2. |
| CC6 ([Slide 19](#slide:L21-19)) | `add` (4, 2) | `or` (4) | `and` (4) | 10 | 00 | A: EX rule, 1a, 4 = 4, the `$4` of `or`. The MEM rule matches too, 4 = 4, but M3 fails because 4 = 4: a double data hazard, and the newer `$4` wins. B: nobody ahead writes `$2`; `add` read it in ID in CC5, when `sub` wrote it. |

Collected over CC3, CC4, CC5 and CC6: ForwardA = 00, 10, 10, 10 and ForwardB = 00, 00, 01, 00. No cycle is lost.

**Check.** The slides' coloured arrows give the same picks by a separate route. Slide 17 has one red arrow into the upper multiplexor. Slide 18 has a green arrow into the upper multiplexor and a red one into the lower. Slide 19 has a blue arrow into the upper multiplexor, and a green arrow from MEM/WB struck out with a red cross. This check fails if a select was read from the wrong pipeline register, because the arrow colour names the instruction the value comes from.

{{fig:l21a-forwarding-trace}} shows the same four cycles as a grid of stages against clock cycles.

:::diagram l21a-forwarding-trace
Slides 15 to 19: which instruction is in each stage in CC3 to CC6, with the forwards into EX drawn as arrows.
:::

:::explain
Each column is one clock cycle and each row one stage, so an instruction moves one row down per column. The EX row, in blue, holds the instruction whose operands are being chosen. Follow each green arrow from the MEM row or the WB row up into the EX row; its label gives the select it sets, so A = 10 means ForwardA = 10. In CC6, find the red dashed arrow from the WB row with the cross: the MEM rule matches there, but M3 blocks it.
:::

:::widget pipeline-diagram preset=l21-15 cc=5
Step from CC5 to CC6 and find the forward that the double data hazard test blocks.
:::

In this program forwarding removes every hazard without losing a cycle: each value is taken from EX/MEM or MEM/WB in the cycle its reader is in EX.

{slides:L21-15}

:::question Both ALU inputs forwarded at once {#l21a-q-forward-both}
The pipeline has the forwarding unit of slides 12 to 14. Before the code runs, `$1` = 12 and `$2` = 3, and no earlier instruction writes these registers.

```text
add $3, $1, $2
add $4, $3, $3
and $5, $4, $3
```

- **(a)** Give ForwardA, ForwardB and the two ALU input values in the cycle when the second `add` is in EX.
- **(b)** Do the same for the cycle when `and` is in EX, and give the final value of `$5`.
:::

:::solution
**Given.**

| Instruction | Rs | Rt | Destination | Fetched in | In EX in |
| :- | :-: | :-: | :-: | :-: | :-: |
| `add $3, $1, $2` | 1 | 2 | 3 | CC1 | CC3 |
| `add $4, $3, $3` | 3 | 3 | 4 | CC2 | CC4 |
| `and $5, $4, $3` | 4 | 3 | 5 | CC3 | CC5 |

`$1` = 12 and `$2` = 3. An instruction fetched in CC$k$ is in EX in CC$(k + 2)$.

**Find.** (a) The selects and ALU inputs of the second `add`. (b) The selects and ALU inputs of `and`, and `$5`.

**Method.** For each source of the instruction in EX, try the EX rule and then the MEM rule; if neither fires, the select is 00.

**(a) Second add, CC4.**

1. **The first add.** It was in EX in CC3 and computed $12 + 3 = \mathbf{15}$. In CC4 it is in MEM, so EX/MEM holds destination 3, `RegWrite` 1 and the value 15.
2. **ForwardA.** Rs = 3. E1 holds since `RegWrite` is 1, E2 holds since 3 ≠ 0, and E3 holds since 3 = 3. So ForwardA = **10**, and the first input is 15.
3. **ForwardB.** Rt = 3 as well, and the same three tests hold, so ForwardB = **10** and the second input is 15. Both inputs come from EX/MEM in the same cycle.
4. **Result.** $15 + 15 = \mathbf{30}$, which enters EX/MEM at the end of CC4.

**(b) and, CC5.**

1. **What is ahead.** EX/MEM holds the second `add` (destination 4, value 30). MEM/WB holds the first `add` (destination 3, value 15). Both have `RegWrite` 1.
2. **ForwardA.** Rs = 4. EX rule: 4 = 4, so ForwardA = **10** and the first input is 30.
3. **ForwardB.** Rt = 3. EX rule: E3 fails because 4 ≠ 3. MEM rule: M1 holds, and M2, M3 and M4 hold since 3 ≠ 0, 4 ≠ 3 and 3 = 3. So ForwardB = **01**, and the second input is 15.
4. **Binary.** $30 = 16 + 8 + 4 + 2$, which is $11110_2$, and $15 = 8 + 4 + 2 + 1$, which is $01111_2$.
5. **AND, bit by bit.** Only the three middle bits are 1 in both, so the result is $01110_2 = 8 + 4 + 2 = \mathbf{14}$.

**Check.**

- Selects, by distance: the second `add` is at distance 1 from the first, so both of its inputs come from EX/MEM with select 10. `and` is at distance 1 from the second `add`, so `$4` comes with 10, and at distance 2 from the first, so `$3` comes with 01.
- Value: 15 is the low four bits all set, so ANDing with 15 keeps the remainder after dividing by 16: $30 - 16 = 14$.

**Answer.** (a) ForwardA = **10** and ForwardB = **10**, with inputs 15 and 15. (b) ForwardA = **10** with input 30 and ForwardB = **01** with input 15, so `$5` = **14**. The `$3` that `and` needs comes from MEM/WB, because the newer EX/MEM value belongs to `$4`.
:::

{slides:L21-12}

:::question A result written to register zero {#l21a-q-zero-register}
The pipeline has the forwarding unit of slides 12 and 13. Before the code runs, `$1` = 5, `$2` = 6 and `$4` = 9.

```text
add $0, $1, $2
sub $3, $0, $4
```

- **(a)** Give ForwardA, ForwardB and the value of `$3` with the rules as printed.
- **(b)** Give them again for a faulty forwarding unit that lacks the test `EX/MEM.RegisterRd != 0`.
:::

:::solution
**Given.** `add $0, $1, $2`: Rs 1, Rt 2, destination 0, fetched in CC1. `sub $3, $0, $4`: Rs 0, Rt 4, destination 3, fetched in CC2. `$1` = 5, `$2` = 6, `$4` = 9. `$0` always reads as 0.

**Find.** (a) The selects and `$3` with the rules as printed. (b) The same without line E2.

**Method.** `sub` is in EX in CC4, with `add` one ahead in MEM. Test E1 to E3 for each source; nothing is two ahead in WB that writes these registers.

**(a) Rules as printed.**

1. **What is ahead.** `add` computed $5 + 6 = \mathbf{11}$ in CC3. In CC4, EX/MEM holds destination 0, `RegWrite` 1 and the value 11.
2. **ForwardA.** Rs = 0. E1 holds, but E2 asks whether 0 ≠ 0, which is false. So ForwardA = **00**, and the first input is the register file's `$0`, which is 0.
3. **ForwardB.** Rt = 4, and EX/MEM's destination is 0, so E3 fails: ForwardB = **00**, and the second input is 9.
4. **Result.** $0 - 9 = \mathbf{-9}$.

**(b) Without E2.**

1. **ForwardA.** E1 holds and E3 holds (0 = 0), so ForwardA = **10**, and the first input is 11.
2. **ForwardB.** Unchanged: **00**, input 9.
3. **Result.** $11 - 9 = \mathbf{2}$.

**Check.** `$0` is wired to 0, so `sub $3, $0, $4` must compute $0 - 9 = -9$ whatever came before it. Answer (a) matches; answer (b) does not.

**Answer.** (a) ForwardA = **00**, ForwardB = **00**, `$3` = **-9**. (b) ForwardA = **10**, ForwardB = **00**, `$3` = **2**, which is wrong: the faulty unit forwards a value that the register file threw away. A common wrong answer is that `add $0, $1, $2` is illegal. It is a legal instruction; the register file just ignores its write.
:::

## Load-Use Hazards and the Hazard Detection Unit {slides:L21-20} {#l21a-hazard-detection-unit}

Forwarding works because an ALU result exists at the end of EX. A load is different: its value comes out of data memory at the end of MEM, one stage later. Slide 20 shows that this is one cycle too late for the instruction right after the load.

### Why Forwarding Cannot Fix a Load-Use Hazard {#l21a-load-use}

Slide 20 says that a load can still cause a hazard: an instruction tries to read a register right after a load instruction that writes that register. Its program is below. The slide writes the last instruction as "Slt"; it is the MIPS instruction `slt`.

```text
lw  $2, 20($1)
and $4, $2, $5
or  $8, $2, $6
add $9, $4, $2
slt $1, $6, $7
```

`lw` is fetched in CC1, so it is in MEM in CC4. The loaded word for `$2` exists only at the end of CC4, once data memory has been read. `and` is fetched in CC2, so it is in EX in CC4, and its ALU needs `$2` at the start of CC4. A value made at the end of a cycle cannot reach the start of that same cycle. So the arrow from `lw` to `and` goes backward in time, and forwarding cannot fix it.

The other readers are fine. `or` is in EX in CC5; by then the word is in MEM/WB, and the MEM rule forwards it. `add` reads `$2` in ID in CC5, the cycle `lw` writes it, so it needs no forwarding.

So only the instruction right after the load is in trouble. This case is a **load-use data hazard**: an instruction reads a register right after a load that writes it. Slide 20's conclusion is that we need a **hazard detection unit** to stall the pipeline after the load. {{fig:l21a-load-use-hazard}} redraws slide 20.

:::diagram l21a-load-use-hazard
Slide 20: a load and the four instructions after it, with no stall; the arrow to the next instruction goes back in time.
:::

:::explain
Start at the MEM/WB bar of `lw` at the end of CC4, where the loaded word first exists. Follow the red arrow to the ALU of `and`: it ends at the start of CC4, to the left of where it begins, so it goes back in time. Then follow the two green arrows, to the ALU of `or` in CC5 and to the register read of `add` in CC5. Find the one instruction that no arrow reaches, and say why.
:::

{slides:L21-21}

Slide 21 shows the datapath of slide 7 again. The field to look at now is `MemRead`, in the M field of ID/EX. It is 1 only for a load. So while a load is in EX, `ID/EX.MemRead` = 1 tells the hardware that a load is there.

:::widget pipeline-diagram preset=l21-20
Find the clock cycle in which `and` repeats its ID stage, and the stage in which `or` waits during that cycle.
:::

### The Stall Condition {slides:L21-22} {#l21a-stall-condition}

The hardware must catch the load and its user while the user is still in ID. Once the user enters EX, it is too late to hold it back. So the hazard detection unit looks at two instructions: the one in EX, which may be a load, and the one in ID, which may use the load's result. Slide 22 gives its test.

```text
if (    ID/EX.MemRead                                   // H1: if the instruction in EX is a load ...
    and (   (ID/EX.RegisterRt = IF/ID.RegisterRs)       // H2: ... and its destination register
         or (ID/EX.RegisterRt = IF/ID.RegisterRt) ) )   //     matches either source register
        stall the pipeline                              //     of the instruction in ID, then
```

| Line | What it tests | Why it is there | What goes wrong without it |
| :- | :- | :- | :- |
| H1 `ID/EX.MemRead` | The instruction in EX is a load. | Only a load has its value too late for forwarding. | Every ALU instruction followed by its user would stall, wasting a cycle that forwarding saves. |
| H2 `ID/EX.RegisterRt = IF/ID.RegisterRs` or `= IF/ID.RegisterRt` | The load's destination is one of the two source fields of the instruction in ID. | A load writes Rt, and the instruction in ID reads its Rs and Rt. The test uses IF/ID because the instruction in ID has not reached ID/EX yet. | Every load would stall, even when nothing right after it reads the loaded register. |

On slide 20 the test fires in CC3. `lw` is in EX, with `ID/EX.MemRead` = 1 and `ID/EX.RegisterRt` = 2. `and $4, $2, $5` is in ID, with `IF/ID.RegisterRs` = 2 and `IF/ID.RegisterRt` = 5. Since 2 = 2, the unit stalls.

### How the Hardware Stalls {slides:L21-23} {#l21a-stall-mechanics}

Holding an instruction back for a clock cycle is called a **stall**. Slide 23 says one stall cycle after the load is enough, because after it the forwarding unit can deliver the value. With one stall, `and` is in EX in CC5 in place of CC4. In CC5 `lw` is in WB, so its word is in MEM/WB, and the MEM rule forwards it.

To stall for one cycle, the hardware does three things at once:

| Action | What it does | Why | What goes wrong without it |
| :- | :- | :- | :- |
| `IF/IDWrite` = 0 | IF/ID keeps its contents, so the instruction in ID is decoded again in the next cycle. | The user must wait in ID until the loaded word can be forwarded. | The user would move on into EX and use the old register value. |
| `PCWrite` = 0 | The program counter (PC) keeps its value, so the instruction in IF is fetched again in the next cycle. | The instruction just behind the user, in IF, has nowhere to go while IF/ID is held. | The PC would move on, and the instruction in IF would never be written into IF/ID: it would be lost. |
| EX, M and WB control fields of ID/EX set to 0 | The instruction that enters EX in the next cycle does nothing: it writes no register and no memory. | The user's decoded copy still enters ID/EX, and it must not act. | That copy would run on the old value, as well as running again a cycle later. |

`PCWrite` and `IF/IDWrite` are the slides' names for these two new write-enable signals. An instruction whose control signals are all 0 behaves like a nop. Slide 23 says that the instruction just behind the load effectively becomes a nop, and a **bubble** is said to have been inserted into the pipeline.

Why not make the bubble by setting the instruction bits to 0, the way a `nop` is 32 zero bits? Slide 23 answers: the instruction in ID has already been decoded and its control signals made. So the zeros must go into the control fields of ID/EX, not into the instruction.

{slides:L21-24}

Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are `ID/EX.MemRead`, `ID/EX.RegisterRt`, `IF/ID.RegisterRs` and `IF/ID.RegisterRt`. Its outputs are `PCWrite` to the PC, `IF/IDWrite` to IF/ID, and the select of a new multiplexor between the control unit and ID/EX. That multiplexor passes either the control signals or 0 into the EX, M and WB fields. {{fig:l21a-hazard-detection-datapath}} redraws slide 24.

:::diagram l21a-hazard-detection-datapath
Slide 24: the pipelined datapath with both the forwarding unit and the hazard detection unit; branch hardware is left out.
:::

:::explain
Start at the hazard detection unit at the top left and find its four inputs: `ID/EX.MemRead` from the M field, `ID/EX.RegisterRt`, and the two source numbers from IF/ID. Follow its three outputs: `PCWrite` to the PC, `IF/IDWrite` to IF/ID, and the select of the multiplexor that feeds either the control signals or 0 into ID/EX. The forwarding unit below the ALU multiplexors is unchanged from slide 14.
:::

A load followed at once by an instruction that reads the loaded register costs one stall cycle. The hazard detection unit holds that instruction in ID and sends a bubble ahead of it, and the forwarding unit then brings the loaded word from MEM/WB.

## Stalling, Clock by Clock {slides:L21-25} {#l21a-stalling-trace}

Slides 25 to 34 show what the stall does to a program, first on the multiple clock cycle diagram and then in the datapath, cycle by cycle. Watch where the bubble is, and which instructions wait.

### The Bubble on the Pipeline Diagram {#l21a-bubble-diagram}

Slide 25 redraws the program of slide 20 with the stall, the one that forwarding alone could not fix. `and` reads its registers in CC3 and again in CC4. `or` is fetched in CC3 and again in CC4. The bubble, drawn as a cloud, passes through EX, MEM and WB in CC4, CC5 and CC6. Every arrow from `lw` now ends in the same cycle or a later one: to the ALU of `and` in CC5, and to the register read of `or` in CC5.

Count the cost. Without the stall, 5 instructions take $5 + 4 = 9$ cycles. The stall adds one: $9 + 1 = 10$ cycles, and slide 25's diagram ends in CC10. The slide's caption says it this way: after the 1-cycle bubble, all pipeline register dependences go forward, so the forwarding unit can handle them and no hazard is left.

{slides:L21-26}

Slide 26 draws the stall in a simple way. It adds a row, "and becomes nop": the copy of `and` that was in ID in CC3 turns into the bubble, shown as clouds over EX, MEM and WB in CC4 to CC6. The real `and` is drawn one row lower, as if it were fetched again in CC3, and `or` and `add` move one cycle later. The box "Stall inserted here" points at the bubble.

{slides:L21-27}

Slide 27, "Or, more accurately", corrects the picture: `and` is not fetched a second time. `and` stays in ID for CC3 and CC4, which the slide labels "stalled in ID". `or` stays in IF for CC3 and CC4: "stalled in IF". This is what the hardware does. `IF/IDWrite` = 0 keeps `and` in IF/ID, and `PCWrite` = 0 keeps the address of `or` in the PC, so IF reads the same `or` again. The same two instructions simply wait in place for one cycle. {{fig:l21a-stall-bubble-views}} puts the two views one above the other.

:::diagram l21a-stall-bubble-views
Slides 26 and 27: the same one-cycle stall drawn as an extra nop row (a) and as instructions that wait in ID and IF (b).
:::

:::explain
The grey boxes are the bubble, in CC4 to CC6 in both panels. In panel (a), follow the `and` row: its IM box is in CC3, as if `and` were fetched a second time. In panel (b), find the two red outlined boxes in CC4: the Reg box of `and`, which repeats its ID stage, and the IM box of `or`, which repeats its IF stage. Both panels end with `add` writing in CC9.
:::

### The Stalling Example, CC2 to CC7 {slides:L21-28} {#l21a-stalling-example}

Slides 28 to 34 follow both units through the datapath of slide 24, one clock cycle per slide. The program has one change from slide 20: its third instruction is now `or $4, $4, $2`. So `add $9, $4, $2` now depends on two writers of `$4` at once.

**Given.** The program of slide 28 (written "Slt" on the slide):

```text
lw  $2, 20($1)
and $4, $2, $5
or  $4, $4, $2
add $9, $4, $2
slt $1, $6, $7
```

| Instruction | Rs | Rt | Destination | Fetched in |
| :- | :-: | :-: | :-: | :-: |
| `lw $2, 20($1)` | 1 | 2 | 2 (its Rt) | CC1 |
| `and $4, $2, $5` | 2 | 5 | 4 | CC2 |
| `or $4, $4, $2` | 4 | 2 | 4 | CC3, and again in CC4 |
| `add $9, $4, $2` | 4 | 2 | 9 | CC5 |
| `slt $1, $6, $7` | 6 | 7 | 1 | CC6 |

The slides colour the new values: green for the `$2` of `lw`, blue for the `$4` of `and`, red for the `$4` of `or`. They call the instruction fetched after `add` `after<1>`. In this program that instruction is `slt $1, $6, $7`, the fifth line of the listing. The slides call the next one `after<2>`; it lies outside the listing. The instructions before `lw` are `before<1>` to `before<3>`, and these notes take it that none of them is a load or writes a register used here.

**Find.** In each of CC2 to CC7: whether the hazard detection unit stalls, and the values of ForwardA and ForwardB.

**Method.** Each cycle has two tests. First the stall test (H1, H2) on the instructions in EX and ID; then the forwarding rules on the instruction in EX.

In CC2 ([Slide 29](#slide:L21-29)), `lw` is in ID and `before<1>` is in EX. `before<1>` is not a load, so H1 fails and nothing stalls. In CC3 ([Slide 30](#slide:L21-30)), `lw` is in EX and `and` is in ID. H1 holds because `ID/EX.MemRead` = 1, and H2 holds because `ID/EX.RegisterRt` = 2 = `IF/ID.RegisterRs`. So the unit stalls: `PCWrite` = 0, `IF/IDWrite` = 0, and zeros go into the control fields of ID/EX. The slide shows 00 entering the WB field of ID/EX, while the 11 of `lw` (`RegWrite` 1, `MemtoReg` 1) sits in it. The table runs all six cycles.

{slides:L21-29..34}

| Cycle | IF | ID | EX | MEM | WB | Stall | ForwardA, ForwardB | Why |
| :- | :- | :- | :- | :- | :- | :-: | :-: | :- |
| CC2 ([Slide 29](#slide:L21-29)) | `and` | `lw` | `before<1>` | `before<2>` | `before<3>` | no | 00, 00 | No load in EX. |
| CC3 ([Slide 30](#slide:L21-30)) | `or` | `and` | `lw` | `before<1>` | `before<2>` | yes | 00, 00 | Stall: H1 and H2 hold, 2 = 2. Forwarding for `lw`: nothing ahead writes `$1`. |
| CC4 ([Slide 31](#slide:L21-31)) | `or` again | `and` again | bubble | `lw` | `before<1>` | no | 10, 00 | No stall: the bubble's `MemRead` is 0. The bubble kept the numbers of `and` (Rs 2, Rt 5), and `lw` in EX/MEM writes 2, so ForwardA = 10. It does no harm, because the bubble writes nothing. |
| CC5 ([Slide 32](#slide:L21-32)) | `add` | `or` | `and` | bubble | `lw` | no | 01, 00 | A: the EX rule fails, since the bubble's `RegWrite` is 0. The MEM rule fires: `lw` writes 2 = Rs 2, and M3 passes, since the bubble's destination is 5 (the Rt of `and`) and 5 ≠ 2. B: nothing writes `$5`. `lw` writes `$2` in this cycle. |
| CC6 ([Slide 33](#slide:L21-33)) | `slt` | `add` | `or` | `and` | bubble | no | 10, 00 | A: EX rule, `and` writes 4 = Rs 4. B: `or` read `$2` in ID in CC5, when `lw` wrote it. |
| CC7 ([Slide 34](#slide:L21-34)) | `after<2>` | `slt` | `add` | `or` | `and` | no | 10, 00 | A: EX rule, `or` writes 4 = Rs 4. The MEM rule matches `and` too, 4 = 4, but M3 fails: a double data hazard, and the `$4` of `or` wins. B: `add` read `$2` in CC6. |

Collected: one stall, in CC3. The forwards are from MEM/WB in CC5 and from EX/MEM in CC6 and CC7. `slt` is fetched in CC6, so it writes in CC$(6 + 4) = $ CC10, and the program takes 10 cycles, as on slide 25.

In CC5 the bubble sits in EX/MEM with destination 5, so slide 13's test and the complete test of the correction agree here. They would disagree only if the instruction held back read the loaded register as its Rt.

**Check.** The slides mark the stall in their own way. Slide 30 shows 00 entering the control fields of ID/EX in CC3, and the word "bubble" names the stage the bubble is in on slides 31, 32 and 33: EX, then MEM, then WB. A stall placed in any other cycle would put the bubble in other stages. The cycle count gives a second check by another route: 5 instructions with no stall take $5 + 4 = 9$ cycles, and one stall makes $9 + 1 = 10$.

{{fig:l21a-stalling-trace}} shows the same six cycles as a grid of stages against clock cycles.

:::diagram l21a-stalling-trace
Slides 28 to 34: which instruction is in each stage in CC2 to CC7, with the stall, the bubble and the forwards into EX.
:::

:::explain
Each column is one clock cycle and each row one stage. Start in CC3: the short red arrow marked stall is the test between the load in EX and `and` in ID. The red outlined `and` and `or` are the two instructions the stall holds, and in CC4 they are still there. Follow the grey bubble down one row per cycle, from EX in CC4 to WB in CC6. Then follow the green arrows into the blue EX row in CC5, CC6 and CC7, and find the red dashed arrow in CC7 that M3 blocks.
:::

:::widget pipeline-diagram preset=l21-28 cc=3
Step from CC3 to CC5 and watch the bubble move ahead while `and` waits, then name the select that delivers `$2` to `and`.
:::

:::pitfall Three mistakes about stalls
- **Saying that the stalled `and` is fetched again.** Slide 26 draws it that way, so it tempts. But `IF/IDWrite` = 0 keeps `and` in IF/ID, where it is decoded again; only `or`, behind it in IF, repeats its fetch, as slide 27 shows. Asked how often `and` is fetched, the answer is once, in CC2.
- **Stalling after every load.** Only the instruction right after the load needs the stall. On slide 20, `or $8, $2, $6` reads the loaded register two places after the load and gets it by forwarding, with no stall.
- **Letting the bubble forward.** The bubble's destination field holds a real register number, so a match is easy to find. But its `RegWrite` is 0, so E1 and M1 fail for it: in CC5 the EX rule does not fire for the bubble.
:::

{slides:L21-22}

:::question Two loads in a row {#l21a-q-two-load-stalls}
The pipeline has the forwarding unit and the hazard detection unit of slide 24. It runs:

```text
lw  $2, 0($1)
lw  $3, 4($2)
add $4, $3, $2
or  $5, $4, $3
```

- **(a)** In which clock cycles does the hazard detection unit stall? Give `PCWrite` and `IF/IDWrite` in each of CC3 to CC6.
- **(b)** How many clock cycles does the program take?
:::

:::solution
**Given.**

| Instruction | Rs | Rt | Destination | Load? |
| :- | :-: | :-: | :-: | :-: |
| `lw $2, 0($1)` | 1 | 2 | 2 | yes |
| `lw $3, 4($2)` | 2 | 3 | 3 | yes |
| `add $4, $3, $2` | 3 | 2 | 4 | no |
| `or $5, $4, $3` | 4 | 3 | 5 | no |

**Find.** (a) The stall cycles, and `PCWrite` and `IF/IDWrite` in CC3 to CC6. (b) The total clock cycles.

**Method.** In each cycle, apply the stall test: stall if the instruction in EX is a load (H1) and its Rt equals the Rs or Rt of the instruction in ID (H2). A stall sets `PCWrite` and `IF/IDWrite` to 0 and puts a bubble into EX in the next cycle; otherwise both are 1.

In CC2, `lw $2` is in ID and nothing of this program is in EX, so there is no stall. In CC3, `lw $2` is in EX and `lw $3` is in ID: H1 holds, and H2 holds because Rt 2 = Rs 2, so the unit stalls. The table runs on until the last instruction has left ID.

| Cycle | IF | ID | EX | Stall | `PCWrite`, `IF/IDWrite` | Why |
| :- | :- | :- | :- | :-: | :-: | :- |
| CC2 | `lw $3` | `lw $2` | (earlier code) | no | 1, 1 | No load of this program in EX. |
| CC3 | `add` | `lw $3` | `lw $2` | yes | 0, 0 | H1: a load. H2: its Rt 2 = Rs 2 of `lw $3`. |
| CC4 | `add` again | `lw $3` again | bubble | no | 1, 1 | The bubble's `MemRead` is 0. |
| CC5 | `or` | `add` | `lw $3` | yes | 0, 0 | H1: a load. H2: its Rt 3 = Rs 3 of `add`. |
| CC6 | `or` again | `add` again | bubble | no | 1, 1 | The bubble's `MemRead` is 0. |
| CC7 | (next code) | `or` | `add` | no | 1, 1 | `add` is not a load. |

**(a) Stalls.** The unit stalls in **CC3** and **CC5**. `PCWrite` and `IF/IDWrite` are 0 in CC3 and CC5, and 1 in CC4 and CC6.

**(b) Clock cycles.**

1. **When `or` finishes.** `or` is in ID in CC7, so it is in EX in CC8, MEM in CC9 and WB in CC10.
2. **Total.** The program ends in CC10, so it takes **10** clock cycles.

**Check.** By the count rule: 4 instructions with no stall take $4 + 4 = 8$ cycles, and two stalls add 2: $8 + 2 = 10$ cycles.

**Answer.** (a) The unit stalls in **CC3** and **CC5**; `PCWrite` and `IF/IDWrite` are 0, 1, 0, 1 in CC3, CC4, CC5 and CC6. (b) **10 clock cycles**. Each load is followed at once by a reader of its result, so each one costs a stall.
:::

{slides:L21-12}

:::question What the bubble carries {#l21a-q-bubble-regwrite}
The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on slide 31, a bubble keeps the register numbers of the instruction it stands in for, and its zeroed `RegDst` picks Rt as its destination. Before the code runs, `$4` = 12, and the load reads the word 10.

```text
lw  $2, 0($1)
and $4, $2, $4
```

- **(a)** In the clock cycle when `and` is in EX, what do EX/MEM and MEM/WB hold? Give each one's `RegWrite` and destination number.
- **(b)** Give ForwardA, ForwardB and the result of `and`.
- **(c)** What would ForwardB be if the EX rule had no `EX/MEM.RegWrite` test, and what would go wrong?
:::

:::solution
**Given.** `lw $2, 0($1)`: Rt 2, destination 2, word loaded 10. `and $4, $2, $4`: Rs 2, Rt 4, destination 4. `$4` = 12 before. The stall test fires in CC3, because `lw` is in EX and its Rt 2 equals the Rs 2 of `and`.

**Find.** (a) The contents of EX/MEM and MEM/WB. (b) The selects and the result. (c) ForwardB without line E1, and its effect.

**Method.** After the one-cycle stall, `and` is in EX in CC5. Apply the EX rule and then the MEM rule to each source.

**(a) What is ahead in CC5.**

1. **EX/MEM.** It holds the bubble, made in CC3 from the decoded `and`. Its `RegWrite` is **0**, and its destination is the Rt of `and`, which is **4**.
2. **MEM/WB.** It holds `lw`, with `RegWrite` **1**, destination **2** and the word 10.

**(b) Selects and result.**

1. **ForwardA.** Rs = 2. EX rule: E1 fails, because the bubble's `RegWrite` is 0. MEM rule: M1 holds, and M2, M3 and M4 hold since 2 ≠ 0, 4 ≠ 2 and 2 = 2. So ForwardA = **01**, and the first input is 10.
2. **ForwardB.** Rt = 4. EX rule: E1 fails. MEM rule: M4 fails, because 2 ≠ 4. So ForwardB = **00**, and the second input is the `$4` that `and` read in ID, 12.
3. **Binary.** $10 = 8 + 2$, which is $1010_2$, and $12 = 8 + 4$, which is $1100_2$.
4. **AND.** Only the bit worth 8 is 1 in both, so the result is $1000_2 = \mathbf{8}$.

**(c) Without E1.**

1. **ForwardB.** E2 and E3 hold, since 4 ≠ 0 and 4 = 4, so ForwardB would be **10**.
2. **Effect.** The ALU would take EX/MEM's ALU value, which the bubble computed from leftover inputs. That value is not `$4`, so `and` would compute a wrong result.

**Check.** By program order: `and` must combine the loaded 10 with the old `$4`, 12. In decimal, $10 = 8 + 2$ and $12 = 8 + 4$ share only the 8, so the AND is 8, as found.

**Answer.** (a) EX/MEM holds the **bubble**, with `RegWrite` 0 and destination 4. MEM/WB holds **`lw`**, with `RegWrite` 1 and destination 2. (b) ForwardA = **01**, ForwardB = **00**, and `and` gives **8**. (c) ForwardB would be **10**, and `and` would use a meaningless value from the bubble in place of `$4`.
:::

{slides:L21-13}

:::question Slide 13's test after a stall {#l21a-q-printed-mem-rule}
The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on slide 31, a bubble keeps the register numbers of the instruction it stands in for, and its zeroed `RegDst` picks Rt as its destination. Before the code runs, `$2` = 9 and `$6` = 5, and the load reads the word 40.

```text
lw $2, 0($1)
or $3, $6, $2
```

- **(a)** In the cycle when `or` is in EX, give ForwardA and ForwardB by the rules exactly as slides 12 and 13 print them, and the value `or` computes.
- **(b)** Give the same with the complete MEM test of the correction to slide 13.
- **(c)** Which result is right, and why?
:::

:::solution
**Given.** `lw $2, 0($1)`: destination 2, word loaded 40. `or $3, $6, $2`: Rs 6, Rt 2, destination 3. `$6` = 5 and `$2` = 9 before the load. The stall test fires in CC3, because `lw` is in EX and its Rt 2 equals the Rt 2 of `or`.

**Find.** (a) The selects and value by the printed rules. (b) The same by the complete test. (c) The right one.

**Method.** After the stall, `or` is in EX in CC5. EX/MEM holds the bubble: `RegWrite` 0, destination 2 (the Rt of `or`). MEM/WB holds `lw`: `RegWrite` 1, destination 2, the word 40. `or` read its registers in ID in CC4, before `lw` writes `$2` in CC5, so ID/EX holds the old `$2`, 9.

**(a) Rules as printed.**

1. **ForwardA.** Rs = 6. Neither EX/MEM nor MEM/WB has destination 6, so ForwardA = **00**, and the first input is 5.
2. **ForwardB, EX rule.** E1 fails, because the bubble's `RegWrite` is 0.
3. **ForwardB, MEM rule.** M1 holds and M2 holds (2 ≠ 0). M3 asks whether `EX/MEM.RegisterRd` 2 ≠ `ID/EX.RegisterRt` 2, which is false. So ForwardB = **00**, and the second input is the old 9.
4. **Binary.** $5 = 0101_2$ and $9 = 8 + 1$, which is $1001_2$.
5. **OR.** $0101_2$ OR $1001_2 = 1101_2 = 8 + 4 + 1 = \mathbf{13}$.

**(b) Complete test.**

1. **ForwardA.** Unchanged: **00**, input 5.
2. **ForwardB.** The bracket after `not` needs `EX/MEM.RegWrite`, which is 0, so the bracket is false and the `not` is true. M1, M2 and M4 (2 = 2) hold, so ForwardB = **01**, and the second input is 40.
3. **Binary.** $40 = 32 + 8$, which is $101000_2$, and $5 = 000101_2$.
4. **OR.** $000101_2$ OR $101000_2 = 101101_2 = 32 + 8 + 4 + 1 = \mathbf{45}$.

**(c) Which is right.** The complete test is right: `or` must use the loaded word, so 45 is the program's value.

**Why.**

1. In program order `lw` writes `$2` before `or` reads it, so `or` must see 40.
2. The only copy of 40 in CC5 is in MEM/WB; the register file gets it only in this cycle, after `or` read it.
3. The bubble in EX/MEM writes no register, so it holds no newer `$2`. Slide 13's M3 still blocks the MEM forward, because the bubble's destination number happens to be 2.

**Common wrong answer.** "Both rules give the same answer, because the slides' examples agree." They agree on the slides only because the held-back `and $4, $2, $5` reads the loaded register as Rs, so the bubble's destination is 5. Here the loaded register is the Rt of `or`.

**Check.**

- (a): 9 and 5 share only the bit worth 1, so the OR is their sum less 1: $9 + 5 = 14$, and $14 - 1 = 13$.
- (b): 40 and 5 share no bit, so the OR equals the sum, $40 + 5 = 45$.

**Answer.** (a) ForwardA = **00**, ForwardB = **00**, `or` gives **13**. (b) ForwardA = **00**, ForwardB = **01**, `or` gives **45**. (c) **(b)** is right; the printed rule lets a bubble block the only copy of the new `$2`.
:::

{slides:L21-23}

:::question A stall that forgets the PC {#l21a-q-pcwrite-stuck}
Run the program of slide 28 (`lw $2, 20($1)`, `and $4, $2, $5`, `or $4, $4, $2`, `add $9, $4, $2`, `slt $1, $6, $7`) on a faulty hazard detection unit. In the stall cycle it sets `IF/IDWrite` to 0 and zeroes the control fields of ID/EX, but it leaves `PCWrite` at 1. Which instruction is lost, and which `$4` does `add $9, $4, $2` use? Take the loaded word to be 6 and `$5` = 3.
:::

:::solution
**Answer.** `or $4, $4, $2` is lost: it is never decoded. `add` then uses the `$4` that `and` computes, 2, so `$9` becomes 8 in place of 12.

**Why.**

1. In CC3 the stall test fires. IF holds `or`, ID holds `and`, and EX holds `lw`.
2. `IF/IDWrite` = 0 keeps `and` in IF/ID for CC4. So the `or` fetched in CC3 is not written into IF/ID.
3. `PCWrite` = 1 lets the PC move on to the address of `add` at the end of CC3. So in CC4 the IF stage fetches `add`, not `or` again.
4. At the end of CC4, `IF/IDWrite` is 1 again, and IF/ID takes `add`. `or` was never written into IF/ID, so it never reaches ID: it is lost.
5. Now `add` comes right after `and`. With the loaded word 6 ($0110_2$) and `$5` = 3 ($0011_2$), `and` gives $0010_2 = 2$. `add` gets that 2 by forwarding and `$2` = 6, so it computes $2 + 6 = 8$.
6. In the correct program, `or` gives `$4` = 2 OR 6 = $0110_2 = 6$, and `add` computes $6 + 6 = 12$.

**Common wrong answer.** "Nothing goes wrong, because `IF/IDWrite` = 0 already holds the instruction in ID." It does hold `and`. But the instruction behind it, in IF, needs the PC to stay too; that is what `PCWrite` = 0 is for.
:::

{slides:L21-22}

:::question A stall on a field that is not a source {#l21a-q-false-stall}
The hazard detection unit of slide 22 sees this program. In `addi`, Rs is the source and Rt is the destination.

```text
lw   $2, 0($1)
addi $2, $3, 5
```

Does the unit stall? Is a stall needed? How many clock cycles does the program take, and how many would it take with no stall?
:::

:::solution
**Answer.** Yes, the unit stalls, but the stall is not needed. The program takes 7 clock cycles in place of 6, and the final `$2` is still right.

**Why.**

1. In CC3, `lw` is in EX with `ID/EX.MemRead` = 1 and `ID/EX.RegisterRt` = 2. `addi` is in ID with `IF/ID.RegisterRs` = 3 and `IF/ID.RegisterRt` = 2.
2. H2 compares 2 with 3, which do not match, and 2 with 2, which do. One match is enough, so the unit stalls.
3. But the 2 in the Rt field of `addi` is where it writes, not what it reads. `addi` reads only `$3`, so it does not need the loaded word.
4. Clock cycles: with no stall, $2 + 4 = 6$; with the stall, $6 + 1 = 7$.
5. The result stays right. `lw` writes `$2` in CC5, and `addi` writes it later, in CC7 with the stall or CC6 without. Either way `$2` ends as `$3` + 5; with `$3` = 1 that is 6.

**Common wrong answer.** "The unit knows that `addi` does not read Rt." Slide 22's test compares `IF/ID.RegisterRt` for every instruction in ID, with no check of what kind of instruction it is. So it may stall when no stall is needed, which costs a cycle but never gives a wrong value.
:::

{slides:L21-13}

:::question A load and an ALU write to the same register {#l21a-q-double-hazard-load}
The pipeline has the forwarding unit and the hazard detection unit of slide 24. Before the code runs, `$5` = 7 and `$6` = 8, and the load reads the word 100.

```text
lw  $4, 0($1)
add $4, $5, $6
sub $7, $4, $5
```

- **(a)** Does the hazard detection unit stall in any cycle?
- **(b)** Give ForwardA and ForwardB when `sub` is in EX, and the value of `$7`.
- **(c)** Which value would `sub` compute if line M3 were missing and the MEM rule's 01 won?
:::

:::solution
**Given.**

| Instruction | Rs | Rt | Destination | Fetched in |
| :- | :-: | :-: | :-: | :-: |
| `lw $4, 0($1)` | 1 | 4 | 4 | CC1 |
| `add $4, $5, $6` | 5 | 6 | 4 | CC2 |
| `sub $7, $4, $5` | 4 | 5 | 7 | CC3 |

`$5` = 7, `$6` = 8, loaded word 100.

**Find.** (a) Any stall. (b) The selects of `sub` and `$7`. (c) `$7` without M3.

**Method.** Stall test (H1, H2) on the instructions in EX and ID; then the EX rule before the MEM rule for each source of the instruction in EX.

**(a) Stall test.**

1. **CC3.** `lw` is in EX: a load, with Rt 4. `add` is in ID, with Rs 5 and Rt 6. Neither 5 nor 6 equals 4, so there is **no stall**.
2. **CC4.** `add` is in EX. It is not a load, so H1 fails: **no stall**.

**(b) sub in EX, CC5.**

1. **What is ahead.** `add` computed $7 + 8 = \mathbf{15}$ in CC4 and is now in EX/MEM (destination 4, `RegWrite` 1). `lw` is in MEM/WB (destination 4, `RegWrite` 1, word 100).
2. **ForwardA.** Rs = 4. EX rule: E1, E2 and E3 (4 = 4) hold, so ForwardA = **10** and the first input is 15. The MEM rule's M3 asks whether 4 ≠ 4, which is false, so it does not fire.
3. **ForwardB.** Rt = 5. Neither destination is 5, so ForwardB = **00** and the second input is 7.
4. **Result.** $15 - 7 = \mathbf{8}$.

**(c) Without M3.** Both rules would fire for Rs. If 01 won, the first input would be 100, and `sub` would compute $100 - 7 = \mathbf{93}$.

**Check.** In program order, the last write to `$4` before `sub` is the `add`, which gives 15. So `sub` must compute $15 - 7 = 8$, the value in (b).

**Answer.** (a) **No stall**: the instruction right after the load does not read `$4`. (b) ForwardA = **10**, ForwardB = **00**, and `$7` = **8**. (c) **93**, the wrong value, taken from the older write by the load.
:::

{slides:L21-4}

:::question Every dependence in a chain {#l21a-q-find-hazards}
A program runs on the five stage pipeline, whose register file is written in the first half of a cycle and read in the second half.

```text
lw  $8, 0($4)
add $9, $8, $5
sub $10, $4, $9
or  $11, $8, $10
and $12, $11, $9
```

- **(a)** List every dependence with its distance.
- **(b)** Which dependences are data hazards when there is no forwarding?
- **(c)** Count the clock cycles when nops remove the hazards with no forwarding, and when the forwarding unit and the hazard detection unit of slide 24 handle them.
:::

:::solution
**Given.** The five instructions in places 1 to 5. `$4` and `$5` are read but written by none of them.

**Find.** (a) Each dependence and its distance. (b) The data hazards without forwarding. (c) The clock cycles both ways.

**Method.** A dependence is a read of a register that an earlier instruction in the list writes; its distance is the reader's place minus the writer's place. Without forwarding, a distance of 1 or 2 is a data hazard. With forwarding, only a load followed at once by a reader of its result costs a stall. A program of $n$ instructions with $s$ stall cycles takes $n + 4 + s$ cycles.

**(a) Dependences.**

| Register | Writer (place) | Reader (place) | Distance |
| :- | :- | :- | :-: |
| `$8` | `lw` (1) | `add` (2) | $2 - 1 = 1$ |
| `$9` | `add` (2) | `sub` (3) | $3 - 2 = 1$ |
| `$8` | `lw` (1) | `or` (4) | $4 - 1 = 3$ |
| `$10` | `sub` (3) | `or` (4) | $4 - 3 = 1$ |
| `$11` | `or` (4) | `and` (5) | $5 - 4 = 1$ |
| `$9` | `add` (2) | `and` (5) | $5 - 2 = 3$ |

`lw` and `sub` both read `$4`, but nobody writes it, so it gives no dependence.

**(b) Hazards without forwarding.** The four dependences at distance 1: `$8` from `lw` to `add`, `$9` from `add` to `sub`, `$10` from `sub` to `or`, and `$11` from `or` to `and`. The two at distance 3 are safe.

**(c) Clock cycles.**

1. **`add` with nops.** It must be in place $1 + 3 = 4$ or later; it is in place 2, so $4 - 2 = 2$ nops go before it, and it moves to place 4.
2. **Where `sub` must go.** It must be in place $4 + 3 = 7$ or later.
3. **`sub` with nops.** The 2 nops moved it to place $3 + 2 = 5$, so $7 - 5 = 2$ nops go before it, and it moves to place 7.
4. **Where `or` must go.** For `$10` it must be in place $7 + 3 = 10$ or later; for `$8`, place 4 or later is enough.
5. **`or` with nops.** The 4 nops so far moved it to place $4 + 4 = 8$, so $10 - 8 = 2$ nops go before it, and it moves to place 10.
6. **Where `and` must go.** For `$11` it must be in place $10 + 3 = 13$ or later; for `$9`, place 7 or later is enough.
7. **`and` with nops.** The 6 nops so far moved it to place $5 + 6 = 11$, so $13 - 11 = 2$ nops go before it, and it moves to place 13.
8. **Without forwarding.** $2 + 2 + 2 + 2 = 8$ nops, so 13 instructions, and $13 + 4 = \mathbf{17}$ cycles.
9. **With forwarding.** Only `lw` followed at once by `add`, which reads `$8`, is a load-use data hazard, so $s = 1$. The other three hazards follow ALU instructions and are forwarded from EX/MEM. So $5 + 4 + 1 = \mathbf{10}$ cycles.

**Check.** Each of the four distance 1 hazards needs $3 - 1 = 2$ places of padding, and padding only makes the distance 3 dependences longer. So the nops are $4 \times 2 = 8$, as counted in steps 1 to 7.

**Answer.** (a) Six dependences: four at distance **1** and two at distance **3**. (b) The **four** at distance 1. (c) **17** clock cycles with nops and no forwarding, **10** with the forwarding unit and the hazard detection unit.
:::

## Quick Revision: Data Hazards, Forwarding and Stalls {slides:none} {#l21a-rev-data-hazards}

:::recap When a dependence is a hazard {#l21a-rev-hazard}
- In this pipeline a reader at distance 1 or 2 from its writer meets a data hazard; a reader at distance ==3== or more is safe, because the register file is written in the ==first== half of a cycle and read in the second. [Finding the dependences](#l21a-dependences)
- The compiler can move ==independent instructions== into the gap, or insert nops; a MIPS nop is ==`sll $0, $0, 0`==, the 32-bit word of all zeros. [Software solution](#l21a-software-solution)
:::

:::recap The forwarding unit {#l21a-rev-forwarding}
| Select value | Source | Where |
| :- | :- | :- |
| 00 | ==ID/EX== (the register file) | [Multiplexors](#l21a-forwarding-muxes) |
| 10 | ==EX/MEM== (the prior ALU result) | [Multiplexors](#l21a-forwarding-muxes) |
| 01 | ==MEM/WB== (data memory or an earlier ALU result) | [Multiplexors](#l21a-forwarding-muxes) |

- Both rules forward only if the instruction ahead has ==`RegWrite`== = 1 and a destination other than ==`$0`==. [Forwarding rules](#l21a-forwarding-rules)
- In a double data hazard the value from ==EX/MEM== wins, because it is the newer one. [Forwarding rules](#l21a-forwarding-rules)
- Slide 13's M3 must be read as ==not (EX rule fires)==; it then also checks `EX/MEM.RegWrite`. [Forwarding rules](#l21a-forwarding-rules)
:::

:::recap The load-use stall {#l21a-rev-stall}
- Stall when ==`ID/EX.MemRead`== is 1 and `ID/EX.RegisterRt` equals `IF/ID.RegisterRs` or `IF/ID.RegisterRt`. [Stall condition](#l21a-stall-condition)
- To stall: `PCWrite` = ==0==, `IF/IDWrite` = ==0==, and the EX, M and WB control fields of ID/EX set to ==0== (the bubble). [How the hardware stalls](#l21a-stall-mechanics)
- A load followed at once by a reader of its result costs ==1== stall cycle; the value then comes from ==MEM/WB==. [Stalling example](#l21a-stalling-example)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| data hazard | data hazards | #l21a-data-hazards | A dependence that the pipeline would get wrong: the reader would read the register before the writer has written it. |
| dependence | dependences; data dependence | #l21a-data-hazards | A link between two instructions: the later one reads a register that the earlier one writes. |
| distance | | #l21a-dependences | How many places after the writer the reader comes in the program; in this pipeline a distance of 1 or 2 is a data hazard. |
| CC5 | CC1; CC2; CC3; CC4; CC6; CC7; CC8; CC9; CC10 | #l21a-dependences | Clock cycle 5 of a pipeline diagram, counted from the cycle the first instruction is fetched. |
| nop | nops; no operation | #l21a-software-solution | An instruction that changes nothing; in MIPS the 32-bit word of all zeros, which is `sll $0, $0, 0`. |
| forwarding | forward; forwards; bypassing | #l21a-forwarding-idea | Sending a new value from a pipeline register straight to the ALU, without waiting for it to be written into the register file. |
| ForwardA | | #l21a-forwarding-muxes | The select of the multiplexor in front of the first ALU input (Rs): 00 register file, 10 EX/MEM, 01 MEM/WB. |
| ForwardB | | #l21a-forwarding-muxes | The select of the multiplexor in front of the second ALU input (Rt): 00 register file, 10 EX/MEM, 01 MEM/WB. |
| forwarding unit | | #l21a-forwarding-muxes | The block in EX that compares register numbers in ID/EX, EX/MEM and MEM/WB and sets ForwardA and ForwardB. |
| hazard conditions | hazard condition | #l21a-hazard-conditions | The four register number tests 1a, 1b, 2a and 2b between the sources of the instruction in EX and the destinations of the two instructions ahead. |
| EX hazard | | #l21a-forwarding-rules | A hazard with the instruction one ahead; the value is forwarded from EX/MEM with select 10. |
| MEM hazard | | #l21a-forwarding-rules | A hazard with the instruction two ahead; the value is forwarded from MEM/WB with select 01, unless EX/MEM already supplies a newer one. |
| double data hazard | | #l21a-forwarding-rules | Both instructions ahead write the reader's register; the newer value, from EX/MEM, must win. |
| load-use data hazard | load-use hazard | #l21a-load-use | An instruction reads a register right after a load that writes it; forwarding cannot fix it, so one stall is needed. |
| hazard detection unit | | #l21a-load-use | The block in ID that stalls the pipeline when a load in EX writes a source register of the instruction in ID. |
| stall | stalls; stalled; pipeline stall | #l21a-stall-mechanics | Holding instructions in place for a clock cycle; for a load-use hazard, the instruction in ID and the one in IF wait one cycle. |
| bubble | bubbles | #l21a-stall-mechanics | An instruction slot with every control signal 0, sent down the pipeline during a stall; it writes nothing, like a nop. |
| PCWrite | | #l21a-stall-mechanics | Write enable of the PC; set to 0 during a stall so that the instruction in IF is fetched again. |
| IF/IDWrite | | #l21a-stall-mechanics | Write enable of IF/ID; set to 0 during a stall so that the instruction in ID is decoded again. |
| go backward in time | | | hide |
| may not always be possible | | | hide |
:::
