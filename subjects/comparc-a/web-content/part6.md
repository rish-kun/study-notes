# Single Cycle Control Unit {slides:L13-1} {#l13-single-cycle-control-unit}

A single-cycle datapath has all the hardware blocks needed to execute Microprocessor without Interlocked Pipeline Stages (MIPS) instructions. Without control signals, however, those multiplexers, memory ports, and arithmetic circuits do not know what to do.

{slides:L13-2}

This chapter follows the agenda of [Lecture 13](#slide:L13-1) on [Slide 2](#slide:L13-2): designing the two-level Arithmetic Logic Unit (ALU) controller, building the Main Control unit, and adding the jump extension. It then traces instructions through the controlled datapath and measures why a fixed single-cycle clock wastes time, building on [ALU Design](#l10-alu-design) and the single-cycle datapath of Lecture 12.

## Two-Level ALU Control Unit {slides:L13-3} {#l13-alu-control}

In the 32-bit ALU built in [ALU Design](#l10-alu-design), three control lines select which operation the ALU performs: `000` for `AND`, `001` for `OR`, `010` for `add`, `110` for `sub`, and `111` for `slt` ([Slide 3](#slide:L13-3)). Which instruction fields decide those 3 bits?

Notice the split across MIPS formats. Loads (`lw`) and stores (`sw`) always add a base register and offset, while `beq` always subtracts to test equality. Neither class even has a `funct` field! Only R-type instructions need the 6-bit `funct` field (`Instruction[5:0]`) to choose among `and`, `or`, `add`, `sub`, and `slt`.

:::keyidea Two-level decoding keeps the Main Control unit small {#l13-two-level-idea}
Split control into two levels. Main Control reads only the 6-bit `opcode` and sends a compact 2-bit **`ALUOp`** hint to a dedicated **ALU Control** block. ALU Control then combines `ALUOp` with the 6-bit `funct` field to generate the 3-bit ALU control input.
:::

As [Slide 3](#slide:L13-3) shows, the 2-bit `ALUOp` signal encodes three cases:
- **`ALUOp = 00`**: perform `add` (`010`) for `lw` and `sw` address calculation.
- **`ALUOp = 01`**: perform `sub` (`110`) for `beq` register comparison.
- **`ALUOp = 10`**: decode the 6-bit `funct` field for R-type instructions (`add`, `sub`, `and`, `or`, `slt`).

{{fig:l13-alu-control-block}} maps this two-level decoding path alongside the five 3-bit ALU function codes.

:::diagram l13-alu-control-block
Two-level ALU control architecture: Main Control sends 2-bit ALUOp and the instruction sends 6-bit funct to the ALU Control block, which generates the 3-bit ALU operation code.
:::

:::explain
Look at the table on the left first to check the five red 3-bit ALU control codes (`000` through `111`). On the right, follow the blue 2-bit `ALUOp` wire from Main Control and the amber 6-bit `funct` bus into the green ALU Control block. That block outputs the red 3-bit control bus to the ALU, summarized by the purple `ALUOp` bar underneath.
:::

### ALU Control Truth Table and Don't-Cares {slides:L13-4} {#l13-alu-control-table}

[Slide 4](#slide:L13-4) translates those three `ALUOp` cases into a complete 7-row truth table mapping `ALUOp1`, `ALUOp0`, and `funct` bits `F5` down to `F0` to the 3-bit `Operation` code (`Operation2`, `Operation1`, `Operation0`):

| Instruction | `ALUOp1` | `ALUOp0` | `F5` | `F4` | `F3` | `F2` | `F1` | `F0` | ALU function | `Operation` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :- | :-: |
| `lw` / `sw` | `0` | `0` | `X` | `X` | `X` | `X` | `X` | `X` | `add` | `010` |
| `beq` | `0` | `1` | `X` | `X` | `X` | `X` | `X` | `X` | `sub` | `110` |
| R-type `add` (`100000`) | `1` | `X` | `X` | `X` | `0` | `0` | `0` | `0` | `add` | `010` |
| R-type `sub` (`100010`) | `1` | `X` | `X` | `X` | `0` | `0` | `1` | `0` | `sub` | `110` |
| R-type `and` (`100100`) | `1` | `X` | `X` | `X` | `0` | `1` | `0` | `0` | `AND` | `000` |
| R-type `or` (`100101`) | `1` | `X` | `X` | `X` | `0` | `1` | `0` | `1` | `OR` | `001` |
| R-type `slt` (`101010`) | `1` | `X` | `X` | `X` | `1` | `0` | `1` | `0` | `slt` | `111` |

Why do so many **`X` (don't-care)** entries appear in this table? Two hardware facts shrink the logic dramatically:
1. **When `ALUOp1 = 0`, `funct` is ignored.** Loads, stores, and branches are I-type instructions whose low 6 bits belong to the address offset, so `F5` through `F0` must be `X`.
2. **Every supported R-type `funct` code starts with `10`.** Look at `F5` and `F4` across all five R-type rows (`100000`, `100010`, `100100`, `100101`, `101010`): `F5` is always `1` and `F4` is always `0`. Because the bottom four bits (`F3` to `F0`) already distinguish all five operations uniquely, `F5` and `F4` become don't-cares too!
3. **`ALUOp = 11` never happens.** Main Control only ever outputs `00`, `01`, or `10`. Marking `ALUOp0 = X` whenever `ALUOp1 = 1` lets us simplify the gates without worrying about the unused `11` input.

### Gate-Level ALU Control Implementation {slides:L13-5} {#l13-alu-control-gates}

Using the don't-cares from the truth table, [Slide 5](#slide:L13-5) minimizes the ALU Control block down to just five two-input gates!

:::formula ALU Control Boolean equations {#l13-alu-control-eqs}
$$
\begin{aligned}
\text{Operation2} &= \text{ALUOp0} + (\text{ALUOp1} \cdot F_1) \\
\text{Operation1} &= \overline{\text{ALUOp1}} + \overline{F_2} \\
\text{Operation0} &= \text{ALUOp1} \cdot (F_3 + F_0)
\end{aligned}
$$
Here $+$ is logical OR, $\cdot$ is logical AND, and overbar is logical NOT. Because `Operation2` is `1` for `beq` (`ALUOp0 = 1`) and for R-type `sub`/`slt` (`ALUOp1 = 1` and `F1 = 1`), it needs only one AND gate and one OR gate.
:::

{{fig:l13-alu-control-gates}} draws the exact five-gate schematic from [Slide 5](#slide:L13-5) alongside all three equations.

:::diagram l13-alu-control-gates
Gate-level circuit of the ALU Control block from Slide 5, computing the three Operation bits from ALUOp1, ALUOp0, and funct bits F3 to F0.
:::

:::explain
Follow the blue `ALUOp` lines down from the top and the amber `F3` to `F0` wires in from the left. At the top, green `AND` and red `OR` form `Operation2`. In the middle, the purple inverted-input `OR` gate computes `Operation1` (equivalent to `NAND(ALUOp1, F2)`). At the bottom, amber `OR` and green `AND` form `Operation0`. Notice that `F5` and `F4` never even enter a gate.
:::

{slides:L13-6}

As [Slide 6](#slide:L13-6) notes, this tiny five-gate circuit works because our MIPS subset has only three outputs and seven input rows. When a full processor supports many ALU function codes, hand-minimized gates lose efficiency. Designers then switch to a structured array of logic gates such as a **Programmable Logic Array (PLA)** or read-only memory.

:::example Deriving ALU Control bits for sub and beq {#l13-ex-alu-control}
**Given.** Two instructions entering the Slide 5 ALU Control circuit: `sub $t0, $s1, $s2` (`ALUOp = 10`, `funct = 100010`) and `beq $t0, $t1, 8` (`ALUOp = 01`, `F[5:0] = 001000` from the offset).

**Find.** The 3-bit output `Operation2 Operation1 Operation0` for each instruction using the gate equations.

**Method.** Extract `ALUOp1`, `ALUOp0`, and `F3..F0`, evaluate the three Boolean equations one bit at a time, and confirm against the Slide 4 truth table.

**(a) `sub $t0, $s1, $s2` (`ALUOp1 = 1`, `ALUOp0 = 0`, `F[3:0] = 0010`).**

1. **Extract `funct` bits.** $F_3 = 0$, $F_2 = 0$, $F_1 = 1$, $F_0 = 0$.
2. **`Operation2`.** First $\text{ALUOp1} \cdot F_1 = 1 \cdot 1 = 1$, then $0 + 1 = \mathbf{1}$.
3. **`Operation1`.** $\overline{\text{ALUOp1}} + \overline{F_2} = \overline{1} + \overline{0} = 0 + 1 = \mathbf{1}$.
4. **`Operation0`.** First $F_3 + F_0 = 0 + 0 = 0$, then $1 \cdot 0 = \mathbf{0}$.
5. **Combine.** `Operation` $= \mathbf{110}$ (`sub`).

**(b) `beq $t0, $t1, 8` (`ALUOp1 = 0`, `ALUOp0 = 1`, `F[3:0] = 1000`).**

1. **Extract bits.** $F_3 = 1$, $F_2 = 0$, $F_1 = 0$, $F_0 = 0$.
2. **`Operation2`.** First $0 \cdot 0 = 0$, then $1 + 0 = \mathbf{1}$.
3. **`Operation1`.** $\overline{0} + \overline{0} = 1 + 1 = \mathbf{1}$.
4. **`Operation0`.** First $1 + 0 = 1$, then $0 \cdot 1 = \mathbf{0}$.
5. **Combine.** `Operation` $= \mathbf{110}$ (`sub`), completely ignoring $F_3 = 1$ because `ALUOp1 = 0` masks the bottom AND gate!

**Check.** In the Slide 3 table, `110` selects `sub`, which matches both R-type subtraction and `beq` equality comparison (testing whether `$t0 - $t1 = 0`).

**Answer.** Both instructions produce **`110`** (`sub`).
:::

{slides:L13-4,L13-5}

:::question Gate-level ALU Control trace and the unused ALUOp = 11 trap {#l13-q-alu-control-derive}
Use the Slide 5 ALU Control equations to answer all three parts:

- **(a)** Compute `Operation2`, `Operation1`, and `Operation0` for `slt $t0, $s1, $s2` (`ALUOp = 10`, `funct = 101010`).
- **(b)** Compute `Operation2`, `Operation1`, and `Operation0` for `and $t0, $s1, $s2` (`ALUOp = 10`, `funct = 100100`).
- **(c)** Slide 5 writes `1 X` in the `ALUOp` column for every R-type row. Suppose a buggy Main Control mistakenly outputs `ALUOp = 11` during `add` (`funct = 100000`). What 3-bit code do the Slide 5 gates actually output, and why does that happen?
:::

:::solution
**Given.** Slide 5 equations: $\text{Operation2} = \text{ALUOp0} + (\text{ALUOp1} \cdot F_1)$, $\text{Operation1} = \overline{\text{ALUOp1}} + \overline{F_2}$, $\text{Operation0} = \text{ALUOp1} \cdot (F_3 + F_0)$.

**Find.** (a) `Operation` for `slt`. (b) `Operation` for `and`. (c) Output for `ALUOp = 11` on `add` and the reason.

**Method.** Plug `ALUOp1`, `ALUOp0`, and `F3..F0` directly into the three gate equations.

**(a) `slt` (`ALUOp = 10`, `F[3:0] = 1010`).**

1. **`Operation2`.** First $1 \cdot 1 = 1$, then $0 + 1 = \mathbf{1}$.
2. **`Operation1`.** $\overline{1} + \overline{0} = 0 + 1 = \mathbf{1}$.
3. **`Operation0`.** First $1 + 0 = 1$, then $1 \cdot 1 = \mathbf{1}$.
4. **Result.** `Operation` $= \mathbf{111}$ (`slt`).

**(b) `and` (`ALUOp = 10`, `F[3:0] = 0100`).**

1. **`Operation2`.** First $1 \cdot 0 = 0$, then $0 + 0 = \mathbf{0}$.
2. **`Operation1`.** $\overline{1} + \overline{1} = 0 + 0 = \mathbf{0}$.
3. **`Operation0`.** First $0 + 0 = 0$, then $1 \cdot 0 = \mathbf{0}$.
4. **Result.** `Operation` $= \mathbf{000}$ (`AND`).

**(c) Buggy `ALUOp = 11` on `add` (`F[3:0] = 0000`).**

1. **`Operation2`.** First $\text{ALUOp1} \cdot F_1 = 1 \cdot 0 = 0$, then $1 + 0 = \mathbf{1}$.
2. **`Operation1` and `Operation0`.** $\overline{1} + \overline{0} = 1$; for `Operation0`, $0 + 0 = 0$, then $1 \cdot 0 = 0$.
3. **Result and reason.** The circuit outputs **`110` (`sub`)** instead of `010` (`add`)! The `X` in `1 X` means `ALUOp = 11` is a forbidden input that Main Control never generates, NOT that the circuit ignores `ALUOp0` when `ALUOp1 = 1`. Because `ALUOp0` feeds straight into the OR gate for `Operation2`, setting `ALUOp0 = 1` forces `Operation2 = 1`.

**Check.** Compare (a) and (b) against Slide 4's truth table: `101010` maps to `111` (`slt`) and `100100` maps to `000` (`AND`). In (c), setting `ALUOp0 = 0` restores `Operation2 = 0 + 0 = 0`, recovering `010` (`add`).

**Answer.** (a) **`111`** (`slt`). (b) **`000`** (`AND`). (c) **`110`** (`sub`) because `ALUOp0 = 1` forces `Operation2 = 1`; `1 X` only works because Main Control never emits `11`.
:::

{slides:L13-3,L13-6}

:::question Extending ALU Control for addi versus a new ALU operation {#l13-q-alu-control-extend}
Suppose you extend the single-cycle MIPS processor to support `addi $rt, $rs, imm` (opcode `001000`, which adds `$rs` and the sign-extended immediate).

- **(a)** What 2-bit `ALUOp` value should Main Control output for `addi`, and do you need to add any gates to the Slide 5 ALU Control block?
- **(b)** Now suppose you also want to add `ori $rt, $rs, imm` (opcode `001101`, bitwise OR with zero-extended immediate). Can `ori` reuse any of the three existing `ALUOp` codes (`00`, `01`, `10`), or does it require a fourth `ALUOp` value (`11`) and new ALU Control logic?
:::

:::solution
**Answer.** (a) Main Control simply outputs `ALUOp = 00` for `addi`, and **zero new gates** are needed in ALU Control. (b) `ori` cannot reuse `00`, `01`, or `10`; it requires the unused fourth code **`ALUOp = 11`** and updated ALU Control logic.

**Why.**

1. **Why `addi` needs no new ALU Control gates.** `addi` needs the ALU to perform `add` (`010`) regardless of its lower 6 bits (which are part of the 16-bit immediate, not a `funct` field). `ALUOp = 00` already forces `Operation = 010` while ignoring `F[5:0]`, exactly as `lw` and `sw` do.
2. **Why `ori` fails under every existing `ALUOp` code.**
   - `ALUOp = 00` forces `add` (`010`), not `OR` (`001`).
   - `ALUOp = 01` forces `sub` (`110`), not `OR`.
   - `ALUOp = 10` reads `Instruction[5:0]` as a `funct` field, but in I-type `ori` those 6 bits hold part of the user's immediate constant!
3. **What `ori` requires.** Assigning the fourth code `ALUOp = 11` tells ALU Control to force `Operation = 001` (`OR`) while ignoring `F[5:0]`. Because `11` was previously a don't-care, the three gate equations on Slide 5 must be re-derived so `ALUOp = 11` yields `001` instead of letting `ALUOp0 = 1` force `Operation2 = 1`.

**Common wrong answer.** "Use `ALUOp = 10` for `ori` because `or` is already in the table." That fails because `ori` is an I-type instruction with no `funct` field; its bits `5:0` are immediate data, not `100101`.
:::

## Main Control Unit, Truth Table, and Jump Extension {slides:L13-7} {#l13-main-control}

Every control decision in the single-cycle processor starts from the 32-bit instruction fetched from Instruction Memory ([Slide 7](#slide:L13-7)). Because MIPS keeps the `opcode` in bits `31:26`, `rs` in bits `25:21`, `rt` in bits `20:16`, and the immediate offset in bits `15:0` across formats, the datapath can read `rs` and `rt` before decoding even finishes!

Only one field shifts position between formats: the **destination register** written to the Register File is `rd` (`Instruction[15:11]`) for R-type instructions, whereas it is `rt` (`Instruction[20:16]`) for `lw` ([Slide 7](#slide:L13-7)). {{fig:l13-instr-fields-control}} aligns all three formats vertically to show why that single mismatch requires a multiplexer in front of the Write Register port.

:::diagram l13-instr-fields-control
Alignment of R-type, load/store, and branch instruction fields showing how fixed bit positions simplify the Main Control unit and require the RegDst multiplexer.
:::

:::explain
Read down each coloured column to see how MIPS aligns fields across formats. Blue `opcode [31:26]` always feeds Control, green `rs [25:21]` is always read, and amber `rt [20:16]` is read for R-type, `sw`, and `beq`. Follow the two red arrows from the destination box: R-type writes `rd [15:11]` while `lw` writes `rt [20:16]`, which is why the `RegDst` multiplexer is needed.
:::

### Adding Control Signals to the Datapath {slides:L13-8} {#l13-datapath-with-control}

[Slide 8](#slide:L13-8) inserts the new **`RegDst`** multiplexer in front of `Write register` and labels every control wire entering the datapath.

{slides:L13-9}

[Slide 9](#slide:L13-9) then wires the **Main Control** block directly to `Instruction[31:26]` and connects its outputs across the entire single-cycle datapath.

> **Slide 8 versus Slide 9 note (erratum/convention check).** Slide 8's early textbook figure puts `1` on top and `0` on bottom for the `RegDst`, `ALUSrc`, and `PCSrc` multiplexers, whereas Slides 9 through 26 reverse them to the standard Patterson and Hennessy polarity (`0` on top, `1` on bottom). We use Slide 9's standard polarity throughout, because it matches Slide 10's truth table (`RegDst = 1` for R-type `rd`, `ALUSrc = 1` for `lw`/`sw` immediate, `PCSrc = 1` for branch taken).

Main Control takes the 6-bit `opcode` (`Instruction[31:26]`) and generates **seven 1-bit control signals** plus the **2-bit `ALUOp`** bus (nine control outputs before adding `j`):

| Control signal | Effect when `0` | Effect when `1` |
| :- | :- | :- |
| `RegDst` | Write register comes from `rt` (`[20:16]`) | Write register comes from `rd` (`[15:11]`) |
| `RegWrite` | None (Register File write disabled) | Write `Write data` into `Write register` on clock edge |
| `ALUSrc` | Second ALU operand is `Read data 2` (`rt`) | Second ALU operand is sign-extended `Instruction[15:0]` |
| `MemRead` | None (Data Memory read idle) | Read Data Memory at `ALU result` address |
| `MemWrite` | None (Data Memory write disabled) | Write `Read data 2` into Data Memory on clock edge |
| `MemtoReg` | Register write-back comes from `ALU result` | Register write-back comes from Data Memory `Read data` |
| `Branch` | Force `PCSrc = 0` (select `PC + 4`) | Combine with ALU `Zero` flag to choose branch target |

Look closely at the green callout box on [Slide 9](#slide:L13-9). **`PCSrc` cannot be set directly from the opcode because the ALU `Zero` test outcome is required.** Even when the opcode is `beq`, the processor only jumps to the branch target if the two registers are actually equal (`Zero = 1`). Hardware therefore computes `PCSrc` with an AND gate:

:::formula Branch next-PC selector {#l13-pcsrc-formula}
$$
\text{PCSrc} = \text{Branch} \cdot \text{Zero}
$$
When `Branch = 0`, `PCSrc` is forced to `0` so the **Program Counter (PC)** receives `PC + 4`. When `Branch = 1` (`beq`), `PCSrc = 1` if and only if the ALU subtraction yields `Zero = 1`.
:::

{{fig:l13-datapath-control}} shows the complete single-cycle datapath with Main Control, ALU Control, and the `Branch AND Zero` gate connected.

:::diagram l13-datapath-control
Complete single-cycle MIPS datapath wired to the Main Control unit (seven 1-bit signals plus 2-bit ALUOp), the ALU Control block, and the Branch-AND-Zero PCSrc gate.
:::

:::explain
Start at `PC` and `Instruction memory` on the left, then follow `[31:26]` up into the blue Main Control oval. Blue control wires fan out rightward to every multiplexer, memory enable, and the `Branch` AND gate, while the amber 2-bit `ALUOp` wire drops down to the amber ALU Control block. Red marks the main ALU (whose `Zero` output climbs to the blue `AND` gate to form `PCSrc`), green marks both PC adders, and purple marks `Sign extend` and `Shift left 2`.
:::

### Main Control Truth Table Across Instruction Classes {slides:L13-10} {#l13-main-control-table}

[Slide 10](#slide:L13-10) summarizes the Main Control truth table for all four core instruction classes.

{slides:L13-11,L13-12,L13-13,L13-14}

[Slides 11 to 14](#slide:L13-11) then trace the exact active control values (`0`, `1`, `X`) on the datapath for R-type, `lw`, `sw`, and `beq`.

> **Slide 10 header typo.** The rightmost column header on Slide 10 prints `ALUp0` instead of `ALUOp0`; it represents bit 0 of the 2-bit `ALUOp` bus.

{{fig:l13-control-signals-map}} displays all nine signals across all four classes so you can inspect every asserted signal, deasserted signal, and don't-care at a glance.

:::diagram l13-control-signals-map
Main Control truth table comparing all nine control outputs across R-format, lw, sw, and beq, highlighting asserted signals (1), deasserted signals (0), and don't-cares (X).
:::

:::explain
Read across each instruction row to check which green `1` signals activate and which amber `X` entries become don't-cares. Compare `R-format` (`RegDst=1, ALUSrc=0, MemtoReg=0, RegWrite=1, ALUOp=10`) against `lw` (`RegDst=0, ALUSrc=1, MemtoReg=1, RegWrite=1, MemRead=1, ALUOp=00`). Then check `sw` and `beq`: because `RegWrite = 0` disables writing to the Register File, both `RegDst` and `MemtoReg` become amber don't-cares (`X`).
:::

Trace why each row on [Slides 11 to 14](#slide:L13-11) sets its signals the way it does:
- **R-type ([Slide 11](#slide:L13-11)):** Writes destination `rd` (`RegDst = 1`, `RegWrite = 1`), reads second ALU operand from `rt` (`ALUSrc = 0`), routes ALU result back to Register File (`MemtoReg = 0`), leaves Data Memory off (`MemRead = 0`, `MemWrite = 0`), sets `Branch = 0` (`PCSrc = 0`), and passes `ALUOp = 10` so `funct` picks the ALU operation.
- **Load word `lw` ([Slide 12](#slide:L13-12)):** Writes destination `rt` (`RegDst = 0`, `RegWrite = 1`), sends sign-extended offset to ALU (`ALUSrc = 1`) with `ALUOp = 00` (`Operation = 010`, add), reads Data Memory (`MemRead = 1`, `MemWrite = 0`), and routes memory data back (`MemtoReg = 1`).
- **Store word `sw` ([Slide 13](#slide:L13-13)):** Computes address with `ALUSrc = 1` and `ALUOp = 00` (`010`), writes `Read data 2` (`rt`) to memory (`MemWrite = 1`, `MemRead = 0`), and disables Register File writes (`RegWrite = 0`). Because nothing is written to the Register File, `RegDst = X` and `MemtoReg = X`.
- **Branch `beq` ([Slide 14](#slide:L13-14)):** Compares `rs` and `rt` directly (`ALUSrc = 0`) by subtracting (`ALUOp = 01`, `Operation = 110`), disables all memory and register writes (`RegWrite = 0`, `MemRead = 0`, `MemWrite = 0`), sets `Branch = 1` (`PCSrc = 1` if `Zero = 1`), and leaves `RegDst = X` and `MemtoReg = X`.

:::pitfall Why state-write enables can never be don't-cares {#l13-pitfall-dont-care}
- **Never mark `RegWrite`, `MemWrite`, `Branch`, or `Jump` as `X`.** A don't-care `X` is legal only when a downstream enable blocks the signal from changing architectural state (registers, memory, or `PC`). If `RegWrite` were `X` during `sw` and happened to synthesize to `1`, every store would overwrite a random register!
:::

### Extending the Datapath for Unconditional Jump (`j`) {slides:L13-15} {#l13-jump-extension}

As shown in Lecture 4's MIPS instruction set ([MIPS Instruction Set](#l4-mips-instruction-set)), the J-type instruction `j` has a 6-bit `opcode = 2` (`000010`) and a 26-bit word address `Instruction[25:0]` ([Slide 15](#slide:L13-15)). To execute `j` in one clock cycle, hardware adds three small pieces to the top of the datapath:
1. **Shift left 2 (`26` bits to `28` bits):** Appends `00` to `Instruction[25:0]` to convert the word address into a 28-bit byte offset.
2. **Concatenate with `PC+4[31:28]`:** Prepends the upper 4 bits of `PC + 4` to form the full 32-bit `Jump address[31:0]`.
3. **Second `PC` multiplexer controlled by `Jump`:** Main Control adds one new 1-bit output, **`Jump`** (`1` for `j`, `0` for all other instructions). When `Jump = 1`, the new multiplexer overrides the branch multiplexer and sends `Jump address` directly to `PC`.

{slides:L13-16}

[Slide 16](#slide:L13-16) highlights the active path when the datapath executes `j`. Notice how little hardware `j` actually uses: only `PC`, Instruction Memory, the `PC + 4` adder, the `<< 2` shifter, the `CONCAT` wiring, Main Control (`Jump = 1`, `RegWrite = 0`, `MemWrite = 0`, `MemRead = 0`), and the Jump multiplexer! Neither the Register File, nor the ALU, nor Data Memory affects the outcome, which is why `j` finishes in just 2 ns in our timing study later. {{fig:l13-datapath-jump}} shows this exact extension and active jump path.

:::diagram l13-datapath-jump
Extension of the single-cycle datapath for the unconditional jump instruction j, highlighting the active path that builds the 32-bit jump target and routes it through the Jump multiplexer to PC.
:::

:::explain
Follow the bold green path from `PC` through Instruction Memory, where `I[25:0]` shifts left 2 bits to 28 bits and `PC + 4` supplies its top 4 bits `[31:28]`. Both merge at `Concatenate` to form the 32-bit jump target, which enters input `1` of the green Jump multiplexer selected by blue `Jump = 1` from Main Control and loops back to `PC`. Grey boxes mark the idle Branch multiplexer and inactive lower datapath.
:::

### Implementing Main Control with a PLA {slides:L13-17} {#l13-main-control-pla}

How is the Main Control oval physically built out of gates? [Slide 17](#slide:L13-17) implements the Main Control truth table as a **Programmable Logic Array (PLA)** using the standard **sum-of-products** principle: every Boolean output is an OR of AND minterms!

- **AND plane (top):** Takes the 6 opcode bits `Op5` down to `Op0` and builds four 6-input AND gates, one for each supported opcode:
  - `R-format` (`000000` $= 0$): $\overline{\text{Op5}}\cdot\overline{\text{Op4}}\cdot\overline{\text{Op3}}\cdot\overline{\text{Op2}}\cdot\overline{\text{Op1}}\cdot\overline{\text{Op0}}$
  - `lw` (`100011` $= 35$): $\text{Op5}\cdot\overline{\text{Op4}}\cdot\overline{\text{Op3}}\cdot\overline{\text{Op2}}\cdot\text{Op1}\cdot\text{Op0}$
  - `sw` (`101011` $= 43$): $\text{Op5}\cdot\overline{\text{Op4}}\cdot\text{Op3}\cdot\overline{\text{Op2}}\cdot\text{Op1}\cdot\text{Op0}$
  - `beq` (`000100` $= 4$): $\overline{\text{Op5}}\cdot\overline{\text{Op4}}\cdot\overline{\text{Op3}}\cdot\text{Op2}\cdot\overline{\text{Op1}}\cdot\overline{\text{Op0}}$
- **OR plane (bottom):** Each control output ORs the product terms where that signal is `1`, treating every `X` row as `0` to save gates:
  - Seven outputs need **no OR gate at all** because only one row asserts them: `RegDst = R-format`, `MemtoReg = lw`, `MemRead = lw`, `MemWrite = sw`, `Branch = beq`, `ALUOp1 = R-format`, and `ALUOp0 = beq`.
  - Only two outputs need a 2-input OR gate: `ALUSrc = lw + sw` and `RegWrite = R-format + lw`.

> **Slide 17 erratum (`ALUOP2` / `ALUOp2`).** On Slide 17, the truth table prints **`ALUOP2`** and the PLA wire prints **`ALUOp2`** for the bottom output (`0, 0, 0, 1`, asserted only on `beq`). That signal is actually **`ALUOp0`**, the lower bit of the 2-bit `ALUOp` bus (`ALUOp1, ALUOp0` on Slides 4, 5, and 10, where `beq` sets `ALUOp = 01`).

{{fig:l13-main-control-pla}} redraws Slide 17's PLA cleanly with both planes and notes Slide 17's printed label beside `ALUOp0`.

:::diagram l13-main-control-pla
Programmable Logic Array (PLA) implementation of the Main Control block from Slide 17: four AND minterms for R-format, lw, sw, and beq feed the OR plane for the nine control outputs.
:::

:::explain
Read top to bottom: the six blue opcode wires (`Op5` to `Op0`) feed four colour-coded AND gates in the AND plane, ordered blue `R-format`, green `lw`, amber `sw`, and red `beq`. Trace each vertical product line down into the OR plane: dots mark active taps, and only `ALUSrc` (`lw + sw`) and `RegWrite` (`R-format + lw`) pass through purple `OR` gates before exiting on the right.
:::

{slides:L13-10,L13-15,L13-16}

:::question Completing the Main Control table for j and addi {#l13-q-control-table-addi-j}
Consider the single-cycle datapath with the Jump extension (10 control outputs: `RegDst`, `Jump`, `Branch`, `MemRead`, `MemtoReg`, `ALUOp1`, `ALUOp0`, `MemWrite`, `ALUSrc`, `RegWrite`).

- **(a)** Fill in all 10 control outputs for `j target` (`opcode = 000010`), marking every genuine don't-care as `X`.
- **(b)** Fill in all 10 control outputs for `addi $rt, $rs, imm` (`opcode = 001000`), marking any don't-care as `X`.
:::

:::solution
**Given.** The 10-output single-cycle Main Control unit (including `Jump`) and two instructions: `j` and `addi`.

**Find.** All 10 control signal values for (a) `j` and (b) `addi`.

**Method.** Set every state-write enable (`RegWrite`, `MemWrite`, `MemRead`, `Jump`, `Branch`) first, then set multiplexer and `ALUOp` lines needed by the active path, marking unused paths as `X`.

**(a) Control signals for `j`.**

1. **State enables.** `j` updates only `PC` via the Jump mux, so `Jump = 1`, `RegWrite = 0`, `MemRead = 0`, `MemWrite = 0`.
2. **PC override.** Because `Jump = 1` selects input `1` of the Jump mux and ignores the Branch mux completely, `Branch = X`.
3. **Unused lower datapath.** Because `RegWrite = 0` and `MemWrite = 0`, no register or memory write occurs, so `RegDst = X`, `MemtoReg = X`, `ALUSrc = X`, `ALUOp1 = X`, `ALUOp0 = X`.

**(b) Control signals for `addi`.**

1. **Register destination and ALU source.** `addi` writes `rt` (`RegDst = 0`, `RegWrite = 1`) and adds `rs` plus sign-extended `imm` (`ALUSrc = 1`, `ALUOp1 = 0`, `ALUOp0 = 0` for `add`).
2. **Memory and PC.** `addi` skips Data Memory (`MemRead = 0`, `MemWrite = 0`, `MemtoReg = 0` to route ALU result back) and advances sequentially (`Branch = 0`, `Jump = 0`).

| Instruction | `RegDst` | `Jump` | `Branch` | `MemRead` | `MemtoReg` | `ALUOp1` | `ALUOp0` | `MemWrite` | `ALUSrc` | `RegWrite` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `j` | `X` | `1` | `X` | `0` | `X` | `X` | `X` | `0` | `X` | `0` |
| `addi` | `0` | `0` | `0` | `0` | `0` | `0` | `0` | `0` | `1` | `1` |

**Check.** Compare `addi` with `lw`: both write `rt` (`RegDst = 0`, `RegWrite = 1`) and add `rs + imm` (`ALUSrc = 1`, `ALUOp = 00`). Only the memory stage differs (`addi` sets `MemRead = 0, MemtoReg = 0`, whereas `lw` sets `MemRead = 1, MemtoReg = 1`). For `j`, verify that no non-PC state can change because `RegWrite = 0` and `MemWrite = 0`.

**Answer.** (a) `j`: `Jump = 1`, `MemRead = 0`, `MemWrite = 0`, `RegWrite = 0`, and all six remaining signals `X`. (b) `addi`: `ALUSrc = 1`, `RegWrite = 1`, and all eight remaining signals `0`.
:::

{slides:L13-10,L13-12,L13-13,L13-14}

:::question Explaining don't-cares and diagnosing a stuck-at-0 ALUSrc fault {#l13-q-dont-cares-and-faults}
- **(a)** Explain why `RegDst` and `MemtoReg` are `X` for `sw` and `beq`, whereas `MemWrite` and `RegWrite` must be explicitly `0` for `beq`.
- **(b)** Suppose a wiring fault forces `ALUSrc = 0` permanently on the single-cycle datapath. Which instructions in `{add, lw, sw, beq, j}` still execute correctly, which fail, and what wrong ALU computation do the failing instructions perform?
:::

:::solution
**Answer.** (a) `RegWrite = 0` blocks the Register File from writing, making `RegDst` and `MemtoReg` harmless don't-cares, whereas letting `MemWrite` or `RegWrite` float to `1` would corrupt memory or registers. (b) `add`, `beq`, and `j` still work; `lw` and `sw` fail because the ALU adds `rs + rt` instead of `rs + sign-extended offset`.

**Why.**

1. **Why `RegDst` and `MemtoReg` are `X` when `RegWrite = 0`.** `RegDst` only selects the Register File's `Write register` number, and `MemtoReg` only selects its `Write data` value. When `RegWrite = 0`, the Register File ignores both ports at the clock edge, so either `0` or `1` produces identical behaviour.
2. **Why `MemWrite` and `RegWrite` cannot be `X` for `beq`.** Both signals directly enable state writes on the clock edge. If `MemWrite = 1` during `beq`, Data Memory would overwrite the address equal to `$rs - $rt` with `$rt`!
3. **Effect of `ALUSrc` stuck at `0`.**
   - `add` and `beq` both require `ALUSrc = 0` (reading `rt` into the second ALU input), and `j` ignores the ALU (`ALUSrc = X`), so all three continue working normally.
   - `lw` and `sw` both require `ALUSrc = 1` to feed the sign-extended 16-bit offset into the ALU. With `ALUSrc` stuck at `0`, the ALU receives register `$rt` (`Read data 2`) instead of the offset, so both `lw` and `sw` access the wrong memory address `$rs + $rt`!

**Common wrong answer.** "Only `lw` fails because `sw` does not write to a register." Both `lw` and `sw` rely on `ALUSrc = 1` to compute the effective memory address `base + offset`, so `sw` writes to the wrong memory location too.
:::

{slides:L13-17}

:::question Extending the Main Control PLA for addi {#l13-q-pla-equations}
Refer to the Main Control PLA on [Slide 17](#slide:L13-17) ({{fig:l13-main-control-pla}}).

- **(a)** Write the Boolean sum-of-products equations for `ALUSrc` and `RegWrite` in terms of the four product terms (`R-format`, `lw`, `sw`, `beq`) and expand `lw` into `Op5` through `Op0`.
- **(b)** To add `addi` (`opcode = 8 = 001000`) to this PLA, write its new 6-bit AND minterm and list every output line in the OR plane that needs a new tap from the `addi` column.
:::

:::solution
**Given.** Slide 17 PLA with inputs `Op5..Op0`, product terms `R-format`, `lw` (`100011`), `sw` (`101011`), `beq` (`000100`), and new instruction `addi` (`001000`).

**Find.** (a) Equations for `ALUSrc`, `RegWrite`, and `lw`. (b) New AND minterm and OR-plane taps for `addi`.

**Method.** Read the OR-plane dots in {{fig:l13-main-control-pla}} and add a fifth column for `addi` matching the control row derived earlier (`ALUSrc = 1`, `RegWrite = 1`, all other signals `0`).

**(a) Existing PLA equations.**

1. **OR-plane equations.** `ALUSrc` $= \text{lw} + \text{sw}$, and `RegWrite` $= \text{R-format} + \text{lw}$.
2. **Expanded `lw` minterm (`35 = 100011`).** $\text{lw} = \text{Op5} \cdot \overline{\text{Op4}} \cdot \overline{\text{Op3}} \cdot \overline{\text{Op2}} \cdot \text{Op1} \cdot \text{Op0}$.

**(b) Adding `addi` (`8 = 001000`) to the PLA.**

1. **New AND minterm.** Only `Op3` is `1` in `001000`, so $\text{addi} = \overline{\text{Op5}} \cdot \overline{\text{Op4}} \cdot \text{Op3} \cdot \overline{\text{Op2}} \cdot \overline{\text{Op1}} \cdot \overline{\text{Op0}}$.
2. **New OR-plane taps.** Among the nine outputs, `addi` asserts only **`ALUSrc`** and **`RegWrite`** (setting `RegDst = 0`, `MemtoReg = 0`, `MemRead = 0`, `MemWrite = 0`, `Branch = 0`, `ALUOp = 00`).
3. **Updated OR gates.** `ALUSrc` $= \text{lw} + \text{sw} + \text{addi}$, and `RegWrite` $= \text{R-format} + \text{lw} + \text{addi}$.

**Check.** Verify `addi` opcode in decimal: $2^3 = 8 = 001000_2$. Verify no other PLA output fires for `addi`: `RegDst = 0` selects `rt`, `ALUOp = 00` selects `add`, and `MemtoReg = 0` routes the ALU sum to `Write data`.

**Answer.** (a) `ALUSrc = lw + sw`, `RegWrite = R-format + lw`, $\text{lw} = \text{Op5}\cdot\overline{\text{Op4}}\cdot\overline{\text{Op3}}\cdot\overline{\text{Op2}}\cdot\text{Op1}\cdot\text{Op0}$. (b) $\text{addi} = \overline{\text{Op5}}\cdot\overline{\text{Op4}}\cdot\text{Op3}\cdot\overline{\text{Op2}}\cdot\overline{\text{Op1}}\cdot\overline{\text{Op0}}$; add taps only to **`ALUSrc`** and **`RegWrite`**.
:::

{slides:L13-15,L13-16}

:::question Tracing jump target bits and crossing a 256 MB boundary {#l13-q-jump-target-wire}
Trace the jump-target hardware in {{fig:l13-datapath-jump}} on two concrete cases:

- **(a)** An instruction `j` sits at `PC = 0x1000 00FC` with 26-bit target field `Instruction[25:0] = 0x010 0020`. Find `PC + 4`, the 28-bit shifted field, and the final 32-bit `Jump address` entering the Jump multiplexer.
- **(b)** Now suppose `j` sits at `PC = 0x0FFF FFFC` with `Instruction[25:0] = 0x000 0010`. What 32-bit `Jump address` does the hardware produce, and why do its top 4 bits differ from `PC[31:28]`?
:::

:::solution
**Given.** Jump target construction `Jump address = { (PC + 4)[31:28], Instruction[25:0], 2'b00 }` for two `(PC, target)` pairs.

**Find.** (a) `PC + 4`, shifted 28-bit value, and 32-bit jump target. (b) 32-bit jump target at `0x0FFF FFFC` and why its top nibble changes.

**Method.** Add `4` to `PC`, take bits `31:28`, multiply the 26-bit field by `4` (left shift 2 bits), and concatenate.

**(a) `PC = 0x1000 00FC`, `Instruction[25:0] = 0x010 0020`.**

1. **Compute `PC + 4`.** `0x1000 00FC + 0x4` $= \mathbf{\texttt{0x1000 0100}}$. Its top 4 bits are `PC+4[31:28] = 0x1` (`0001`).
2. **Shift `Instruction[25:0]` left by 2 bits.** Multiplying each hex digit by `4`: `0x010 0020 << 2` $= \mathbf{\texttt{0x0400 0080}}$ (28 bits: `0x400 0080`).
3. **Concatenate.** Combine `0x1` with 28-bit `0x400 0080` $\to$ **`0x1400 0080`**.

**(b) `PC = 0x0FFF FFFC`, `Instruction[25:0] = 0x000 0010`.**

1. **Compute `PC + 4`.** `0x0FFF FFFC + 0x4` $= \mathbf{\texttt{0x1000 0000}}$. Its top 4 bits are `PC+4[31:28] = 0x1` (not `0x0`!).
2. **Shift `Instruction[25:0]` left by 2 bits.** `0x000 0010 << 2` $= \mathbf{\texttt{0x0000 0040}}$ (28 bits: `0x000 0040`).
3. **Concatenate and explain.** Combining `0x1` with `0x000 0040` yields **`0x1000 0040`**. Hardware concatenates the top 4 bits of **`PC + 4`** rather than `PC`! Because `0x0FFF FFFC` is the final word of the `0x0...` 256 megabyte (MB) region, adding `4` carries into bit 28 and flips the top nibble from `0x0` to `0x1`.

**Check.** In (a), divide lower 28 bits `0x0400 0080` by `4`: `0x0100 0020`, matching `Instruction[25:0]`, and verify bottom two bits are `00` (word-aligned). In (b), `0x0FFF FFFC` ends in `C` (`12`), and `12 + 4 = 16` carries through all six `F` digits into bit 28.

**Answer.** (a) `PC + 4 = 0x1000 0100`, shifted field `0x400 0080`, target **`0x1400 0080`**. (b) Target **`0x1000 0040`** because adding `4` to `0x0FFF FFFC` carries into `PC+4[31:28]`, changing `0x0` to `0x1`.
:::

## Tracing Execution in a Single Clock Cycle {slides:L13-18} {#l13-execution-traces}

To see how signals actually flow through the controlled datapath, [Slides 18 to 26](#slide:L13-18) trace three complete instructions: `add $t1, $t2, $t3`, `lw $t1, offset($t2)`, and `beq $t1, $t2, offset`.

### R-Type Flow and Purely Combinational Cycles {slides:L13-18} {#l13-rtype-trace}

[Slides 18 to 21](#slide:L13-18) break `add $t1, $t2, $t3` into four conceptual steps:

- **Step 1 ([Slide 18](#slide:L13-18)):** Fetch the instruction at `PC` from Instruction Memory and compute `PC + 4`.

{slides:L13-19}

- **Step 2 ([Slide 19](#slide:L13-19)):** Read both source registers `$t2` (`rs`) and `$t3` (`rt`) from the Register File while Main Control sets `ALUOp = 10`, `RegDst = 1`, `ALUSrc = 0`, `MemtoReg = 0`, and `RegWrite = 1`.

{slides:L13-20}

- **Step 3 ([Slide 20](#slide:L13-20)):** ALU Control decodes `funct = 100000` into `010`, and the ALU computes `$t2 + $t3`.

{slides:L13-21}

- **Step 4 ([Slide 21](#slide:L13-21)):** Bypass Data Memory through `MemtoReg = 0` and route the sum to `Write data`, while `RegDst = 1` selects destination `$t1` (`rd`).

{slides:L13-22}

[Slide 22](#slide:L13-22) pauses to underline the single most important concept in single-cycle design. **The steps are not really distinct because every instruction completes in one clock cycle.** They merely describe the order in which electrical signals ripple through combinational gates! Nothing is stored between Step 1, Step 2, Step 3, and Step 4. The machine begins the cycle in one stable state, lets signals propagate purely combinationally across the whole datapath, and latches the new `PC` and new register value together on the closing clock edge.

{{fig:l13-rtype-flow}} illustrates this continuous combinational flow across one single-cycle clock period.

:::diagram l13-rtype-flow
Combinational signal flow of add \$t1, \$t2, \$t3 across one single-cycle clock period (Slides 18 to 22): four conceptual stages ripple continuously, while state updates happen only at the next clock edge.
:::

:::explain
Trace left to right between the two red dashed clock edges. The four coloured boxes (Fetch in blue, Decode in green, Execute in amber, Write-back in purple) execute back-to-back as combinational logic with no latches between them, so both `PC + 4` and `$t1` update simultaneously at clock edge $t + 1$.
:::

### Load (`lw`) and Branch (`beq`) Flow {slides:L13-23} {#l13-lw-beq-trace}

[Slides 23 and 24](#slide:L13-23) trace `lw $t1, offset($t2)` through five serial stages:
1. Fetch instruction and compute `PC + 4`.
2. Read base register `$t2` (`Instruction[25:21]`).
3. Add `$t2` and sign-extended `Instruction[15:0]` in the ALU (`ALUSrc = 1`, `ALUOp = 00`).
4. Read the word from Data Memory at the ALU sum (`MemRead = 1`).
5. Write the memory word into `$t1` (`Instruction[20:16]`, selected by `RegDst = 0`, `MemtoReg = 1`, `RegWrite = 1`).

{slides:L13-24}

Because every single one of those five blocks waits for the previous block's output, `lw` forms the **longest integer critical path** in the single-cycle processor!

{slides:L13-25}

[Slides 25 and 26](#slide:L13-25) trace `beq $t1, $t2, offset` through four stages, where Step 3 runs **two adders in parallel**:
1. Fetch instruction and compute `PC + 4`.
2. Read both `$t1` and `$t2` from the Register File.
3. Simultaneously, the main ALU subtracts `$t1 - $t2` (`ALUOp = 01`) to compute `Zero`, while the dedicated Branch Adder computes `(PC + 4) + (sign-extended offset << 2)`.
4. `PCSrc = Branch AND Zero` selects either `PC + 4` or the branch target to latch into `PC`.

{slides:L13-26}

{{fig:l13-lw-beq-flow}} compares the 5-step serial 8 ns path of `lw` against the parallel 4-step 5 ns path of `beq`.

:::diagram l13-lw-beq-flow
Active datapath flow for lw \$t1, offset(\$t2) (five serial steps, critical path, top) versus beq \$t1, \$t2, offset (parallel ALU subtraction and branch-target addition, bottom).
:::

:::explain
Compare the top and bottom chains left to right. In the top row, `lw` must wait serially through blue Fetch, blue Reg Read, green ALU Add, amber Data Mem, and purple Reg Write (8 ns total). In the bottom row, `beq` skips Data Memory and Register Write completely, running red Main ALU subtract and green Branch Adder in parallel before purple `PCSrc` selection (5 ns total).
:::

## Single-Cycle Performance Problems: Fixed vs Variable Clock {slides:L13-27} {#l13-single-cycle-problems}

Every single-cycle design executes one instruction per cycle, so its **Cycles Per Instruction (CPI)** equals $1$ ([Slide 27](#slide:L13-27)). Yet [Slide 27](#slide:L13-27) exposes two fatal flaws of a fixed-period single-cycle design:

1. **Waste of time (worst-case clock period).** Because every instruction shares the same fixed clock period, the cycle time must match the **longest instruction path** (`lw` in an integer-only processor, or a slow floating-point instruction if a **Floating-Point Unit (FPU)** is added). Every shorter instruction sits idle for the remainder of the cycle!
2. **Waste of hardware and chip area.** No functional unit can be used twice inside one clock cycle. That forces the single-cycle datapath to duplicate both memories (Instruction Memory and Data Memory) and adders: a main ALU, a `PC + 4` adder, and a Branch Adder.

### Fixed-Period versus Variable-Period Clock Analysis {slides:L13-28} {#l13-fixed-vs-variable}

[Slides 28 and 29](#slide:L13-28) quantify how severely a slow **floating-point (FP)** instruction drags down a fixed-period single-cycle machine. Assume an extended single-cycle machine with an FPU and the following unit delays ([Slide 28](#slide:L13-28)):
- **Memory (instruction or data):** $2\text{ ns}$
- **ALU and adders:** $2\text{ ns}$
- **Register file access (read or write):** $1\text{ ns}$
- **FPU add/subtract:** $8\text{ ns}$
- **FPU multiply/divide:** $16\text{ ns}$
- **Multiplexers, control, PC, sign extension, wires:** $0\text{ ns}$ (idealized)

{slides:L13-29}

:::example Comparing fixed-period and variable-period single-cycle clocks (Slides 28 and 29) {#l13-ex-fixed-vs-var}
**Given.** The functional unit delays and instruction mix on [Slide 28](#slide:L13-28): loads $31\%$, stores $21\%$, R-format $27\%$, branches $5\%$, jumps $2\%$, FP add/sub $7\%$, FP mul/div $7\%$.

**Find.** (a) Total path delay of each instruction class and the fixed-period clock cycle. (b) Average cycle time of an ideal variable-period clock and its speedup over the fixed-period clock.

**Method.** Sum the active units along each instruction's critical path (note that `PC + 4` and Branch Adder overlap with slower stages), take the maximum for the fixed clock, and compute the weighted average for the variable clock.

1. **Compute each class delay (matching [Slide 29](#slide:L13-29)).**
   - `lw`: $2 + 1 + 2 + 2 + 1 = 8\text{ ns}$; `sw`: $2 + 1 + 2 + 2 = 7\text{ ns}$.
   - R-format: $2 + 1 + 2 + 1 = 6\text{ ns}$; `beq`: $2 + 1 + 2 = 5\text{ ns}$; `j`: $2\text{ ns}$.
   - FP mul/div: $2 + 1 + 16 + 1 = 20\text{ ns}$; FP add/sub: $2 + 1 + 8 + 1 = 12\text{ ns}$.

| Instruction class | Active path sum (ns) | Mix | Weighted term (ns) |
| :- | :-: | :-: | :-: |
| Load word (`lw`) | $2 + 1 + 2 + 2 + 1 = 8$ | $31\%$ | $8 \times 0.31 = 2.48$ |
| Store word (`sw`) | $2 + 1 + 2 + 2 = 7$ | $21\%$ | $7 \times 0.21 = 1.47$ |
| R-format | $2 + 1 + 2 + 1 = 6$ | $27\%$ | $6 \times 0.27 = 1.62$ |
| Branch (`beq`) | $2 + 1 + 2 = 5$ | $5\%$ | $5 \times 0.05 = 0.25$ |
| Jump (`j`) | $2$ | $2\%$ | $2 \times 0.02 = 0.04$ |
| FP mul/div | $2 + 1 + 16 + 1 = 20$ | $7\%$ | $20 \times 0.07 = 1.40$ |
| FP add/sub | $2 + 1 + 8 + 1 = 12$ | $7\%$ | $12 \times 0.07 = 0.84$ |

2. **Fixed-period clock.** Must accommodate the slowest class (`FP mul/div`): $T_{\text{fixed}} = \mathbf{20\text{ ns}}$.
3. **Variable-period average clock.** Sum all seven weighted terms:
   - Integer classes: $2.48 + 1.47 + 1.62 + 0.25 + 0.04 = 5.86\text{ ns}$.
   - Floating-point classes: $1.40 + 0.84 = 2.24\text{ ns}$.
   - Total average period: $5.86 + 2.24 = \mathbf{8.10\text{ ns}}$.
4. **Performance ratio (equal Instruction Count (IC) and $\text{CPI} = 1$).**
   - $\text{Performance}_{\text{var}} / \text{Performance}_{\text{fixed}} = T_{\text{fixed}} / T_{\text{var}} = 20 / 8.10 \approx \mathbf{2.47}$.

**Check.** First verify the mix percentages sum to $100\%$: $31 + 21 + 27 + 5 + 2 + 7 + 7 = 100\%$. Second, $86\%$ of instructions are integer with average $5.86 / 0.86 \approx 6.81\text{ ns}$, so adding $14\%$ of slower FP instructions ($12$ and $20\text{ ns}$) MUST pull the overall average strictly above $7\text{ ns}$, confirming $8.10\text{ ns}$ and disproving Slide 29's printed `7.0 ns`.

**Answer.** Fixed clock: **$20\text{ ns}$**. Corrected variable-clock average: **$8.10\text{ ns}$**, making the ideal variable-clock machine **$2.47\times$ faster** than the fixed-clock machine.
:::

:::pitfall Slide 29 arithmetic erratum (7.0 ns versus 8.10 ns) {#l13-erratum-slide29}
- **What Slide 29 prints:** `8 x 31% + 7 x 21% + 6 x 27% + 5 x 5% + 2 x 2% + 20 x 7% + 12 x 7% = 7.0 ns`, followed by `20 / 7 = 2.9`.
- **What is correct:** Evaluating Slide 29's exact expression gives $2.48 + 1.47 + 1.62 + 0.25 + 0.04 + 1.40 + 0.84 = \mathbf{8.10\text{ ns}}$, and the performance ratio is $20 / 8.10 = \mathbf{2.47}$. Because the mix adds to $100\%$ with no ambiguity, `7.0 ns` and `2.9` are arithmetic slips on the slide; always use the exact sum `8.10 ns` and `2.47` when showing your work.
:::

:::widget datapath-timing preset=l13-28
Inspect the corrected 8.10 ns average and 2.47x ratio for Slide 28's FPU machine. Then change FP multiply unit from 16 to 10, or untick the FP classes, to see how strongly the longest path sets the fixed clock.
:::

{{fig:l13-fixed-vs-variable}} visualizes the wasted idle gaps of the fixed 20 ns clock against an ideal variable-period clock on four sample instructions.

:::diagram l13-fixed-vs-variable
Fixed-period single-cycle clock (20 ns per instruction) versus ideal variable-period clock (each instruction finishes in its own path delay, averaging 8.10 ns for the Slide 28 mix).
:::

:::explain
Compare the top and middle timelines across the same four instructions (`lw`, `R`, `j`, `FP mul`). On the top fixed 20 ns clock, dashed red blocks show huge wasted idle periods (`12 ns`, `14 ns`, `18 ns`), stretching four instructions to `80 ns`. On the middle ideal variable clock, those four instructions finish back-to-back in `36 ns`, saving `44 ns`; the bottom cards list all seven Slide 29 class delays and weights.
:::

### Looking Ahead: The Multicycle Solution {slides:L13-30} {#l13-multicycle-motivation}

[Slide 30](#slide:L13-30) asks how to fix the single-cycle bottleneck without building an impractical variable-speed clock (which is technically infeasible in real synchronous silicon):

- **Use a much shorter fixed clock cycle** (matching the delay of a single functional unit such as memory or the ALU).
- **Break each instruction into small steps**, letting shorter instructions (`j`, `beq`) finish in fewer clock cycles and longer instructions (`lw`, FP multiply) take more cycles.
- **Reuse functional units across steps** (one memory for both instructions and data, one ALU for `PC + 4`, branch targets, and data operations), eliminating hardware duplication.

That design is the **multicycle approach**, which is the subject of Lectures 14 and 15 (Slide 30 prints `"multicyle approach!"`, a spelling typo for `"multicycle"`).

{slides:L13-28,L13-29}

:::question Fixed versus variable clock on an integer-only single-cycle machine {#l13-q-fixed-vs-var-integer}
An integer-only single-cycle MIPS processor has these delays: Memory $200\text{ ps}$, ALU and adders $100\text{ ps}$, Register File (read or write) $50\text{ ps}$, and all other units $0\text{ ps}$. A benchmark runs $25\%$ `lw`, $10\%$ `sw`, $45\%$ R-format, $15\%$ `beq`, and $5\%$ `j`.

- **(a)** Compute the delay of each of the five instruction classes and the fixed-period clock cycle.
- **(b)** Compute the average cycle time of an ideal variable-period clock and its speedup over the fixed-period clock.
:::

:::solution
**Given.** Unit delays: IMem/DMem $= 200\text{ ps}$, ALU $= 100\text{ ps}$, Reg read/write $= 50\text{ ps}$; mix: $25\%$ `lw`, $10\%$ `sw`, $45\%$ R-format, $15\%$ `beq`, $5\%$ `j`.

**Find.** (a) Per-class delays and fixed clock period. (b) Variable-period average and speedup over fixed clock.

**Method.** Sum active serial stages for each integer class, take the maximum for fixed clock, and compute the mix-weighted average for variable clock.

**(a) Class delays and fixed clock period.**

1. **`lw`:** IMem $+$ Reg Read $+$ ALU $+$ DMem $+$ Reg Write $= 200 + 50 + 100 + 200 + 50 = \mathbf{600\text{ ps}}$.
2. **`sw`:** IMem $+$ Reg Read $+$ ALU $+$ DMem $= 200 + 50 + 100 + 200 = \mathbf{550\text{ ps}}$.
3. **R-format:** IMem $+$ Reg Read $+$ ALU $+$ Reg Write $= 200 + 50 + 100 + 50 = \mathbf{400\text{ ps}}$.
4. **`beq`:** IMem $+$ Reg Read $+$ ALU $= 200 + 50 + 100 = \mathbf{350\text{ ps}}$.
5. **`j`:** IMem only $= \mathbf{200\text{ ps}}$.
6. **Fixed-period clock:** Longest path (`lw`) $= \mathbf{600\text{ ps}}$.

**(b) Variable-period average and speedup.**

1. **Weighted contributions.**
   - `lw`: $600 \times 0.25 = 150.0\text{ ps}$, `sw`: $550 \times 0.10 = 55.0\text{ ps}$.
   - R-format: $400 \times 0.45 = 180.0\text{ ps}$, `beq`: $350 \times 0.15 = 52.5\text{ ps}$.
   - `j`: $200 \times 0.05 = 10.0\text{ ps}$.
2. **Average variable period.** $150.0 + 55.0 + 180.0 + 52.5 + 10.0 = \mathbf{447.5\text{ ps}}$.
3. **Speedup.** $T_{\text{fixed}} / T_{\text{var}} = 600 / 447.5 \approx \mathbf{1.34}$.

**Check.** Verify mix sum: $25 + 10 + 45 + 15 + 5 = 100\%$. Because the dominant class (`R-format`, $45\%$) takes $400\text{ ps}$ and $35\%$ of instructions (`lw` + `sw`) take $550$ to $600\text{ ps}$, the average must lie slightly above $400\text{ ps}$, matching $447.5\text{ ps}$! Notice also how much smaller the gap (`1.34x`) is without slow FP units (`2.47x`).

**Answer.** (a) Delays: `lw` $600$, `sw` $550$, R-format $400$, `beq` $350$, `j` $200\text{ ps}$; fixed clock **$600\text{ ps}$**. (b) Variable average **$447.5\text{ ps}$**; speedup **$1.34\times$**.
:::

{slides:L13-28,L13-29,L13-30}

:::question Impact of speeding up the FPU multiplier on fixed vs variable clocks {#l13-q-fpu-upgrade}
Return to the Slide 28 machine (corrected baseline: fixed clock $20\text{ ns}$, variable average $8.10\text{ ns}$). An engineer redesigns the FPU multiplier to cut its delay from $16\text{ ns}$ down to $10\text{ ns}$, leaving every other unit delay and the instruction mix unchanged.

- **(a)** Compute the new fixed-period clock and its speedup over the original $20\text{ ns}$ fixed-clock machine.
- **(b)** Compute the new variable-period average clock and its speedup over the original $8.10\text{ ns}$ variable-clock machine.
- **(c)** Explain why optimizing a class that makes up only $7\%$ of instructions speeds up the fixed-clock design dramatically while barely helping the variable-clock design.
:::

:::solution
**Given.** Slide 28 machine with `FPU mul` reduced from $16\text{ ns}$ to $10\text{ ns}$ (saving $6\text{ ns}$ on the $7\%$ `FP mul/div` class).

**Find.** (a) New fixed clock and speedup. (b) New variable average and speedup. (c) Reason for the dramatic contrast.

**Method.** Recompute the `FP mul/div` path time, check whether it is still the longest path, and subtract the weighted saving from $8.10\text{ ns}$.

**(a) Fixed-period machine.**

1. **New `FP mul/div` delay.** IMem ($2$) $+$ Reg Read ($1$) $+$ FPU mul ($10$) $+$ Reg Write ($1$) $= \mathbf{14\text{ ns}}$.
2. **New fixed clock.** Because $14\text{ ns}$ still exceeds `FP add/sub` ($12\text{ ns}$) and `lw` ($8\text{ ns}$), the new fixed clock is **$14\text{ ns}$**.
3. **Fixed-clock speedup.** $20 / 14 \approx \mathbf{1.43\times}$ faster.

**(b) Variable-period machine.**

1. **Weighted time saved.** $6\text{ ns}$ saved on $7\%$ of instructions: $6 \times 0.07 = 0.42\text{ ns}$.
2. **New variable average.** $8.10 - 0.42 = \mathbf{7.68\text{ ns}}$.
3. **Variable-clock speedup.** $8.10 / 7.68 \approx \mathbf{1.05\times}$ faster (only a $5.5\%$ gain!).

**(c) Why the two machines react so differently.**

- On the **fixed-clock** single-cycle machine, `FP mul/div` sets the clock period for **100%** of instructions, so trimming $6\text{ ns}$ off `FP mul/div` trims $6\text{ ns}$ off every single instruction!
- On the **variable-clock** machine, Amdahl's Law applies directly: trimming $6\text{ ns}$ off a $7\%$ class saves time only during those $7\%$ of instructions, yielding just $0.42\text{ ns}$ on average.

**Check.** Recompute the new variable average from scratch: $5.86\text{ ns}$ (integer classes) $+ 14 \times 0.07 + 12 \times 0.07 = 5.86 + 0.98 + 0.84 = 7.68\text{ ns}$, matching $8.10 - 0.42 = 7.68\text{ ns}$. Also verify the new ratio $14 / 7.68 \approx 1.82\times$ (down from $2.47\times$).

**Answer.** (a) New fixed clock is **$14\text{ ns}$**, a **$1.43\times$** speedup. (b) New variable average is **$7.68\text{ ns}$**, a **$1.05\times$** speedup. (c) On a fixed clock, the rarest worst-case class slows every instruction, whereas on a variable clock it affects only its own $7\%$ share.
:::

## Quick Revision: Single Cycle Control Unit {slides:none} {#l13-rev-control}

:::recap ALU Control, Main Control, Jump, PLA, and Single-Cycle Timing {#l13-rev-control-card}
| Topic | Key rule or value | Where |
| :- | :- | :- |
| 3-bit ALU control codes | ==`000` AND, `001` OR, `010` add, `110` sub, `111` slt== | [Two-level ALU control](#l13-alu-control) |
| 2-bit `ALUOp` encoding | ==`00` = add (`lw`/`sw`), `01` = sub (`beq`), `10` = decode `funct` (R-type)== | [Two-level ALU control](#l13-alu-control) |
| ALU Control gate equations | ==`Op2 = ALUOp0 + ALUOp1.F1`, `Op1 = ~ALUOp1 + ~F2`, `Op0 = ALUOp1.(F3 + F0)`== | [ALU Control gates](#l13-alu-control-gates) |
| Branch next-PC gate | ==`PCSrc = Branch AND Zero` (cannot come from opcode alone)== | [Datapath with control](#l13-datapath-with-control) |
| Main Control don't-cares | ==`RegDst = X` and `MemtoReg = X` whenever `RegWrite = 0` (`sw`, `beq`)== | [Main Control table](#l13-main-control-table) |
| Jump target hardware (`j`) | ==`{ (PC+4)[31:28], Instruction[25:0], 00 }` routed via `Jump` mux== | [Jump extension](#l13-jump-extension) |
| Main Control PLA OR gates | ==Only `ALUSrc = lw + sw` and `RegWrite = R-format + lw` need OR gates== | [Main Control PLA](#l13-main-control-pla) |
| Single-cycle nature | ==Purely combinational within 1 cycle; state updates only on clock edge== | [R-type trace](#l13-rtype-trace) |
| Slide 28/29 timing (corrected) | ==Fixed `20 ns` (`FP mul`); variable avg `8.10 ns` (`2.47x`, not Slide 29's `7.0 ns`/`2.9`)== | [Fixed vs variable clock](#l13-fixed-vs-variable) |
| Why move to multicycle | ==Fixed clock wastes time on short paths and duplicates memory/adders== | [Multicycle motivation](#l13-multicycle-motivation) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| ALUOp | ALUOp1; ALUOp0 | #l13-alu-control | Two-bit control signal from Main Control telling ALU Control to add (`00`), subtract (`01`), or decode R-type `funct` (`10`). |
| ALU Control | ALU controller | #l13-alu-control | Second-level combinational block that combines 2-bit `ALUOp` and `funct` bits `F3..F0` into the 3-bit ALU operation code. |
| Main Control | Main Controller | #l13-main-control | Combinational block reading `Instruction[31:26]` (`opcode`) to drive datapath multiplexers, memory/register writes, `Branch`, `Jump`, and `ALUOp`. |
| RegDst | | #l13-datapath-with-control | Main Control multiplexer signal selecting the Register File write port: `0` picks `rt [20:16]` (`lw`), `1` picks `rd [15:11]` (R-type). |
| RegWrite | | #l13-datapath-with-control | Main Control enable allowing the Register File to write `Write data` into `Write register` on the closing clock edge. |
| MemRead | | #l13-datapath-with-control | Main Control enable telling Data Memory to read the word at `Address` (`1` for `lw`, `0` otherwise). |
| MemWrite | | #l13-datapath-with-control | Main Control enable telling Data Memory to write `Write data` at `Address` on the clock edge (`1` for `sw`, `0` otherwise). |
| Branch | | #l13-datapath-with-control | Main Control signal (`1` for `beq`) ANDed with the ALU `Zero` flag to form `PCSrc`. |
| Programmable Logic Array | PLA | #l13-main-control-pla | Structured sum-of-products logic array (AND plane feeding OR plane) used to implement the Main Control truth table cleanly. |
| don't-care | don't-cares | #l13-alu-control-table | Input or output entry marked `X` whose value cannot affect correctness, allowing hardware logic minimization. |
| variable-period clock | | #l13-fixed-vs-variable | Idealized single-cycle clock whose cycle length shrinks to each instruction class's path delay; technically infeasible in hardware. |
| sum-of-products | | | hide |
| FPU | | | hide |
| Floating-Point Unit | | | hide |
| PCSrc cannot be set directly from the opcode because the ALU Zero test outcome is required | | | hide |
| The steps are not really distinct because every instruction completes in one clock cycle | | | hide |
| ALUOP2 | | | hide |
| ALUp0 | | | hide |
| longest integer critical path | | | hide |
| destination register | | | hide |
| two adders in parallel | | | hide |
| Waste of time | | | hide |
| Waste of hardware and chip area | | | hide |
| Use a much shorter fixed clock cycle | | | hide |
| Break each instruction into small steps | | | hide |
| Reuse functional units across steps | | | hide |
:::
