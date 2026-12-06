# Multicycle Control {slides:L16-1} {#l16-multicycle-control}

In a single-cycle processor (see [Single-Cycle Control Unit](#l13-single-cycle-control-unit)), control signals stay fixed for an entire instruction. Pure combinational logic decodes the 6-bit opcode directly. In a multicycle processor (see [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation)), one instruction spans three to five clock cycles. The same datapath blocks serve different roles across those cycles. For example, shared memory fetches an instruction during Cycle 1 and later accesses data during Cycle 4. Therefore, multicycle control must be **sequential**: it tracks the active step and updates control outputs on every clock edge.

## 1. Finite State Machine Control {slides:L16-2} {#l16-fsm-control}

### Specifying Multicycle Control as a Moore FSM {slides:L16-3} {#l16-moore-fsm}

Designing a multicycle control unit splits into two clear phases. First, we specify the cycle-by-cycle sequence of control signals for every instruction class. Second, we implement that specification in hardware using a Programmable Logic Array (PLA) or a Read Only Memory (ROM). Two specification styles are standard: drawing a **finite state machine** (FSM) graphically, or writing a symbolic table called **microprogramming**. Both methods describe the same behavior and compile into the same hardware.

{slides:L16-4}

A **finite state machine** consists of states, a **next-state function**, and an **output function**. A clocked **current state register** stores the active state across clock edges. The next-state function uses two inputs: the current state and the six opcode bits `Op[5:0]` from the Instruction Register (IR). In a **Moore machine**, the output function depends only on the current state, never directly on external inputs. Our Microprocessor without Interlocked Pipeline Stages (MIPS) controller is a Moore machine because each state fixes one cycle's datapath signals. See {{fig:l16-moore-fsm-model}} for this block structure.

:::diagram l16-moore-fsm-model
Caption: Finite state machine structure from Slide 4: the next-state logic uses Current state and Inputs, while a Moore machine's Output function depends only on Current state.
:::

:::explain
Start at the green **Current state register** on the left and follow its two green outgoing wires. One feeds the amber **Next-state function** alongside the violet external inputs. The other feeds the blue **Output function** alone. Notice that the violet input wire never reaches the blue output block, which defines a Moore machine. Finally, follow the amber top feedback loop returning **Next state** to the state register.
:::

We use two shorthand rules inside every FSM diagram below:
- **1-bit control signals:** Unlisted write enables (`MemRead`, `MemWrite`, `IRWrite`, `PCWrite`, `PCWriteCond`, `RegWrite`) are **deasserted** (`0`). Unlisted 1-bit multiplexor selectors (`ALUSrcA`, `IorD`, `RegDst`, `MemtoReg`) are don't-cares (`X`) when their downstream register is not written.
- **2-bit selectors:** Unlisted 2-bit signals (`ALUSrcB`, `ALUOp`, `PCSource`) are **don't-cares** (`X`) during that cycle.

### Fetch, Decode, and Memory-Reference States {slides:L16-5} {#l16-fsm-fetch-mem}

Every MIPS instruction begins with the same two clock cycles before the controller branches on the opcode:
1. **State 0 (Instruction Fetch, IF):** Reads the instruction at Program Counter (PC) from memory and increments `PC` using the Arithmetic Logic Unit (ALU). It asserts `MemRead`, `IorD = 0`, `IRWrite`, `ALUSrcA = 0`, `ALUSrcB = 01`, `ALUOp = 00`, `PCSource = 00`, and `PCWrite`. State 0 always moves unconditionally to State 1.
2. **State 1 (Instruction Decode, ID):** Reads `rs` into `A` and `rt` into `B` automatically, so no register-read control is needed. Meanwhile, the ALU speculatively computes `PC + (sign_extend(IR[15:0]) << 2)` into `ALUOut` using `ALUSrcA = 0`, `ALUSrcB = 11`, and `ALUOp = 00`. If the instruction is not `beq`, the value in `ALUOut` is overwritten harmlessly next cycle. At the end of State 1, the FSM dispatches on `Op[5:0]` to State 2, 6, 8, or 9.

{slides:L16-6}

When `Op` is `lw` or `sw`, the FSM enters the four-state memory-reference subgraph:
- **State 2 (Memory Address Computation):** Computes `A + sign_extend(IR[15:0])` into `ALUOut` by asserting `ALUSrcA = 1`, `ALUSrcB = 10`, and `ALUOp = 00`. From State 2, `lw` moves to State 3 while `sw` moves to State 5.
- **State 3 (Memory Access, Load):** Reads data memory at `ALUOut` into the Memory Data Register (MDR) by asserting `MemRead` and `IorD = 1`. Transitions unconditionally to State 4.
- **State 4 (Writeback, Load):** Writes `MDR` into register `rt` by asserting `RegWrite`, `MemtoReg = 1`, and `RegDst = 0`. Returns unconditionally to State 0.
- **State 5 (Memory Access, Store):** Writes register `B` into data memory at `ALUOut` by asserting `MemWrite` and `IorD = 1`. Returns directly to State 0.

See {{fig:l16-fsm-fetch-mem}} for both the shared fetch-decode pair and the memory-reference subgraph.

:::diagram l16-fsm-fetch-mem
Caption: Shared fetch and decode states (0 and 1) and the four-state memory-reference FSM fragment (States 2, 3, 4, and 5) from Slides 5 and 6.
:::

:::explain
Start at the blue `0: IF` circle on the left and follow the arrow to `1: ID`. Watch four colored dispatch arrows fan out by opcode. Next, look right of the grey dashed line and trace green `2: Addr`. It splits into the green `lw` path through States 3 and 4 and the amber `sw` path at State 5. Notice that `lw` needs two cycles after State 2 whereas `sw` finishes in one, and both return to State 0.
:::

### R-Type, Branch, and Jump States {slides:L16-7} {#l16-fsm-r-branch-jump}

The remaining three instruction classes branch from State 1 and finish in one or two cycles.
- **R-type (`add`, `sub`, `and`, `or`, `slt`):** Takes two cycles after decode. **State 6 (Execution)** asserts `ALUSrcA = 1`, `ALUSrcB = 00`, and `ALUOp = 10`. Local ALU control decodes `IR[5:0]` (`funct`) and latches the result into `ALUOut`. **State 7 (R-type Completion)** writes `ALUOut` into `rd` by asserting `RegDst = 1`, `RegWrite`, and `MemtoReg = 0`, then returns to State 0.

{slides:L16-8}

- **Conditional branch (`beq`):** Takes only one cycle after decode because State 1 already computed the branch target in `ALUOut`. **State 8 (Branch Completion)** subtracts `A - B` using `ALUSrcA = 1`, `ALUSrcB = 00`, and `ALUOp = 01`. It also asserts `PCWriteCond` and `PCSource = 01`. Only when `Zero = 1` does `PC` latch `ALUOut`. State 8 always returns to State 0.

{slides:L16-9}

- **Unconditional jump (`j`):** Takes one cycle after decode. **State 9 (Jump Completion)** asserts `PCWrite` and `PCSource = 10`, loading `PC` with `PC[31:28] || IR[25:0] || 00`. It then returns unconditionally to State 0.

See {{fig:l16-fsm-rtype-branch-jump}} for all three fragments side by side.

:::diagram l16-fsm-rtype-branch-jump
Caption: FSM fragments for R-type (States 6 and 7), branch completion (State 8), and jump completion (State 9) from Slides 7, 8, and 9.
:::

:::explain
Compare the three panels from left to right after leaving State 1. Follow the amber R-type path through two cycles (States 6 and 7). Next, inspect violet `8: BEQ` and blue `9: JMP`, each finishing in one cycle. Notice that State 8 asserts `PCWriteCond` so `PC` writes only when `Zero = 1`, while State 9 asserts unconditional `PCWrite`.
:::

### Complete 10-State FSM and Control II Datapath {slides:L16-10} {#l16-complete-fsm-and-datapath}

Combining the shared fetch-decode pair with all four class fragments builds the complete 10-state FSM. Each instruction class uses only the clock cycles it actually requires:

| Instruction class | State sequence | Total cycles | Final state writes |
| :- | :- | :-: | :- |
| Load (`lw`) | `0 -> 1 -> 2 -> 3 -> 4` | 5 | Register `rt` from `MDR` |
| Store (`sw`) | `0 -> 1 -> 2 -> 5` | 4 | Data memory from `B` |
| R-type (`add`, `sub`, `and`, `or`, `slt`) | `0 -> 1 -> 6 -> 7` | 4 | Register `rd` from `ALUOut` |
| Branch (`beq`) | `0 -> 1 -> 8` | 3 | `PC` from `ALUOut` if `Zero = 1` |
| Jump (`j`) | `0 -> 1 -> 9` | 3 | `PC` from jump target address |

All ten states and transitions appear together in {{fig:l16-complete-fsm}}.

:::diagram l16-complete-fsm
Caption: Complete 10-state multicycle control FSM from Slide 10, showing all five execution rows (IF, ID, EX, MEM, WB) and every state transition condition.
:::

:::explain
Read the diagram top to bottom beside the red stage labels (`IF / ID`, `EX`, `MEM`, `WB`) on the left. Start at blue State 0, move to State 1, and follow one colored branch down to its completion state. The completion states are green 4 and 5, amber 7, violet 8, and blue 9. Trace the grey return bus along the bottom and right edge to confirm that every path loops back to State 0.
:::

{slides:L16-14}

To wire this controller to the multicycle hardware, {{fig:l16-datapath-control-ii}} shows the **Control II** datapath. Around `PC`, it adds a 3-way `PCSource` multiplexor (`00` for `PC + 4`, `01` for `ALUOut`, `10` for jump address). It also adds an `AND` gate combining `PCWriteCond` with `Zero`, feeding an `OR` gate with `PCWrite`. Hence `PC` updates on the clock edge whenever $\text{PC\_load} = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})$.

:::diagram l16-datapath-control-ii
Caption: Multicycle MIPS datapath with Control II (Slide 14), showing the shared Memory, IR, MDR, A, B, ALUOut, the PCWrite/PCWriteCond gates, and the 3-way PCSource multiplexor.
:::

:::explain
Start at the amber **Main Control FSM** oval near the top and follow its wires outward. Trace violet `Op[31:26]` rising from green `IR` into the controller. Look left to see the amber `AND` and `OR` gates combining `PCWriteCond`, blue `Zero`, and `PCWrite` to drive green `PC`. On the right, trace the three inputs entering the violet `PC Src MUX` and follow its output across the top back to `PC`.
:::

:::question {#l16-q-fsm-trace}
**Q1 (FSM State Trace).** Trace the four-instruction sequence below through the 10-state multicycle FSM, assuming `j Next` jumps directly to `lw $s3, 4($t0)`:
```mips
add $s0, $s1, $s2
sw  $s0, 0($t0)
j   Next
Next: lw $s3, 4($t0)
```
- (a) How many clock cycles does the entire sequence take?
- (b) Which instruction and FSM state are active in Cycle 11 and in Cycle 15?
:::

:::solution
**Given.** Four sequential MIPS instructions (`add`, `sw`, `j`, `lw`) running on the 10-state multicycle FSM.

**Find.** Total clock cycles and the active instruction and FSM state in Cycles 11 and 15.

**Method.** Assign each instruction its FSM state path (`add`: 4, `sw`: 4, `j`: 3, `lw`: 5), sum the cycle counts, and index Cycles 11 and 15.

1. Map R-type `add $s0, $s1, $s2`: States `0 -> 1 -> 6 -> 7`, taking 4 cycles across Cycles 1 to 4.
2. Map store `sw $s0, 0($t0)`: States `0 -> 1 -> 2 -> 5`, taking 4 cycles across Cycles 5 to 8.
3. Map jump `j Next`: States `0 -> 1 -> 9`, taking 3 cycles across Cycles 9 to 11.
4. Map load `lw $s3, 4($t0)`: States `0 -> 1 -> 2 -> 3 -> 4`, taking 5 cycles across Cycles 12 to 16.
5. Sum the cycle counts: $4 + 4 + 3 + 5 = \mathbf{16\text{ cycles}}$.
6. Index Cycle 11 inside `j Next`: Cycle 9 is State 0, Cycle 10 is State 1, and Cycle 11 is **State 9** (Jump Completion).
7. Index Cycle 15 inside `lw $s3, 4($t0)`: Cycles 12, 13, 14 run States 0, 1, 2. Cycle 15 runs **State 3** (Memory Read).

**Check.** Each instruction begins right after the prior one finishes: $1 + 4 = 5$, $5 + 4 = 9$, $9 + 3 = 12$, and $12 + 5 = 17$, so the final cycle is $17 - 1 = 16$.

**Answer.** Total time is **16 cycles**; Cycle 11 runs `j Next` in **State 9**, and Cycle 15 runs `lw $s3, 4($t0)` in **State 3**.
:::

:::question {#l16-q-moore-signals}
**Q2 (Moore Signals and Speculative Decode).** List the control signals asserted in States 1, 5, and 8. Then explain why State 1 safely computes the branch target into `ALUOut` before knowing whether the instruction is `beq`.
:::

:::solution
**Answer.** State 1 asserts `ALUSrcA = 0`, `ALUSrcB = 11`, `ALUOp = 00`; State 5 asserts `MemWrite`, `IorD = 1`; State 8 asserts `ALUSrcA = 1`, `ALUSrcB = 00`, `ALUOp = 01`, `PCWriteCond`, `PCSource = 01`. Computing the branch target in State 1 is safe because `ALUOut` is an internal non-architectural register.

**Why.**
1. During State 1, the ALU and `ALUOut` would otherwise sit idle while the register file reads `rs` and `rt`.
2. All architectural write enables (`PCWrite`, `PCWriteCond`, `IRWrite`, `MemWrite`, `RegWrite`) stay deasserted (`0`) in State 1.
3. Therefore, writing the speculative target `PC + (sign_extend(offset) << 2)` into `ALUOut` cannot alter any programmer-visible register or memory location.
4. If the instruction is `beq`, `ALUOut` is ready for State 8, saving an entire cycle; otherwise, Cycle 3 simply overwrites or ignores `ALUOut`.

**Common wrong answer.** Claiming State 1 must wait for `Op[5:0]` to avoid corrupting `PC` or a register. That confuses `ALUOut` (an internal temporary register) with programmer-visible state.
:::

## 2. Tracing Execution and Multicycle CPI {slides:L16-11} {#l16-trace-and-cpi}

### Cycle-by-Cycle Execution Trace {slides:L16-11} {#l16-cycle-trace}

Consider the five-instruction MIPS fragment from Slide 11. Assume `$t2` and `$t3` hold unequal values so the `beq` branch is not taken:
```mips
lw  $t2, 0($t3)       # Cycles  1 to  5: States 0, 1, 2, 3, 4 (5 cycles)
lw  $t3, 4($t3)       # Cycles  6 to 10: States 0, 1, 2, 3, 4 (5 cycles)
beq $t2, $t3, Label   # Cycles 11 to 13: States 0, 1, 8       (3 cycles)
add $t5, $t2, $t3     # Cycles 14 to 17: States 0, 1, 6, 7    (4 cycles)
sw  $t5, 8($t3)       # Cycles 18 to 21: States 0, 1, 2, 5    (4 cycles)
```
Summing the cycle counts gives $5 + 5 + 3 + 4 + 4 = 21$ clock cycles. Two targeted questions verify this cycle-by-cycle trace:
- **What happens in Cycle 8?** Cycles 1 to 5 belong to the first `lw`. The second `lw` runs State 0 in Cycle 6, State 1 in Cycle 7, and **State 2** in Cycle 8, computing effective address `$t3 + 4`.
- **When are `$t2` and `$t3` actually added?** The `add` instruction runs State 0 in Cycle 14 and State 1 in Cycle 15. It executes the addition in **State 6 during Cycle 16**, then writes `$t5` in Cycle 17.

See {{fig:l16-cycle-timeline}} for the full 21-cycle timeline.

:::diagram l16-cycle-timeline
Caption: 21-cycle multicycle execution timeline for Slide 11's five-instruction sequence (lw, lw, beq, add, sw), marking Cycle 8 (second lw address calculation) and Cycle 16 (add execution).
:::

:::explain
Read the numbered cycle boxes from `1` to `21` across the middle row, grouped by the five colored brackets above. Locate the two red-bordered cells pointed out by red arrows below. Green `S2` at Cycle 8 computes the second `lw` address, and amber `S6` at Cycle 16 adds `$t2` and `$t3`. Notice that every new instruction starts in `S0` immediately after the prior instruction finishes.
:::

Step through this exact 21-cycle sequence in the interactive widget below to inspect each active state and control line.

:::widget multicycle-stepper preset=l16-11
:::

### Computing Multicycle CPI from an Instruction Mix {slides:L16-12} {#l16-multicycle-cpi}

Because instruction classes take 3, 4, or 5 cycles, overall cycles per instruction (CPI) is a weighted average (see [Introduction and CPU Performance Measure](#l1-introduction-and-cpu-performance-measure)):

$$\text{CPI} = \sum_{i} f_i \cdot \text{CPI}_i$$

Here $f_i$ is the dynamic fraction of instructions in class $i$, and $\text{CPI}_i$ is that class's FSM cycle count. For the `gcc` benchmark mix on Slide 12 (22% loads, 11% stores, 49% R-type, 16% branches, and 2% jumps):

| Instruction class | Mix share $f_i$ | Cycles $\text{CPI}_i$ | Contribution $f_i \cdot \text{CPI}_i$ |
| :- | :-: | :-: | :-: |
| Load (`lw`) | $0.22$ | $5$ | $1.10$ |
| Store (`sw`) | $0.11$ | $4$ | $0.44$ |
| R-type | $0.49$ | $4$ | $1.96$ |
| Branch (`beq`) | $0.16$ | $3$ | $0.48$ |
| Jump (`j`) | $0.02$ | $3$ | $0.06$ |
| **Total** | **$1.00$** | | **$4.04$** |

{slides:L16-13}

Summing the column yields $\text{CPI} = 1.10 + 0.44 + 1.96 + 0.48 + 0.06 = \mathbf{4.04}$. That beats a fixed 5-cycle-per-instruction design by nearly a full cycle per instruction. Compare execution time carefully against a single-cycle CPU ($\text{CPI} = 1$): the multicycle CPU is faster **only when** the single-cycle clock period exceeds $4.04$ times the multicycle clock period.

> **Slide note (L16-12):** The slide title prints *"Example: Example: CPI in a multicycle CPU"* with a duplicated *"Example:"*. All mix percentages and the final $\text{CPI} = 4.04$ are correct.

Use the weighted CPI widget below to vary the instruction mix and watch how the multicycle CPI responds.

:::widget weighted-cpi preset=l16-12
:::

:::question {#l16-q-cpi-vs-single}
**Q3 (Multicycle CPI vs Single-Cycle Speedup).** A benchmark has the dynamic instruction mix below:
- 25% loads at 5 cycles, 15% stores at 4 cycles, and 40% R-type at 4 cycles.
- 15% branches at 3 cycles and 5% jumps at 3 cycles.
- (a) Compute the multicycle CPI.
- (b) Compare average execution time per instruction if the multicycle clock period is $2\text{ ns}$ and the single-cycle clock period is $10\text{ ns}$ ($\text{CPI} = 1$). Find the speedup of the multicycle CPU over the single-cycle CPU.
:::

:::solution
**Given.** Dynamic mix: $25\%$ loads at 5 cycles, $15\%$ stores at 4 cycles, $40\%$ R-type at 4 cycles, $15\%$ branches at 3 cycles, and $5\%$ jumps at 3 cycles. Clock periods: $T_{\text{multi}} = 2\text{ ns}$ and $T_{\text{single}} = 10\text{ ns}$.

**Find.** Multicycle CPI, average time per instruction for both CPUs, and speedup.

**Method.** Evaluate $\text{CPI} = \sum_i f_i \cdot \text{CPI}_i$, multiply by each clock period, and divide $T_{\text{single}} / T_{\text{multi,avg}}$.

1. Confirm that the mix shares sum to $1$: $0.25 + 0.15 + 0.40 + 0.15 + 0.05 = 1.00$.
2. Compute the five weighted contributions:
   - Loads: $0.25 \times 5 = 1.25$.
   - Stores: $0.15 \times 4 = 0.60$.
   - R-type: $0.40 \times 4 = 1.60$.
   - Branches: $0.15 \times 3 = 0.45$.
   - Jumps: $0.05 \times 3 = 0.15$.
3. Add all five contributions: $1.25 + 0.60 + 1.60 + 0.45 + 0.15 = \mathbf{4.05}$.
4. Compute average time per instruction for the multicycle CPU: $4.05 \times 2\text{ ns} = \mathbf{8.10\text{ ns}}$.
5. Compute average time per instruction for the single-cycle CPU: $1 \times 10\text{ ns} = \mathbf{10.0\text{ ns}}$.
6. Divide to obtain speedup: $10.0\text{ ns} / 8.10\text{ ns} \approx \mathbf{1.23\times}$.

**Check.** The clock-period ratio is $10 / 2 = 5.0$, which exceeds $\text{CPI} = 4.05$, and $5.0 / 4.05 \approx 1.235$ matches our speedup.

**Answer.** Multicycle $\text{CPI} = \mathbf{4.05}$, average instruction time is $\mathbf{8.10\text{ ns}}$ versus $\mathbf{10.0\text{ ns}}$, giving a **1.23x speedup**.
:::

## 3. Implementing the FSM: Equations, ROM, and PLA {slides:L16-15} {#l16-fsm-implementation}

### Control Block Interface and Logic Equations {slides:L16-15} {#l16-logic-equations}

Before synthesizing gates or lookup tables, we count the exact wires entering and leaving the control unit in {{fig:l16-control-block-io}}. With 10 states (`0` to `9`), the state register needs $\lceil \log_2 10 \rceil = 4$ flip-flops (`S3..S0`). Adding the 6-bit opcode `Op5..Op0` gives $6 + 4 = \mathbf{10\text{ inputs}}$. The combinational block drives **20 outputs**: 16 datapath control bits (counting each 2-bit selector as two bits) plus 4 next-state bits `NS3..NS0`.

:::diagram l16-control-block-io
Caption: High-level FSM control block from Slide 15: 6 opcode bits and 4 state register bits feed combinational control logic, producing 16 control outputs and 4 next-state bits.
:::

:::explain
Start at the two bottom boxes. Violet **IR Opcode field** supplies 6 bits and green **State register** supplies 4 bits into blue **Combinational Control Logic**. Read the center label confirming 10 inputs and 20 outputs. On the right, follow the amber bus for the 16 datapath control bits and the green feedback loop carrying `NS3..NS0` back to the state register.
:::

{slides:L16-16}

Expressing each active state from {{fig:l16-complete-fsm}} as a Boolean sum yields all 16 control equations and all 10 next-state indicators (`NextState0..NextState9`). Notice the Moore structure directly: none of the 16 datapath signals depend on `Op`, whereas six next-state terms do.

| Output signal | Logic equation | Output signal | Logic equation |
| :- | :- | :- | :- |
| `PCWrite` | $\text{State0} + \text{State9}$ | `ALUSrcB0` | $\text{State0} + \text{State1}$ |
| `PCWriteCond` | $\text{State8}$ | `ALUSrcA` | $\text{State2} + \text{State6} + \text{State8}$ |
| `IorD` | $\text{State3} + \text{State5}$ | `RegWrite` | $\text{State4} + \text{State7}$ |
| `MemRead` | $\text{State0} + \text{State3}$ | `RegDst` | $\text{State7}$ |
| `MemWrite` | $\text{State5}$ | `NextState0` | $\text{State4} + \text{State5} + \text{State7} + \text{State8} + \text{State9}$ |
| `IRWrite` | $\text{State0}$ | `NextState1` | $\text{State0}$ |
| `MemtoReg` | $\text{State4}$ | `NextState2` | $\text{State1} \cdot (\text{Op}=\text{lw} + \text{Op}=\text{sw})$ |
| `PCSource1` | $\text{State9}$ | `NextState3` | $\text{State2} \cdot (\text{Op}=\text{lw})$ |
| `PCSource0` | $\text{State8}$ | `NextState4` | $\text{State3}$ |
| `ALUOp1` | $\text{State6}$ | `NextState5` | $\text{State2} \cdot (\text{Op}=\text{sw})$ |
| `ALUOp0` | $\text{State8}$ | `NextState6` | $\text{State1} \cdot (\text{Op}=\text{R-type})$ |
| `ALUSrcB1` | $\text{State1} + \text{State2}$ | `NextState7` | $\text{State6}$ |
| | | `NextState8` | $\text{State1} \cdot (\text{Op}=\text{beq})$ |
| | | `NextState9` | $\text{State1} \cdot (\text{Op}=\text{jmp})$ |

### Next-State Truth Tables and Boolean Expressions {slides:L16-17} {#l16-next-state-tables}

The state register stores the upcoming state as a 4-bit binary number `NS3 NS2 NS1 NS0`, not ten one-hot wires. We encode States `0` through `9` in binary and OR every `NextState` indicator whose column bit is `1`:

| Next state | `NS3` | `NS2` | `NS1` | `NS0` | Active condition |
| :- | :-: | :-: | :-: | :-: | :- |
| `0` (`0000`) | `0` | `0` | `0` | `0` | From States 4, 5, 7, 8, 9 |
| `1` (`0001`) | `0` | `0` | `0` | `1` | From State 0 |
| `2` (`0010`) | `0` | `0` | `1` | `0` | From State 1 when `lw` or `sw` |
| `3` (`0011`) | `0` | `0` | `1` | `1` | From State 2 when `lw` |
| `4` (`0100`) | `0` | `1` | `0` | `0` | From State 3 |
| `5` (`0101`) | `0` | `1` | `0` | `1` | From State 2 when `sw` |
| `6` (`0110`) | `0` | `1` | `1` | `0` | From State 1 when R-type |
| `7` (`0111`) | `0` | `1` | `1` | `1` | From State 6 |
| `8` (`1000`) | `1` | `0` | `0` | `0` | From State 1 when `beq` |
| `9` (`1001`) | `1` | `0` | `0` | `1` | From State 1 when `jmp` |

{slides:L16-18}

Reading the `1` entries down each column gives the four next-state equations:
- $\text{NS3} = \text{NextState8} + \text{NextState9}$
- $\text{NS2} = \text{NextState4} + \text{NextState5} + \text{NextState6} + \text{NextState7}$
- $\text{NS1} = \text{NextState2} + \text{NextState3} + \text{NextState6} + \text{NextState7}$
- $\text{NS0} = \text{NextState1} + \text{NextState3} + \text{NextState5} + \text{NextState7} + \text{NextState9}$

{slides:L16-19}

Substituting binary state codes and MIPS opcodes (`lw = 100011`, `sw = 101011`, `jmp = 000010`; see [MIPS Instruction Set](#l4-mips-instruction-set)) yields literal gate expressions. For example, `NS0` expands into five **product terms** (AND conjunctions of true and inverted inputs):

$$\begin{aligned}
\text{NS0} &= (\overline{S3}\,\overline{S2}\,\overline{S1}\,\overline{S0}) \\
&\quad + (\overline{S3}\,\overline{S2}\,S1\,\overline{S0}) \cdot (Op5\,\overline{Op4}\,\overline{Op3}\,\overline{Op2}\,Op1\,Op0) \\
&\quad + (\overline{S3}\,\overline{S2}\,S1\,\overline{S0}) \cdot (Op5\,\overline{Op4}\,Op3\,\overline{Op2}\,Op1\,Op0) \\
&\quad + (\overline{S3}\,S2\,S1\,\overline{S0}) \\
&\quad + (\overline{S3}\,\overline{S2}\,\overline{S1}\,S0) \cdot (\overline{Op5}\,\overline{Op4}\,\overline{Op3}\,\overline{Op2}\,Op1\,\overline{Op0})
\end{aligned}$$

### ROM versus PLA Realization and Area Sizing {slides:L16-20} {#l16-rom-vs-pla}

Two regular array structures can implement these 20 Boolean outputs:
- **Read Only Memory (ROM):** A fixed lookup table addressed by all $n$ input bits. It stores $2^n \times m$ bits for $m$ outputs, even if most input rows are unused or identical.
- **Programmable Logic Array (PLA):** A two-level sum-of-products array. An upper **AND plane** computes only the distinct product terms actually needed, and a lower **OR plane** sums selected terms for each output. Multiple outputs share identical product terms, eliminating unused rows.

{slides:L16-21}

Across all 20 outputs of our 10-state MIPS FSM, only **17 distinct product terms** appear. In {{fig:l16-pla-structure}}, the 10 inputs feed the AND plane to create 17 vertical product lines. The OR plane then taps those 17 lines to drive every control bit and next-state bit.

:::diagram l16-pla-structure
Caption: PLA implementation of the multicycle FSM (Slide 21): 10 inputs feed the upper AND plane generating 17 shared product terms, which feed the lower OR plane for 20 outputs.
:::

:::explain
Start at the violet input lines on the upper left entering the blue **AND plane**. Follow the two highlighted green vertical product lines down into the amber **OR plane**, where green dots mark programmed connections. Read the top green output on the right to see how ORing those two lines produces `IorD = State3 + State5`. The lower amber and blue rows generate the other 15 control bits and `NS3..NS0`.
:::

{slides:L16-22}

Comparing hardware sizes across three realizations highlights the dramatic cost difference:
1. **Unsplit ROM:** Feeds all 10 inputs into one table for all 20 outputs. Size $= 2^{10} \times 20 = 1{,}024 \times 20 = \mathbf{20{,}480\text{ bits}}$. Because only 10 of 16 state codes and 6 of 64 opcodes are valid, over $90\%$ of the table is wasted.

{slides:L16-23}

2. **Split ROM (Moore rule):** Because the 16 datapath outputs depend only on the 4 state bits, we split the lookup into two smaller ROMs:
   - Control-output ROM: $2^4 \times 16 = 16 \times 16 = 256\text{ bits}$.
   - Next-state ROM: $2^{10} \times 4 = 1{,}024 \times 4 = 4{,}096\text{ bits}$.
   - Combined split ROM size $= 256 + 4{,}096 = \mathbf{4{,}352\text{ bits}}$, nearly $5\times$ smaller than the unsplit ROM.
3. **Shared PLA:** Uses 17 shared product terms across 10 inputs and 20 outputs. Counting programmable crosspoints gives $(10 \times 17) + (20 \times 17) = 170 + 340 = \mathbf{510\text{ PLA cells}}$. That is roughly $8.5\times$ smaller than the split ROM and $40\times$ smaller than the unsplit ROM.

> **Slide erratum (L16-23):** Slide 23 prints *"4.3 K bits of ROM"* for $256 + 4{,}096 = 4{,}352$ bits. In binary units ($1\text{ K} = 1{,}024$), the exact value is $4.25\text{ K}$ bits; in decimal units ($1\text{ K} = 1{,}000$), $4.352\text{ K}$ bits was rounded down to `4.3 K`.

Compare all three realizations side by side in {{fig:l16-rom-vs-pla-split}}.

:::diagram l16-rom-vs-pla-split
Caption: Comparing an unsplit ROM (20,480 bits), a split two-ROM design (4,352 bits), and a PLA (510 cells) for the 10-state multicycle FSM (Slides 22 and 23).
:::

:::explain
Compare the three cards from left to right. Start at the red **1. Unsplit ROM** card at 20,480 bits. Next, inspect the amber **2. Split ROM** card showing how separating the 256-bit Moore output ROM from the 4,096-bit next-state ROM cuts storage to 4,352 bits. Finish at the green **3. Shared PLA** card, where sharing 17 product terms shrinks the controller to 510 cells.
:::

:::question {#l16-q-next-state-eq}
**Q4 (Deriving Next-State and Output Equations).** Using the 10-state multicycle FSM, derive symbolic Boolean equations in terms of `State0..State9` and `Op` for:
- (a) the Moore control output `ALUSrcA`, and
- (b) the next-state register bit `NS2`.
:::

:::solution
**Given.** The 10-state multicycle FSM (`States 0..9`) with binary state encoding `NS3 NS2 NS1 NS0`.

**Find.** Symbolic sum-of-products equations for `ALUSrcA` and `NS2`.

**Method.** Collect every state asserting `ALUSrcA = 1`, then collect every next state whose bit `NS2` equals `1` and substitute its entry transition.

1. List all states where `ALUSrcA = 1` (selecting register `A` instead of `PC`): State 2, State 6, and State 8.
2. OR those three states: $\text{ALUSrcA} = \mathbf{\text{State2} + \text{State6} + \text{State8}}$.
3. Identify all states in `0..9` whose 4-bit binary code has bit `NS2 = 1`: States `4` (`0100`), `5` (`0101`), `6` (`0110`), and `7` (`0111`).
4. Write each entry transition from the FSM:
   - $\text{NextState4} = \text{State3}$,
   - $\text{NextState5} = \text{State2} \cdot (\text{Op}=\text{sw})$,
   - $\text{NextState6} = \text{State1} \cdot (\text{Op}=\text{R-type})$,
   - $\text{NextState7} = \text{State6}$.
5. OR those four transitions to obtain `NS2`: $\text{NS2} = \mathbf{\text{State3} + \text{State2} \cdot (\text{Op}=\text{sw}) + \text{State1} \cdot (\text{Op}=\text{R-type}) + \text{State6}}$.

**Check.** `ALUSrcA` depends only on state terms (confirming the Moore rule), while `NS2` fires on every transition entering States 4, 5, 6, or 7.

**Answer.** $\text{ALUSrcA} = \mathbf{\text{State2} + \text{State6} + \text{State8}}$ and $\text{NS2} = \mathbf{\text{State3} + \text{State2} \cdot (\text{Op}=\text{sw}) + \text{State1} \cdot (\text{Op}=\text{R-type}) + \text{State6}}$.
:::

:::question {#l16-q-rom-pla-sizing}
**Q5 (ROM vs PLA Sizing for an Extended FSM).** Suppose we extend the FSM to 12 states by adding 2 exception states, 1 extra input (`Overflow`), and 3 extra control outputs (`EPCWrite`, `CauseWrite`, `IntCause`). The controller now has 11 inputs, 19 control outputs, 4 next-state bits, and 20 unique product terms. Calculate:
- (a) the unsplit ROM size in bits,
- (b) the split two-ROM size in bits under the Moore rule, and
- (c) the PLA size in cells.
:::

:::solution
**Given.** $n = 11$ inputs (6 opcode, 1 `Overflow`, 4 state bits), $s = 4$ state bits, $c = 19$ control outputs, $4$ next-state bits, and $p = 20$ product terms.

**Find.** Unsplit ROM bits, split ROM bits, and PLA cell count.

**Method.** Apply $2^n \times (c + s)$ for unsplit ROM, $2^s \times c + 2^n \times s$ for split ROM, and $(n + c + s) \times p$ for PLA.

1. Sum the total outputs: $19 + 4 = 23\text{ outputs}$.
2. Compute the unsplit ROM size: $2^{11} \times 23 = 2{,}048 \times 23 = \mathbf{47{,}104\text{ bits}}$.
3. Compute the control-output ROM size using only the 4 state bits: $2^4 \times 19 = 16 \times 19 = 304\text{ bits}$.
4. Compute the next-state ROM size using all 11 inputs: $2^{11} \times 4 = 2{,}048 \times 4 = 8{,}192\text{ bits}$.
5. Sum both ROMs for the split design: $304 + 8{,}192 = \mathbf{8{,}496\text{ bits}}$.
6. Compute the PLA cells across the AND and OR planes: $(11 \times 20) + (23 \times 20) = 220 + 460 = \mathbf{680\text{ cells}}$.

**Check.** Splitting the ROM shrinks storage by $47{,}104 / 8{,}496 \approx 5.5\times$, and the PLA shrinks it by another $8{,}496 / 680 \approx 12.5\times$.

**Answer.** Unsplit ROM = **47,104 bits**, split ROM = **8,496 bits**, and PLA = **680 cells**.
:::

## 4. Microprogrammed Control {slides:L16-24} {#l16-microprogramming}

### Microinstructions and the 10-Line Microprogram {slides:L16-24} {#l16-microprogram-table}

A 10-state MIPS FSM fits easily on one page, whereas a complex instruction set (CISC) processor can have hundreds of instructions and thousands of states. Drawing and debugging a graphical state diagram at that scale becomes unmanageable. **Microprogramming** solves this by expressing control as a symbolic **microprogram** stored in control memory. Each line is one **microinstruction** describing one clock cycle of datapath activity plus its sequencing action.

{slides:L16-25}

Each MIPS microinstruction contains eight symbolic fields:
- **`Label`:** Optional symbolic name targeted by dispatch tables, just like an assembly label.
- **`ALU control`:** ALU operation (`Add`, `Subt`, or `Func code`).
- **`SRC1`:** First ALU input (`PC` or `A`).
- **`SRC2`:** Second ALU input (`B`, `4`, `Extend`, or `Extshft`).
- **`Register control`:** Register file action (`Read`, `Write ALU`, or `Write MDR`).
- **`Memory`:** Shared memory action (`Read PC`, `Read ALU`, or `Write ALU`).
- **`PCWrite control`:** How `PC` updates (`ALU`, `ALUOut-cond`, or `Jump address`).
- **`Sequencing`:** How the next microinstruction address is chosen:
  - `Seq`: advance sequentially to `State + 1`.
  - `Fetch`: return to State 0 (`Fetch`) for the next MIPS instruction.
  - `Dispatch i`: look up the target label in **Dispatch ROM** $i$ using `Op[5:0]`.

{slides:L16-26}

The 10-state MIPS FSM translates one-to-one into the 10-line microprogram table below:

| State | `Label` | `ALU control` | `SRC1` | `SRC2` | `Register control` | `Memory` | `PCWrite control` | `Sequencing` |
| :-: | :- | :- | :- | :- | :- | :- | :- | :- |
| 0 | `Fetch` | `Add` | `PC` | `4` | | `Read PC` | `ALU` | `Seq` |
| 1 | | `Add` | `PC` | `Extshft` | `Read` | | | `Dispatch 1` |
| 2 | `Mem1` | `Add` | `A` | `Extend` | | | | `Dispatch 2` |
| 3 | `LW2` | | | | | `Read ALU` | | `Seq` |
| 4 | | | | | `Write MDR` | | | `Fetch` |
| 5 | `SW2` | | | | | `Write ALU` | | `Fetch` |
| 6 | `Rformat1` | `Func code` | `A` | `B` | | | | `Seq` |
| 7 | | | | | `Write ALU` | | | `Fetch` |
| 8 | `BEQ1` | `Subt` | `A` | `B` | | | `ALUOut-cond` | `Fetch` |
| 9 | `JUMP1` | | | | | | `Jump address` | `Fetch` |

Two small **dispatch tables** (lookup ROMs indexed by `Op[5:0]`) supply every non-sequential branch:

| Dispatch ROM 1 (from State 1) | Target label (State) | Dispatch ROM 2 (from `Mem1`, State 2) | Target label (State) |
| :- | :- | :- | :- |
| `000000` (R-format) | `Rformat1` (State 6) | `100011` (`lw`) | `LW2` (State 3) |
| `000010` (`jmp`) | `JUMP1` (State 9) | `101011` (`sw`) | `SW2` (State 5) |
| `000100` (`beq`) | `BEQ1` (State 8) | | |
| `100011` (`lw`) | `Mem1` (State 2) | | |
| `101011` (`sw`) | `Mem1` (State 2) | | |

### Microsequencer Hardware and Address Select Logic {slides:L16-27} {#l16-address-select-logic}

To execute this table directly, we replace ad-hoc next-state gates with a structured **microsequencer**. The 4-bit state register acts as a **microprogram counter** indexing the **Microcode Storage**. Each microinstruction outputs the 16 datapath control bits plus a 2-bit **`AddrCtl`** field encoded from `Sequencing`.

{slides:L16-28}

Inside the **Address Select Logic**, `AddrCtl` drives a 4-to-1 multiplexor (MUX) choosing the next microprogram address from four sources:

| `Sequencing` field | `AddrCtl` (MUX select) | Next microprogram address |
| :- | :-: | :- |
| `Fetch` | `0` (`00`) | Constant `0` (start of `Fetch`) |
| `Dispatch 1` | `1` (`01`) | Output of Dispatch ROM 1 (`Op[5:0]`) |
| `Dispatch 2` | `2` (`10`) | Output of Dispatch ROM 2 (`Op[5:0]`) |
| `Seq` | `3` (`11`) | `Microprogram Counter + 1` (from `+1` Adder) |

See {{fig:l16-microsequencer}} for the complete microsequencer datapath.

:::diagram l16-microsequencer
Caption: Microprogrammed control hardware and Address Select Logic (Slides 27 and 28): AddrCtl selects 0 (Fetch), Dispatch ROM 1, Dispatch ROM 2, or State + 1 (Seq).
:::

:::explain
Start at the green **Microprogram Counter (State)** in the middle and follow its arrow up into blue **Microcode Storage**. From there, trace the amber **Datapath control** bus right. Follow the blue `AddrCtl` wire down into the violet **4-to-1 MUX** inside the dashed **Address Select Logic** box. Look below the MUX at its four inputs. Green `0` feeds input 0, blue **Dispatch ROM 1** and **Dispatch ROM 2** feed 1 and 2, and amber **Adder** feeds 3.
:::

### Hardwired versus Microprogrammed Trade-offs {slides:L16-29} {#l16-microcode-tradeoffs}

Microprogramming and graphical FSMs are both **specification methods**, not opposing hardware technologies. Once compiled into a truth table, either specification can become a ROM, a PLA, or standard-cell gates. Their practical trade-offs depend on instruction set complexity and silicon integration:
- **Where microprogramming wins:** For a CISC Instruction Set Architecture (ISA) with hundreds of instructions, a microprogram is far easier to debug than a huge FSM. Storing microcode in patchable ROM also lets designers fix control bugs without rewiring discrete logic.
- **Where hardwired PLA or logic wins:** Modern Reduced Instruction Set Computer (RISC) processors like MIPS have small, uniform instruction sets. Placing hardwired PLA or synthesized logic directly on the processor die is faster and smaller than accessing a separate ROM.

:::question {#l16-q-microprogram-trace}
**Q6 (Microprogram and Address Select Trace).** Trace `sw` (`Op = 101011`) and an R-format instruction (`Op = 000000`) through the 10-line microprogram table. For each cycle, give the state number, label if any, `Sequencing` value, and `AddrCtl` input (`0`, `1`, `2`, or `3`).
:::

:::solution
**Given.** The 10-line MIPS microprogram table, Dispatch ROMs 1 and 2, and `AddrCtl` codes (`Fetch = 0`, `Dispatch 1 = 1`, `Dispatch 2 = 2`, `Seq = 3`).

**Find.** Cycle-by-cycle state, label, `Sequencing`, and `AddrCtl` trace for `sw` and R-format.

**Method.** Start at State 0 (`Fetch`) and follow each row's `Sequencing` field until returning to State 0.

1. Trace `sw` (`Op = 101011`, 4 cycles):
   - Cycle 1: State 0, label `Fetch`, `Sequencing = Seq`, `AddrCtl = 3` (`0 + 1 = 1`).
   - Cycle 2: State 1, unlabeled decode, `Sequencing = Dispatch 1`, `AddrCtl = 1`; Dispatch ROM 1 maps `101011 -> Mem1` (State 2).
   - Cycle 3: State 2, label `Mem1`, `Sequencing = Dispatch 2`, `AddrCtl = 2`; Dispatch ROM 2 maps `101011 -> SW2` (State 5).
   - Cycle 4: State 5, label `SW2`, `Sequencing = Fetch`, `AddrCtl = 0` (returns to State 0).
2. Trace R-format (`Op = 000000`, 4 cycles):
   - Cycle 1: State 0, label `Fetch`, `Sequencing = Seq`, `AddrCtl = 3` (`0 + 1 = 1`).
   - Cycle 2: State 1, unlabeled decode, `Sequencing = Dispatch 1`, `AddrCtl = 1`; Dispatch ROM 1 maps `000000 -> Rformat1` (State 6).
   - Cycle 3: State 6, label `Rformat1`, `Sequencing = Seq`, `AddrCtl = 3` (`6 + 1 = 7`).
   - Cycle 4: State 7, unlabeled Writeback (WB), `Sequencing = Fetch`, `AddrCtl = 0` (returns to State 0).

**Check.** Both instructions execute in 4 cycles (`0 -> 1 -> 2 -> 5` for `sw` and `0 -> 1 -> 6 -> 7` for R-format), matching the graphical FSM exactly.

**Answer.** `sw` uses `AddrCtl` **3, 1, 2, 0** across States **0, 1, 2, 5**. R-format uses **3, 1, 3, 0** across States **0, 1, 6, 7**.
:::

:::question {#l16-q-microcode-tradeoffs}
**Q7 (Microprogramming vs Hardwired Control).** Compare two processor targets:
- (i) a legacy CISC processor with 220 variable-length instructions and memory-to-memory operations, and
- (ii) an embedded 32-bit RISC processor with 35 fixed-length instructions on one modern chip.
Which control style fits each target, and why?
:::

:::solution
**Answer.** Choose **microprogrammed control** for the 220-instruction CISC processor and **hardwired PLA or synthesized logic** for the 35-instruction on-chip RISC processor.

**Why.**
1. Drawing a graphical FSM for 220 multi-step CISC instructions requires thousands of states and error-prone transitions.
2. A microprogram with dispatch tables makes that large CISC controller modular, readable, and easy to patch.
3. By contrast, a 35-instruction RISC ISA has a tiny, regular opcode space with few states and few shared product terms.
4. Compiling that small controller into on-chip PLA or standard-cell gates is faster and uses less area than reading a separate microcode ROM.
5. Even on a RISC chip, engineers can still write a microprogram as the *specification* and compile it down into hardwired logic.

**Common wrong answer.** Assuming microprogramming always forces a slow ROM in silicon. Microprogramming is a specification style that can still compile into a fast PLA or standard-cell logic.
:::

## 5. Exception Handling in the Multicycle FSM {slides:L16-30} {#l16-exception-handling}

### Exception States 10 and 11 {slides:L16-30} {#l16-exception-states}

Even a bug-free processor encounters unexpected runtime events. An **exception** is an unscheduled internal event that stops normal execution and transfers control to an Operating System (OS) handler. We extend our 10-state FSM to handle two internal exceptions:
1. **Undefined Instruction:** Detected in State 1 when `Op[5:0]` matches no valid opcode (`Op = other`).
2. **Arithmetic Overflow:** Detected during R-type ALU execution (see [ALU Design](#l10-alu-design) for how `ALU31` raises `Overflow`).

When either exception fires, one dedicated exception state performs three atomic actions before returning to State 0 to fetch the OS handler at `0xC000 0000`:
- **Record the cause:** Set 1-bit **`IntCause`** (`0` for Undefined Instruction, `1` for Arithmetic Overflow) and assert **`CauseWrite`** to load the 32-bit `Cause` register.
- **Save the faulting address in Exception Program Counter (EPC):** State 0 already incremented `PC` by 4, so the ALU subtracts `4` from `PC`. The controller asserts `ALUSrcA = 0`, `ALUSrcB = 01`, `ALUOp = 01`, and **`EPCWrite`** so `EPC` latches `PC - 4`.
- **Jump to the OS handler:** Assert `PCWrite` and `PCSource = 11` to load `0xC000 0000` into `PC`, then return to State 0.

{slides:L16-31}

Adding these two behaviors produces **State 10** for Undefined Instruction (`IntCause = 0`) and **State 11** for Arithmetic Overflow (`IntCause = 1`). Both states assert the exact same `PC - 4`, `EPCWrite`, `CauseWrite`, `PCWrite`, and `PCSource = 11` signals, then transition unconditionally to State 0.

> **Slide errata (L16-30 and L16-31):** Two presentation errors appear in the exception slides and are corrected here:
> 1. **Slide 30 typos:** State 10 prints `PC++Source = 11` instead of `PCSource = 11`, and State 11 prints `PCSource = 11` twice.
> 2. **Slide 31 FSM bugs:** State 2 inside the reproduced FSM prints `ALUSrcB = 00` instead of `ALUSrcB = 10` (compare Slides 6 and 10). Also, Slide 31 draws the `Overflow` arc exiting **State 7** instead of **State 6**. Checking overflow after State 7 is unsafe because State 7 already asserted `RegWrite` and overwrote `$rd` with the wrapped result. Checking `Overflow` at the end of **State 6** aborts writeback and keeps architectural state exact.

See {{fig:l16-fsm-exceptions}} for both exception states and the corrected overflow arc.

:::diagram l16-fsm-exceptions
Caption: Exception-handling states 10 (Undefined Instruction) and 11 (Arithmetic Overflow) attached to the multicycle FSM (Slides 30 and 31), noting the corrected State 6 overflow transition.
:::

:::explain
Start at the top row showing blue **State 1 (ID)** and amber **State 6 (R-EX)** and **State 7 (R-WB)**. Follow the red `Op = other` arrow straight down from State 1 into red **State 10 (Undefined)** with `IntCause = 0`. On the right, compare solid red `Overflow (safe)` from State 6 with dashed grey `Slide 31 text` from State 7 entering **State 11**. Finally, trace both green arrows merging into **To State 0**.
:::

### Datapath Additions and Multicycle Control Summary {slides:L16-32} {#l16-exception-hardware-summary}

Supporting States 10 and 11 requires four compact hardware additions to the Control II datapath:
1. **32-bit `EPC` register** with write-enable `EPCWrite`, fed directly by the ALU output (`PC - 4`).
2. **32-bit `Cause` register** with write-enable `CauseWrite`, storing the exception code.
3. **2-to-1 `IntCause` multiplexor** feeding `Cause`, choosing `0` for Undefined Instruction or `1` for Arithmetic Overflow.
4. **Expanded 4-to-1 `PCSource` multiplexor**, adding input `11` hardwired to `0xC000 0000`.

These four additions appear together in {{fig:l16-exception-hardware}}.

:::diagram l16-exception-hardware
Caption: Datapath additions required for exception handling (Slide 32): EPC stores PC - 4 from the ALU, Cause records IntCause (0 or 1), and PCSource expands to 4 inputs including 0xC000 0000.
:::

:::explain
Start on the upper left where green `PC` and blue `4` enter the amber **ALU** set to subtract. When violet `EPCWrite` fires, green `EPC` latches `PC - 4`. Look below at the violet **MUX** controlled by `IntCause` choosing `0` or `1` to load red **Cause** under `CauseWrite`. On the right, inspect the blue **4-to-1 PCSource MUX** adding the red `11: 0xC000 0000` input to redirect `PC`.
:::

{slides:L16-33}

To summarize the lecture, multicycle control follows a four-step engineering flow. First, we split instructions across 3 to 5 clock cycles to share hardware and match cycle counts to instruction complexity. Second, we specify the Moore controller as a 10-state FSM or an equivalent 10-line microprogram. Third, we realize the logic compactly with a PLA, a split ROM, or a microsequencer. Finally, we add States 10 and 11 with `EPC` and `Cause` to trap exceptions cleanly at `0xC000 0000`.

:::question {#l16-q-exception-steps}
**Q8 (Tracing an Arithmetic Overflow Exception).** The instruction `add $s0, $s1, $s2` sits at address `0x0040 0020`. Register `$s0` initially holds `0x0000 0005`, and `$s1 + $s2` produces signed overflow.
- (a) What value sits in `PC` at the end of Cycle 1 (State 0)?
- (b) In which state is overflow detected, and why does transitioning there preserve `$s0 = 0x0000 0005`?
- (c) At the end of State 11, what exact values sit in `EPC`, `Cause`, and `PC`, and which state runs next?
:::

:::solution
**Given.** `add $s0, $s1, $s2` at `0x0040 0020`, initial `$s0 = 0x0000 0005`, signed overflow during execution, and OS handler at `0xC000 0000`.

**Find.** `PC` after State 0, the overflow detection state, why `$s0` is preserved, and `EPC`, `Cause`, `PC`, and next state after State 11.

**Method.** Trace the instruction cycle by cycle through the corrected exception FSM (`State 0 -> 1 -> 6 -> 11 -> 0`).

1. **Cycle 1 (State 0, IF):** Fetches `add` from `0x0040 0020` into `IR` and increments `PC` by 4, setting `PC` to $\mathbf{0\text{x}0040\,0024}$.
2. **Cycle 2 (State 1, ID):** Decodes R-type opcode `000000`, reads `$s1` and `$s2` into `A` and `B`, and moves to State 6.
3. **Cycle 3 (State 6, R-EX):** Computes `$s1 + $s2` in the ALU and raises `Overflow = 1`. The corrected FSM branches from **State 6** straight to State 11, skipping State 7. Because `RegWrite` never asserts, `$s0` stays untouched at $\mathbf{0\text{x}0000\,0005}$.
4. **Cycle 4 (State 11, Overflow):** Asserts `IntCause = 1`, `CauseWrite`, `ALUSrcA = 0`, `ALUSrcB = 01`, `ALUOp = 01`, `EPCWrite`, `PCWrite`, and `PCSource = 11`:
   - `EPC` latches `PC - 4` $= 0\text{x}0040\,0024 - 4 = \mathbf{0\text{x}0040\,0020}$.
   - `Cause` latches $\mathbf{1}$ (Arithmetic Overflow).
   - `PC` latches $\mathbf{0\text{xC}000\,0000}$.
5. **Cycle 5:** Transitions unconditionally to **State 0** to fetch the OS handler.

**Check.** Subtracting `4` from `0x0040 0024` recovers the exact address `0x0040 0020` of the faulting `add` instruction.

**Answer.** After State 0, `PC` = **0x0040 0024**. Overflow traps in **State 6**, skipping `RegWrite` so `$s0` stays **0x0000 0005**. After State 11, `EPC` = **0x0040 0020**, `Cause` = **1**, `PC` = **0xC000 0000**, and the next state is **State 0**.
:::

## Quick Revision: Multicycle Control {slides:none} {#l16-quick-revision}

:::recap
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Moore multicycle FSM | ==Outputs depend only on Current state==; next state uses `Current state` and `Op[5:0]` | [Moore FSM](#l16-moore-fsm) |
| Cycle counts per class | ==`lw` = 5, `sw` = 4, R-type = 4, `beq` = 3, `j` = 3== (10 states total, `0..9`) | [Complete FSM](#l16-complete-fsm-and-datapath) |
| Speculative State 1 | Computes ==`ALUOut = PC + (sign_extend(offset) << 2)`== while `rs`/`rt` read into `A`/`B` | [Fetch and Memory States](#l16-fsm-fetch-mem) |
| Weighted multicycle CPI | ==$\text{CPI} = \sum_i f_i \cdot \text{CPI}_i$== (Slide 12 `gcc` mix gives **$4.04$**) | [Multicycle CPI](#l16-multicycle-cpi) |
| FSM I/O counts | ==10 inputs== (`6 Op + 4 State`), ==20 outputs== (`16 Control + 4 Next-State`) | [Logic Equations](#l16-logic-equations) |
| ROM vs PLA sizing | Unsplit ROM ==$20{,}480$ bits==; split Moore ROM ==$4{,}352$ bits==; PLA ==$510$ cells== (17 terms) | [ROM vs PLA](#l16-rom-vs-pla) |
| Microsequencer `AddrCtl` | `0`: `Fetch` (`0`), `1`: Dispatch ROM 1, `2`: Dispatch ROM 2, `3`: `Seq` (`State + 1`) | [Address Select Logic](#l16-address-select-logic) |
| Exception states (10, 11) | ==`EPC <- PC - 4`==, ==`Cause <- 0` (Undef) or `1` (Ovf)==, ==`PC <- 0xC000 0000`== | [Exception States](#l16-exception-states) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| finite state machine | FSM | #l16-moore-fsm | Sequential controller made of a current state register, a next-state function, and an output function. |
| Moore machine | | #l16-moore-fsm | Finite state machine whose outputs depend only on the current state, never directly on external inputs. |
| next-state function | | #l16-moore-fsm | Combinational logic that computes the upcoming FSM state from the current state and external inputs. |
| output function | | #l16-moore-fsm | Combinational logic that generates datapath control signals from the current FSM state. |
| product term | product terms | #l16-next-state-tables | Conjunction (AND) of true and inverted input literals forming one vertical line in a PLA. |
| Read Only Memory | ROM | #l16-rom-vs-pla | Fixed lookup table storing every output word for all 2^n input combinations directly. |
| microprogramming | | #l16-microprogram-table | Method of specifying multicycle control as a symbolic table of microinstructions rather than a state graph. |
| microinstruction | microinstructions | #l16-microprogram-table | One row of a microprogram encoding a single clock cycle of datapath control fields plus a sequencing action. |
| microprogram | | #l16-microprogram-table | Complete ordered table of microinstructions implementing a processor control unit. |
| dispatch table | Dispatch ROM | #l16-microprogram-table | Small lookup ROM indexed by the instruction opcode to map decode or address states to the next microinstruction label. |
| microprogram counter | | #l16-address-select-logic | State register holding the address of the active microinstruction inside microcode storage. |
| Address Select Logic | | #l16-address-select-logic | Sequencer block with a 4-to-1 multiplexor and dispatch ROMs choosing the next microprogram address via AddrCtl. |
| AddrCtl | | #l16-address-select-logic | 2-bit sequencing control output selecting Fetch (0), Dispatch ROM 1 (1), Dispatch ROM 2 (2), or State + 1 (3). |
| IntCause | | #l16-exception-states | 1-bit multiplexor selector choosing exception code 0 (undefined instruction) or 1 (overflow) to load into Cause. |
:::
