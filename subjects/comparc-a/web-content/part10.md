# Pipelined Architecture (slides 33 to 62) {slides:L18-33} {#l18b-pipelined-architecture}

In the first half of the pipelining lecture, we inserted four pipeline registers (`IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`) between the five stages of the single-cycle [MIPS instruction set](#l4-mips-instruction-set) datapath. We also fixed the write-register bug by carrying the 5-bit destination register number forward through `MEM/WB`. Now we visualize multiple overlapping instructions across clock cycles and add stage-by-stage pipeline control.

## Single-Clock-Cycle and Multiple-Clock-Cycle Pipeline Diagrams {slides:L18-33} {#l18b-pipeline-diagrams}

Watching one instruction travel through five stages is straightforward, yet a real pipeline holds up to five different instructions at once. Architects use two complementary views to keep every stage straight: **single-clock-cycle pipeline diagrams** freeze the whole datapath at one cycle, while **multiple-clock-cycle pipeline diagrams** plot all instructions progressing across time.

### Single-Clock-Cycle Walkthrough of a Four-Instruction Sequence {slides:L18-33} {#l18b-single-cycle-diagrams}

[Slide 33](#slide:L18-33) introduces a hazard-free four-instruction sequence to trace across the five stages: Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM) and Write-Back (WB):

```
lw  $t0, 10($t1)
sw  $t3, 20($t4)
add $t5, $t6, $t7
sub $t8, $t9, $t10
```

Because these four instructions read and write disjoint registers, no data hazards or stalls occur. Each instruction enters `IF` one cycle after the previous instruction, taking $5$ cycles to finish.

{slides:L18-34}

In **Clock Cycle 1** ([Slide 34](#slide:L18-34)), `lw` enters `IF`, fetching its instruction from Instruction Memory and latching `PC + 4` plus the instruction into `IF/ID`.

{slides:L18-35}

In **Clock Cycle 2** ([Slide 35](#slide:L18-35)), `lw` advances to `ID` (reading `$t1` and sign-extending `10` into `ID/EX`) while `sw` enters `IF`.

{slides:L18-36}

In **Clock Cycle 3** ([Slide 36](#slide:L18-36)), `lw` reaches `EX` to compute `$t1 + 10` in the Arithmetic Logic Unit (ALU), `sw` enters `ID` to read `$t4`, `$t3` and sign-extend `20`, and `add` enters `IF`. This opening ramp-up while empty stages become occupied is called **pipeline fill**. {{fig:l18b-scc-cycles-1-3}} summarizes Clock Cycles 1 to 3.

:::diagram l18b-scc-cycles-1-3
Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw and add enter the five stages.
:::

:::explain
Read downward from `CC 1` to `CC 3` across the five stages separated by blue vertical pipeline-register bars (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`). Follow amber `lw` moving one stage right each cycle from `IF` to `ID` to `EX`, while red `sw` and blue `add` enter behind it in `CC 2` and `CC 3`.
:::

{slides:L18-37}

In **Clock Cycle 4** ([Slide 37](#slide:L18-37)), all four instructions are inside the pipeline simultaneously: `sub` is in `IF`, `add` is in `ID`, `sw` is in `EX` computing `$t4 + 20`, and `lw` is in `MEM` reading Data Memory at `$t1 + 10`. {{fig:l18b-scc-cycle-4}} shows the active datapath units in Clock Cycle 4.

:::diagram l18b-scc-cycle-4
Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX and lw in MEM.
:::

:::explain
Read left to right across the four active stages in Clock Cycle 4. Violet `sub` reads the right half of `Instr. Mem`, while blue `add` reads the right half of `Reg File` (`$t6`, `$t7`) and sign-extends. Further right, red `sw` computes `$t4 + 20` in the `ALU`, amber `lw` reads the right half of `Data Mem`, and the grey `WB` multiplexor stays idle.
:::

{slides:L18-38}

**Clock Cycle 5** ([Slide 38](#slide:L18-38)) reveals an essential hardware trick. `lw` reaches `WB` and writes its loaded word into `$t0` in the Register File, while `sub` is in `ID` reading `$t9` and `$t10` from that very same Register File! Both succeed in the same clock cycle because the Register File writes in the first half of the cycle, shaded on the **left half**, and reads in the second half, shaded on the **right half**. Meanwhile `sw` writes Data Memory in `MEM` (left half shaded) and `add` computes `$t6 + $t7` in `EX`. {{fig:l18b-scc-cycle-5}} highlights Clock Cycle 5.

:::diagram l18b-scc-cycle-5
Single-clock-cycle datapath snapshot at Clock Cycle 5 from Slide 38: lw writes the left half of the Register File (WB) while sub reads the right half (ID).
:::

:::explain
Look at the `Register File` box in the middle-left: its left half is shaded amber as `lw` writes `$t0` along the bottom amber feedback loop from `MEM/WB`, while its right half is shaded violet as `sub` reads `$t9` and `$t10`. To the right, blue `add` uses the `ALU` and red `sw` writes the left half of `Data Mem`, while `Instr. Mem` is idle.
:::

:::widget pipeline-diagram preset=l18-42 cc=5
Inspect Clock Cycle 5 and then step forward to Clock Cycle 6 to watch lw retire while sub moves into EX and sw finishes its idle WB stage.
:::

{slides:L18-39}

In **Clock Cycle 6** ([Slide 39](#slide:L18-39)), `sub` enters `EX`, `add` passes through `MEM` with no memory access, and `sw` occupies `WB` with no register write.

{slides:L18-40}

In **Clock Cycle 7** ([Slide 40](#slide:L18-40)), `sub` passes through `MEM` while `add` writes `$t5` in `WB`.

{slides:L18-41}

In **Clock Cycle 8** ([Slide 41](#slide:L18-41)), `sub` writes `$t8` in `WB` and the four-instruction sequence completes. Emptying the remaining instructions out of the stages at the end of a sequence is called **pipeline drain**. {{fig:l18b-scc-cycles-6-8}} summarizes Clock Cycles 6 to 8.

:::diagram l18b-scc-cycles-6-8
Single-clock-cycle pipeline drain snapshots for Clock Cycles 6, 7 and 8 from Slides 39 to 41 as sw, add and sub finish write-back.
:::

:::explain
Trace the final three cycles downward from `CC 6` to `CC 8` as the left stages turn grey and idle. Notice red `sw` passing through `WB` as a no-op in `CC 6`, blue `add` finishing `WB` in `CC 7`, and violet `sub` completing the sequence in `CC 8`.
:::

### Multiple-Clock-Cycle Diagrams and Ideal Pipeline Behavior {slides:L18-42} {#l18b-multi-cycle-view}

Drawing eight separate datapath schematics takes too much space for quick analysis. [Slide 42](#slide:L18-42) replaces those eight snapshots with one compact **multiple-clock-cycle pipeline diagram**, where time runs horizontally across columns (`CC 1` to `CC 8`) and instructions stack vertically down rows. Each stage box shows the hardware unit used (`IM`, `REG`, `ALU`, `DM`, `REG`), with right-half shading for a read, left-half shading for a write, and an unshaded box when that stage is idle. {{fig:l18b-multi-cycle-diagram}} redraws [Slide 42](#slide:L18-42).

:::diagram l18b-multi-cycle-diagram
Multiple-clock-cycle pipeline diagram from Slide 42 across CC 1 to CC 8: right-half shading indicates read and left-half shading indicates write.
:::

:::explain
Read down any vertical column to see every active unit in that cycle: in `CC 5`, `lw` writes the left half of violet `REG`, `sw` writes the left half of red `DM`, `add` uses amber `ALU`, and `sub` reads the right half of blue `REG`. Read across any row to trace one instruction from `IM` to `REG`, noting unshaded boxes where `sw` skips `WB` and `add`/`sub` skip `DM`.
:::

:::widget pipeline-diagram preset=l18-42
Click any clock-cycle column from CC 1 to CC 8 to verify which instruction sits in each stage and how 4 instructions finish in 8 cycles.
:::

{slides:L18-43}

[Slide 43](#slide:L18-43) highlights three key architectural lessons from comparing the pipelined design against the multicycle design of [Multicycle Datapath Implementation](#l14-multicycle-datapath-implementation):

1. **Why R-type writes back in Stage 5 (`WB`) instead of Stage 4 (`MEM`):** On the multicycle processor, R-type instructions finished in Cycle 4 because no other instruction shared the register file. In a pipeline, letting an R-type instruction write the register file in Stage 4 while an older `lw` writes in Stage 5 would cause *two* instructions to demand the single register-file write port in the same clock cycle, creating a **structural hazard** (a hardware resource conflict). Keeping every instruction on the same 5-stage schedule ensures at most one instruction writes the register file per cycle.
2. **Essential difference between pipelined and multicycle designs:** Both split execution into 5 steps, yet the pipelined processor keeps separate hardware per stage and inserts **pipeline registers** (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) to decouple all five stages so five instructions run in parallel.
3. **Why an ideal pipeline has Cycles Per Instruction (CPI) $= 1$:** For $N$ hazard-free instructions on a $k$-stage pipeline ($k = 5$), the first instruction takes $5$ cycles and each of the remaining $N - 1$ instructions finishes $1$ cycle later, taking $N + 4$ cycles in total. As $N$ becomes large, **ideal pipeline CPI** $= (N + 4) / N = 1 + 4 / N \to 1$. Slide 43 also notes that jump instructions are left out of this basic control design and are straightforward to add later.

{{fig:l18b-structural-wb-conflict}} illustrates the register-write structural hazard explained on [Slide 43](#slide:L18-43).

:::diagram l18b-structural-wb-conflict
Why R-type writes back in Stage 5 instead of Stage 4 (Slide 43): a 4-stage R-type collides with an earlier lw on the single register-file write port.
:::

:::explain
Compare Panel (a) on the left with Panel (b) on the right. In Panel (a), shortening `add` to 4 stages makes both `lw` and `add` hit red `WB!` simultaneously in `CC 5`, colliding on the single register-file write port. In Panel (b), keeping `add` in an idle grey `MEM` stage during `CC 5` pushes its green `WB` to `CC 6`, eliminating the structural hazard.
:::

:::keyidea One uniform 5-stage length prevents write-port structural hazards {#l18b-uniform-stages-idea}
Every instruction passes through all five pipeline stages in lockstep, even when `sw` ignores `WB` or R-type ignores `MEM`, so no two instructions ever compete for the same hardware unit in the same cycle.
:::

{slides:L18-42}

:::question Drawing a multiple-clock-cycle diagram and reading stage occupancy {#l18b-q-multi-cycle-table}
Consider five independent MIPS instructions entering an ideal 5-stage pipeline one per cycle starting at `CC 1`:

1. `add $s0, $t0, $t1`
2. `lw  $s1, 4($t2)`
3. `sub $s2, $t3, $t4`
4. `sw  $s3, 8($t5)`
5. `or  $s4, $t6, $t7`

- **(a)** Build the multiple-clock-cycle schedule across all cycles until `or` completes `WB`, marking each stage as read (`R`), write (`W`), active ALU (`ALU`) or unused (`idle`), and state the total number of clock cycles required.
- **(b)** List exactly which instruction occupies each of the five stages (`IF`, `ID`, `EX`, `MEM`, `WB`) during `CC 5` and during `CC 6`.
:::

:::solution
**Given.** Five independent instructions (`add`, `lw`, `sub`, `sw`, `or`) entering a 5-stage pipeline starting at `CC 1`, with no hazards or stalls.

**Find.** (a) Complete multiple-clock-cycle table and total cycles. (b) Stage-by-stage instruction occupancy in `CC 5` and `CC 6`.

**Method.** Shift each instruction's 5-stage sequence (`IM`, `REG`, `ALU`, `DM`, `REG`) right by 1 cycle from the previous instruction, and mark `DM` idle for R-type and `WB` idle for `sw`.

**(a) Multiple-clock-cycle schedule (`CC 1` to `CC 9`).**

| Instruction | `CC 1` | `CC 2` | `CC 3` | `CC 4` | `CC 5` | `CC 6` | `CC 7` | `CC 8` | `CC 9` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `add $s0, ...` | `IM(R)` | `REG(R)` | `ALU` | `DM(idle)` | `REG(W)` | | | | |
| `lw $s1, ...` | | `IM(R)` | `REG(R)` | `ALU` | `DM(R)` | `REG(W)` | | | |
| `sub $s2, ...` | | | `IM(R)` | `REG(R)` | `ALU` | `DM(idle)` | `REG(W)` | | |
| `sw $s3, ...` | | | | `IM(R)` | `REG(R)` | `ALU` | `DM(W)` | `REG(idle)` | |
| `or $s4, ...` | | | | | `IM(R)` | `REG(R)` | `ALU` | `DM(idle)` | `REG(W)` |

Total clock cycles $= 5 + 5 - 1 = 10 - 1 = \mathbf{9\text{ cycles}}$.

**(b) Stage occupancy in `CC 5` and `CC 6`.**

1. **During `CC 5`, reading down column `CC 5`:** `IF` holds `or`, `ID` holds `sw`, `EX` holds `sub`, `MEM` holds `lw` reading Data Memory, and `WB` holds `add` writing `$s0`.
2. **During `CC 6`, reading down column `CC 6`:** `IF` is idle as the pipeline drains, `ID` holds `or`, `EX` holds `sw`, `MEM` holds `sub` with `DM` idle, and `WB` holds `lw` writing `$s1`.

**Check.** Verify total cycles via the general formula $N + (k - 1)$ with $N = 5$ instructions and $k = 5$ stages: $5 + 4 = 9$ cycles. Also check `CC 5` register access: `add` writes in the first half while `sw` reads in the second half, with zero conflict.

**Answer.** (a) All five instructions finish in **9 clock cycles**, following the completed schedule.

(b) In **`CC 5`**: `IF = or`, `ID = sw`, `EX = sub`, `MEM = lw`, `WB = add`. In **`CC 6`**: `IF = idle`, `ID = or`, `EX = sw`, `MEM = sub`, `WB = lw`.
:::

{slides:L18-43}

:::question Ideal pipeline cycles and effective CPI as instruction count grows {#l18b-q-ideal-cpi-speedup}
An ideal 5-stage pipeline (no stalls) executes $N$ independent MIPS instructions in $N + 4$ clock cycles.

- **(a)** Compute total clock cycles and effective CPI for $N = 4$, $N = 100$ and $N = 10{,}000$ instructions.
- **(b)** Why is effective CPI equal to $2.0$ for the four-instruction example on [Slide 42](#slide:L18-42), yet [Slide 43](#slide:L18-43) states that an ideal pipeline has CPI $= 1$?
:::

:::solution
**Given.** Ideal 5-stage pipeline completing $N$ independent instructions in $N + 4$ cycles; test counts $N = 4$, $N = 100$ and $N = 10{,}000$.

**Find.** (a) Total cycles and effective CPI for each $N$. (b) Why effective CPI starts at $2.0$ for $N = 4$ and converges to $1.0$.

**Method.** Evaluate $\text{Cycles} = N + 4$ and $\text{CPI} = (N + 4) / N = 1 + 4 / N$ for each $N$.

**(a) Cycles and effective CPI.**

1. **$N = 4$ instructions:** $\text{Cycles} = 4 + 4 = 8\text{ cycles}$; $\text{CPI} = 8 / 4 = \mathbf{2.0}$.
2. **$N = 100$ instructions:** $\text{Cycles} = 100 + 4 = 104\text{ cycles}$; $\text{CPI} = 104 / 100 = \mathbf{1.04}$.
3. **$N = 10{,}000$ instructions:** $\text{Cycles} = 10{,}000 + 4 = 10{,}004\text{ cycles}$; $\text{CPI} = 10{,}004 / 10{,}000 = \mathbf{1.0004}$.

**(b) Why ideal pipeline CPI approaches $1$.**

1. The extra $4$ cycles are the fixed one-time cost of filling the 5-stage pipeline for the first instruction.
2. Once full, the pipeline retires $1$ instruction on every single clock edge; spreading those $4$ fill cycles over $N$ instructions adds $4 / N$ to CPI, which vanishes as $N$ grows large.

**Check.** Recompute $N = 100$ via $1 + 4 / N$: $4 / 100 = 0.04$, and $1 + 0.04 = 1.04$, matching step 2.

**Answer.** (a) Effective CPI is **2.0** over $8$ cycles for $N = 4$, **1.04** over $104$ cycles for $N = 100$, and **1.0004** over $10{,}004$ cycles for $N = 10{,}000$.

(b) The 4-cycle fill overhead dominates a tiny 4-instruction burst, whereas over long programs the pipeline completes one instruction per cycle, approaching CPI $= 1$.
:::

{slides:L18-43}

:::question Register-file sharing and the structural hazard of 4-stage R-type {#l18b-q-structural-regfile}
Consider how the Register File is shared in a 5-stage MIPS pipeline.

- **(a)** In Clock Cycle 5 of [Slide 38](#slide:L18-38), `lw $t0, 10($t1)` writes `$t0` while `sub $t8, $t9, $t10` reads `$t9` and `$t10` in the same cycle. Why does this NOT create a structural hazard?
- **(b)** Suppose an engineer tries to speed up R-type instructions by making them write to the Register File in Stage 4 (`MEM`), while `lw` still writes in Stage 5 (`WB`). Give a two-instruction sequence and exact clock cycle where a structural hazard occurs, and explain what hardware rule is violated.
:::

:::solution
**Given.** A 5-stage MIPS pipeline whose Register File has two read ports and one write port, performing writes in the first half of a cycle and reads in the second half.

**Find.** (a) Why simultaneous `WB` write and `ID` read cause no hazard. (b) Concrete 2-instruction sequence and cycle proving why 4-stage R-type causes a structural hazard.

**Method.** Compare read-port versus write-port usage in the Register File across both scenarios.

**(a) Why `WB` write and `ID` read in CC 5 do not conflict.**

1. The Register File has dedicated read ports used by `ID` in the second half of the cycle, and a separate write port used by `WB` in the first half of the cycle.
2. Because `lw` uses the write port while `sub` uses the read ports in different halves of `CC 5`, there is no resource contention.

**(b) Two-instruction counterexample for 4-stage R-type.**

1. **Sequence:** `lw $t0, 0($s0)` in `CC 1`, immediately followed by `add $t1, $s1, $s2` in `CC 2`.
2. **Collision in `CC 5`:** `lw` reaches Stage 5 (`WB`) in `CC 5` and needs the single Register File write port to write `$t0`. In that exact same `CC 5`, `add` reaches Stage 4 and also needs the single Register File write port to write `$t1`!
3. **Rule violated:** Two instructions request the single write port in the same clock cycle, causing a **structural hazard** (two writes cannot share one write port).

**Check.** Verify the fixed 5-stage timeline in {{fig:l18b-structural-wb-conflict}}: keeping `add` in an idle `MEM` stage during `CC 5` moves `add`'s write to `CC 6`, leaving only one write per cycle.

**Answer.** (a) Simultaneous `WB` write and `ID` read use separate ports in separate halves of the cycle, so no structural hazard occurs.

(b) **`lw` followed immediately by `add`** causes both instructions to request the single Register File write port in **`CC 5`**, violating the one-write-per-port limit.
:::

## Pipeline Control Signals and Control Forwarding {slides:L18-44} {#l18b-pipeline-control}

Each pipeline stage reuses the functional units of the single-cycle datapath, so we reuse the same control signals and pass them down the pipeline beside each instruction's data.

### From Single-Cycle Control to Stage-Grouped Pipeline Control {slides:L18-44} {#l18b-control-grouping}

[Slide 44](#slide:L18-44), [Slide 45](#slide:L18-45) and [Slide 46](#slide:L18-46) recall the single-cycle datapath, the ALU control truth table and the 9 main control lines (`RegDst`, `ALUSrc`, `MemtoReg`, `RegWrite`, `MemRead`, `MemWrite`, `Branch`, `ALUOp1`, `ALUOp0`). Note two minor print typos on [Slide 46](#slide:L18-46): the effect table spells `ALUSrc` as `AlLUSrc`, and the truth-table header spells `ALUOp0` as `ALUp0`.

{slides:L18-45}

Recall from [Slide 45](#slide:L18-45) how `ALUOp` and the 6-bit `funct` field produce the 3-bit ALU operation: `ALUOp = 00` forces `add` (`010`) for `lw` and `sw`, while `ALUOp = 01` forces `sub` (`110`) for `beq`. When `ALUOp = 10`, `funct` selects the R-type operation: `100000` $\to$ `010` (`add`), `100010` $\to$ `110` (`sub`), `100100` $\to$ `000` (`and`), `100101` $\to$ `001` (`or`), and `101010` $\to$ `111` (`slt`).

{slides:L18-46}

[Slide 46](#slide:L18-46) reviews the effect of each control bit when `0` versus `1`. Note that `PCSrc` is computed in `MEM` as `Branch AND Zero` rather than driven directly by Main Control.

{slides:L18-47}

[Slide 47](#slide:L18-47) adapts these single-cycle control lines to the 5-stage pipeline with four immediate simplifications (noting that hazard-detection hardware later overrides the `PC` and `IF/ID` write enables when stalling):

- No separate write signal for `PC`, because `PC` updates every cycle.
- No separate write signals for `IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`, because all pipeline registers clock every cycle.
- No separate read signal for Instruction Memory, because it is read every cycle.
- No separate read signal for the Register File, because it is read every cycle.

{slides:L18-48}

[Slide 48](#slide:L18-48) places those same 9 single-cycle control signals onto the pipelined datapath, revealing that each control signal drives hardware in only one specific stage (`EX`, `MEM` or `WB`). {{fig:l18b-pipeline-control-1}} maps each signal to its stage.

:::diagram l18b-pipeline-control-1
Pipelined datapath with Control I from Slides 47 and 48 showing where each single-cycle control signal acts across the EX, MEM and WB stages.
:::

:::explain
Read across the five shaded stage columns from left to right. Grey `IF` and blue `ID` need no stage control bits because reads and register clocking stay always enabled. Look inside amber `EX` for its 4 control bits (`RegDst`, 2-bit `ALUOp`, `ALUSrc`), inside green `MEM` for its 3 control bits (`Branch`, `MemRead`, `MemWrite`), and inside violet `WB` for its 2 control bits (`RegWrite`, `MemtoReg`), with `RegWrite` looping back across the top to the Register File.
:::

{slides:L18-49}

[Slide 49](#slide:L18-49) therefore groups the 9 control signals into three stage bundles (`EX`, `M` and `WB`) for each instruction class:

| Instruction | `EX`: `RegDst` | `EX`: `ALUOp1` | `EX`: `ALUOp0` | `EX`: `ALUSrc` | `M`: `Branch` | `M`: `MemRead` | `M`: `MemWrite` | `WB`: `RegWrite` | `WB`: `MemtoReg` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| R-format | `1` | `1` | `0` | `0` | `0` | `0` | `0` | `1` | `0` |
| `lw` | `0` | `0` | `0` | `1` | `0` | `1` | `0` | `1` | `1` |
| `sw` | `X` | `0` | `0` | `1` | `0` | `0` | `1` | `0` | `X` |
| `beq` | `X` | `0` | `1` | `0` | `1` | `0` | `0` | `0` | `X` |

{slides:L18-50}

Why can Main Control in `ID` not wire `MemRead` or `RegWrite` straight to `MEM` and `WB`? Because by the time an instruction decoded in `ID` reaches `MEM` two cycles later, or `WB` three cycles later, Main Control is already decoding newer instructions! [Slide 50](#slide:L18-50) solves this cleanly: **pass control signals down the pipeline registers right alongside each instruction's data**, dropping each bundle once its stage consumes it:

- `IF/ID`: **0 control bits** (control is generated during `ID` from `IR[31:26]`).
- `ID/EX`: **9 control bits** (`EX` = 4 bits, `M` = 3 bits, `WB` = 2 bits).
- `EX/MEM`: **5 control bits** (`M` = 3 bits, `WB` = 2 bits; `EX` bits were consumed in `EX`).
- `MEM/WB`: **2 control bits** (`WB` = 2 bits; `M` bits were consumed in `MEM`).

[Slide 50](#slide:L18-50) adds a neat wiring shortcut for the **execution stage** (`EX`). The 6-bit `funct` field needed by `ALU control` already sits in the 6 least significant bits of the 32-bit sign-extended immediate carried inside `ID/EX`, so no extra 6-bit field is needed in `ID/EX`! {{fig:l18b-control-groups-regs}} shows how the three control groups narrow as they travel from `ID/EX` to `MEM/WB`.

:::diagram l18b-control-groups-regs
Grouping control lines by stage and passing them forward through pipeline registers (Slides 49 and 50): 9 bits in ID/EX, 5 in EX/MEM, 2 in MEM/WB.
:::

:::explain
Start at `IF/ID` on the left (0 control bits) feeding the amber `Control` oval in `ID`. Follow all three control groups into `ID/EX`: amber `EX (4)`, green `M (3)` and violet `WB (2)` for 9 bits total. Watch amber `EX` peel off into the `EX` stage while `M` and `WB` continue into `EX/MEM` as 5 bits, and then watch green `M` peel off in `MEM` while only violet `WB` reaches `MEM/WB` as 2 bits.
:::

{slides:L18-51}

[Slide 51](#slide:L18-51) integrates these control fields into the **complete pipelined MIPS datapath with Control II**. Every control wire now emanates directly from the matching pipeline register (`ID/EX` for `EX`, `EX/MEM` for `MEM`, `MEM/WB` for `WB`), ensuring every instruction brings its own control signals to every stage. {{fig:l18b-pipeline-control-2}} redraws [Slide 51](#slide:L18-51).

:::diagram l18b-pipeline-control-2
Complete pipelined MIPS datapath with Control II from Slide 51: control signals emanate from pipeline registers and EX taps IR[5:0] from the sign-extended immediate.
:::

:::explain
Trace each coloured control strip on top of the pipeline registers: amber `EX` on `ID/EX` drives `ALU ctrl` and the `EX` muxes, while green `M` on `EX/MEM` drives `Data Mem` and the branch `AND` gate whose green `PCSrc` wire loops back to `PC`. On the right, violet `WB` on `MEM/WB` drives the write-back `Mux` and loops `RegWrite` back to `Register File`. Notice the blue `imm[5:0] = funct` tap entering the bottom of `ALU ctrl` directly from the sign-extended bus leaving `ID/EX`.
:::

:::keyidea Carry control bits beside data inside the pipeline registers {#l18b-control-pipe-idea}
Main Control decodes every instruction once in `ID`, producing 9 control bits (`EX`, `M`, `WB`). Forwarding those bits through `ID/EX`, `EX/MEM` and `MEM/WB` guarantees that each stage uses the control bits belonging to the instruction currently in that stage.
:::

### Nine-Cycle Pipelined Execution and Control Trace {slides:L18-52} {#l18b-control-trace}

[Slide 52](#slide:L18-52) through [Slide 61](#slide:L18-61) trace a five-instruction sequence across nine clock cycles (`Clock 1` to `Clock 9`), showing the exact `WB`, `M` and `EX` control bit strings and destination register numbers inside every pipeline register.

```
lw  $10, 20($1)
sub $11, $2, $3
and $12, $4, $5
or  $13, $6, $7
add $14, $8, $9
```

Watch for two source-operand print errata in the slides for the third instruction (`and`): [Slide 52](#slide:L18-52) lists it as `and $12, $4, $7`, and [Slide 56](#slide:L18-56)'s top header prints `ID: and $12, $2, $3`. Inside the actual hardware diagrams on [Slide 55](#slide:L18-55) in `IF`, [Slide 56](#slide:L18-56) with wires `4` and `5` into `Registers`, and [Slide 57](#slide:L18-57) with `$4` and `$5` into the `ALU`, the instruction traced is `and $12, $4, $5`.

In the trace, `before<i>` denotes older instructions already in the pipeline before `lw` (shown with zeroed control bits), and `after<i>` denotes newer instructions fetched after `add`. Notice the two bit-string patterns from [Slide 49](#slide:L18-49):

- **`lw` control bundles:** `WB = 11` (`RegWrite=1, MemtoReg=1`), `M = 010` (`Branch=0, MemRead=1, MemWrite=0`), `EX = 0001` (`RegDst=0, ALUOp=00, ALUSrc=1`).
- **R-type (`sub`, `and`, `or`, `add`) control bundles:** `WB = 10` (`RegWrite=1, MemtoReg=0`), `M = 000` (`Branch=0, MemRead=0, MemWrite=0`), `EX = 1100` (`RegDst=1, ALUOp=10, ALUSrc=0`).

Walk through all nine clock cycles:

{slides:L18-53}

- **Clock 1 ([Slide 53](#slide:L18-53)):** `lw $10, 20($1)` enters `IF`; `before<1>` through `before<4>` occupy `ID` to `WB`.

{slides:L18-54}

- **Clock 2 ([Slide 54](#slide:L18-54)):** `sub $11, $2, $3` enters `IF`; `lw` decodes in `ID`, generating `WB = 11`, `M = 010`, `EX = 0001`, reading `$1`, sign-extending `20`, and passing destination candidate `10` (`rt`) into `ID/EX`.

{slides:L18-55}

- **Clock 3 ([Slide 55](#slide:L18-55)):** `and $12, $4, $5` enters `IF`, while `sub` decodes in `ID` with `WB = 10`, `M = 000`, `EX = 1100`, reading `$2`, `$3` and `rd = 11`. Meanwhile `lw` executes in `EX` using `EX = 0001` so `ALUSrc = 1` selects `20` and `RegDst = 0` picks destination `10`, forwarding `WB = 11`, `M = 010` and dest `10` to `EX/MEM`.

{slides:L18-56}

- **Clock 4 ([Slide 56](#slide:L18-56)):** `or $13, $6, $7` enters `IF`, and `and` decodes in `ID` reading `$4`, `$5` and `rd = 12`. Meanwhile `sub` executes in `EX` using `EX = 1100` to compute `$2 - $3` with `RegDst = 1` picking `11`, and `lw` reads Data Memory in `MEM` using `M = 010` (`MemRead = 1`), forwarding `WB = 11` and dest `10` to `MEM/WB`.

{slides:L18-57}

- **Clock 5 ([Slide 57](#slide:L18-57)):** All five instructions are now active: `add $14, $8, $9` is in `IF`, `or` is in `ID` with `rd = 13`, and `and` is in `EX` computing `$4 & $5` with `rd = 12`. In the final two stages, `sub` passes through `MEM` with `M = 000`, `WB = 10` and dest `11`, while `lw` reaches `WB` with `WB = 11`, asserting `RegWrite = 1` and `MemtoReg = 1` to write loaded memory data into `$10`.

{slides:L18-58}

- **Clock 6 ([Slide 58](#slide:L18-58)):** `after<1>` enters `IF`, `add` decodes in `ID` with `rd = 14`, and `or` executes `$6 | $7` in `EX` with `rd = 13`. Meanwhile `and` passes `MEM` with `M = 000` and dest `12`, while `sub` writes its ALU result into `$11` in `WB` with `WB = 10`, asserting `RegWrite = 1` and `MemtoReg = 0`.

{slides:L18-59}

- **Clock 7 ([Slide 59](#slide:L18-59)):** `add` executes `$8 + $9` in `EX` (`rd = 14`); `or` passes `MEM` (`M = 000`, dest `13`); `and` writes `$12` in `WB` (`WB = 10`).

{slides:L18-60}

- **Clock 8 ([Slide 60](#slide:L18-60)):** `add` passes `MEM` (`M = 000`, dest `14`); `or` writes `$13` in `WB` (`WB = 10`).

{slides:L18-61}

- **Clock 9 ([Slide 61](#slide:L18-61)):** `add` writes `$14` in `WB` (`WB = 10`), completing all five instructions in 9 clock cycles!

{{fig:l18b-control-trace-5-seq}} displays this full 9-cycle control trace in one glance.

:::diagram l18b-control-trace-5-seq
Nine-cycle pipelined execution and control trace from Slides 52 to 61 for the five-instruction sequence (lw, sub, and, or, add) showing active stages and control groups.
:::

:::explain
Read across each row to see the exact `EX`, `M` and `WB` bit strings traveling with each instruction: `lw` carries `EX:0001`, `M:010`, `WB:11`, while all four R-type instructions carry `EX:1100`, `M:000`, `WB:10`. Look inside the dashed red rectangle at `CC 5` to confirm all five instructions overlap simultaneously with four different destination registers (`10`, `11`, `12`, `13`) in flight.
:::

:::pitfall Two mistakes when tracing pipelined control registers {#l18b-control-pitfalls}
- **Confusing the stage that *generates* a control bit with the stage that *uses* it.** Every control bit is generated during `ID`, yet `RegWrite` and `MemtoReg` are not used until `WB` (three cycles later), which is why they must travel through `ID/EX`, `EX/MEM` and `MEM/WB`.
- **Forgetting that `EX` drops its 4 bits after `EX` and `MEM` drops its 3 bits after `MEM`.** `EX/MEM` never stores `RegDst`, `ALUOp` or `ALUSrc`, and `MEM/WB` stores only the 2 `WB` bits (`RegWrite`, `MemtoReg`).
:::

{slides:L18-50}

:::question Counting control bits across all four pipeline registers {#l18b-q-stage-control-groups}
In the pipelined MIPS datapath with Control II ({{fig:l18b-control-groups-regs}} and {{fig:l18b-pipeline-control-2}}):

- **(a)** List every control signal stored in `IF/ID`, `ID/EX`, `EX/MEM` and `MEM/WB`, and verify the exact control-bit count added to each pipeline register.
- **(b)** Why does the basic hazard-free pipeline need zero control bits for the `IF` and `ID` stages, and what later unit mentioned on [Slide 47](#slide:L18-47) changes that?
:::

:::solution
**Given.** The 9 control signals generated in `ID` (`RegDst`, `ALUOp1`, `ALUOp0`, `ALUSrc`, `Branch`, `MemRead`, `MemWrite`, `RegWrite`, `MemtoReg`) and the four pipeline registers (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`).

**Find.** (a) Exact signals and bit counts stored in each pipeline register. (b) Why `IF`/`ID` have no control bits here and what unit changes that later.

**Method.** Group the 9 signals by the stage that consumes them (`EX`: 4, `M`: 3, `WB`: 2) and keep in each pipeline register only the groups needed by downstream stages.

**(a) Control signals and bit counts per pipeline register.**

| Pipeline register | Groups carried | Exact control signals stored | Control bits |
| :- | :- | :- | :-: |
| `IF/ID` | None | None (opcode not decoded until `ID`) | $0$ |
| `ID/EX` | `EX`, `M`, `WB` | `RegDst`, `ALUOp[1:0]`, `ALUSrc`, `Branch`, `MemRead`, `MemWrite`, `RegWrite`, `MemtoReg` | $4 + 3 + 2 = \mathbf{9}$ |
| `EX/MEM` | `M`, `WB` | `Branch`, `MemRead`, `MemWrite`, `RegWrite`, `MemtoReg` | $3 + 2 = \mathbf{5}$ |
| `MEM/WB` | `WB` | `RegWrite`, `MemtoReg` | $\mathbf{2}$ |

**(b) Why `IF` and `ID` need zero control bits in the basic pipeline.**

1. In `IF`, `PC` writes and Instruction Memory reads happen unconditionally every clock cycle; in `ID`, Register File reads happen unconditionally every clock cycle (and `RegWrite` is supplied later from `MEM/WB`).
2. As [Slide 47](#slide:L18-47) notes, adding a **hazard detection unit** later introduces explicit write-enable / stall controls on `PC` and `IF/ID` so the pipeline can freeze on load-use hazards.

**Check.** Count total bits dropped at each stage boundary: `ID/EX` ($9$) minus `EX` ($4$) $= 5$ in `EX/MEM`; `EX/MEM` ($5$) minus `M` ($3$) $= 2$ in `MEM/WB`; `MEM/WB` ($2$) minus `WB` ($2$) $= 0$ after `WB`.

**Answer.** (a) Control bit counts are **`0`** (`IF/ID`), **`9`** (`ID/EX`), **`5`** (`EX/MEM`) and **`2`** (`MEM/WB`).

(b) `IF` and `ID` perform fixed unconditional reads/updates every cycle until a **hazard detection unit** adds stall control to `PC` and `IF/ID`.
:::

{slides:L18-49}

:::question Pipeline control bit strings for sw and beq {#l18b-q-control-bits-sw-beq}
Using the stage-grouped control table from [Slide 49](#slide:L18-49):

- **(a)** Write the exact 4-bit `EX` string (`RegDst`, `ALUOp1`, `ALUOp0`, `ALUSrc`), 3-bit `M` string (`Branch`, `MemRead`, `MemWrite`) and 2-bit `WB` string (`RegWrite`, `MemtoReg`) for `sw $s0, 12($t1)` and `beq $t2, $t3, L1`.
- **(b)** Why are `RegDst` and `MemtoReg` marked as don't-care `X` for both `sw` and `beq`, whereas `RegWrite` and `MemWrite` must be strictly `0` and never `X` for `beq`?
:::

:::solution
**Given.** Pipeline control signal order: `EX = [RegDst, ALUOp1, ALUOp0, ALUSrc]`, `M = [Branch, MemRead, MemWrite]`, `WB = [RegWrite, MemtoReg]`. Two instructions: `sw $s0, 12($t1)` and `beq $t2, $t3, L1`.

**Find.** (a) Exact `EX`, `M` and `WB` strings for `sw` and `beq`. (b) Reason for `X` versus mandatory `0`.

**Method.** Read each instruction's required ALU action, memory access and register write from [Slide 49](#slide:L18-49).

**(a) Control bit strings.**

1. **`sw $s0, 12($t1)`:** ALU adds base plus sign-extended offset (`ALUOp = 00`, `ALUSrc = 1`), Memory writes (`Branch = 0`, `MemRead = 0`, `MemWrite = 1`), no register write (`RegWrite = 0`, so `RegDst = X` and `MemtoReg = X`). Result: **`EX = X001`**, **`M = 001`**, **`WB = 0X`**.
2. **`beq $t2, $t3, L1`:** ALU subtracts two registers (`ALUOp = 01`, `ALUSrc = 0`), Branch enabled without memory access (`Branch = 1`, `MemRead = 0`, `MemWrite = 0`), no register write (`RegWrite = 0`, so `RegDst = X` and `MemtoReg = X`). Result: **`EX = X010`**, **`M = 100`**, **`WB = 0X`**.

**(b) Don't-cares versus mandatory zeros.**

1. Because `RegWrite = 0` for both `sw` and `beq`, nothing is written into the Register File in `WB`, so neither the destination mux (`RegDst`) nor the write-data mux (`MemtoReg`) affects architectural state (`X`).
2. By contrast, `RegWrite` and `MemWrite` are state write-enables: if either were left as `X` and synthesized as `1` during `beq`, the branch would corrupt a register or overwrite Data Memory!

**Check.** Confirm every `1` bit in both strings matches a real action: `sw` asserts only `ALUSrc` for the offset and `MemWrite` for the store; `beq` asserts only `ALUOp0` for subtraction and `Branch` for the branch gate.

**Answer.** (a) `sw`: **`EX = X001`, `M = 001`, `WB = 0X`**. `beq`: **`EX = X010`, `M = 100`, `WB = 0X`**.

(b) `RegDst` and `MemtoReg` only feed muxes whose output is ignored when `RegWrite = 0`, whereas `RegWrite` and `MemWrite` control architectural writes and must be strictly `0` when inactive.
:::

{slides:L18-50}

:::question Retrieving funct in EX and generating the 3-bit ALU operation {#l18b-q-funct-from-imm}
On [Slide 50](#slide:L18-50) and {{fig:l18b-pipeline-control-2}}, `ALU control` operates in the `EX` stage rather than `ID`.

- **(a)** How does `ALU control` receive the 6-bit `funct` field `IR[5:0]` in `EX` without adding a separate 6-bit field to `ID/EX`?
- **(b)** Trace the exact inputs (`ALUOp` and `funct`) and 3-bit `ALU control` output for `sub $11, $2, $3` (`funct = 100010`) and `lw $10, 20($1)` (`immediate = 20 = 0000000000010100_2`) when each enters `EX`.
:::

:::solution
**Given.** `ID/EX` carries the 32-bit sign-extended `IR[15:0]` alongside `ALUOp[1:0]`; ALU control truth table from [Slide 45](#slide:L18-45).

**Find.** (a) How `EX` obtains `IR[5:0]` cleanly. (b) Exact `ALUOp`, lower 6 bits, and 3-bit ALU operation output for `sub` and `lw`.

**Method.** Match the low 6 bits of the instruction word to the low 6 bits of the sign-extended bus leaving `ID/EX`, then look up each `ALUOp` and `funct` pair on [Slide 45](#slide:L18-45).

**(a) Retrieving `funct` in `EX`.**

1. In MIPS instruction encoding, the 6-bit R-type `funct` field sits in bits `IR[5:0]`, which are the exact same 6 least significant bits of the 16-bit I-type immediate `IR[15:0]`.
2. Sign-extending `IR[15:0]` to 32 bits copies bit 15 into bits `31:16` while leaving bits `5:0` untouched; tapping bits `[5:0]` off the 32-bit sign-extended bus leaving `ID/EX` therefore delivers `IR[5:0]` to `ALU control` for free.

**(b) Tracing `sub` and `lw` through `ALU control`.**

1. **`sub $11, $2, $3`:** `ID/EX` supplies `ALUOp = 10` and `imm[5:0] = funct = 100010`. From [Slide 45](#slide:L18-45), `ALUOp = 10` with `F[3:0] = 0010` produces **`110` (`subtract`)**.
2. **`lw $10, 20($1)`:** `ID/EX` supplies `ALUOp = 00` and `imm[5:0] = 010100` (lower 6 bits of `20`). Because `ALUOp = 00` forces `funct = XXXXXX` (don't-care), `ALU control` ignores `010100` and outputs **`010` (`add`)**.

**Check.** Confirm `20` in 6-bit binary: $16 + 4 = 010100_2$. Even though bits `5:0` happen to equal `010100`, `ALUOp = 00` ensures `lw` never accidentally triggers an R-type operation.

**Answer.** (a) `ALU control` taps the 6 least significant bits of the 32-bit sign-extended immediate already carried in `ID/EX`, which are identical to `IR[5:0]`.

(b) `sub` drives `ALUOp = 10`, `funct = 100010` $\to$ **`110` (`sub`)**; `lw` drives `ALUOp = 00`, `imm[5:0] = 010100` (ignored) $\to$ **`010` (`add`)**.
:::

{slides:L18-58}

:::question Reading pipeline register contents and control bits at Clock Cycle 6 {#l18b-q-pipeline-reg-contents-cc5}
Consider the five-instruction sequence from [Slide 52](#slide:L18-52) (`lw $10, 20($1)`, `sub $11, $2, $3`, `and $12, $4, $5`, `or $13, $6, $7`, `add $14, $8, $9`) traced in {{fig:l18b-control-trace-5-seq}}.

- **(a)** At **Clock Cycle 6** ([Slide 58](#slide:L18-58)), state which instruction is in each stage (`IF`, `ID`, `EX`, `MEM`, `WB`).
- **(b)** List the exact control bit strings (`WB`, `M`, `EX`) and destination register number held inside `ID/EX`, `EX/MEM` and `MEM/WB` during Clock Cycle 6, and state which register is written in the Register File in that cycle.
:::

:::solution
**Given.** Five-instruction sequence starting with `lw $10` in `CC 1`, followed by `sub $11` (`CC 2`), `and $12` (`CC 3`), `or $13` (`CC 4`), `add $14` (`CC 5`), and `after<1>` (`CC 6`).

**Find.** (a) Stage occupancy in Clock Cycle 6. (b) Exact `WB`/`M`/`EX` bits and destination register numbers in `ID/EX`, `EX/MEM`, `MEM/WB`, plus the register written in CC 6.

**Method.** Read column `CC 6` of {{fig:l18b-control-trace-5-seq}} and remember that each pipeline register holds the outputs of the stage to its *left* (i.e., `ID/EX` drives the instruction currently in `EX`, `EX/MEM` drives `MEM`, `MEM/WB` drives `WB`).

**(a) Stage occupancy in Clock Cycle 6.**

1. `IF`: `after<1>` enters fetch.
2. `ID`: `add $14, $8, $9` decodes.
3. `EX`: `or $13, $6, $7` executes in the ALU.
4. `MEM`: `and $12, $4, $5` passes through memory.
5. `WB`: `sub $11, $2, $3` performs write-back.

**(b) Control bits and destination registers inside the pipeline registers in Clock Cycle 6.**

1. **`ID/EX` (drives `or` in `EX`):** carries `WB = 10`, `M = 000`, `EX = 1100`, and destination candidate `$13` from `rd`.
2. **`EX/MEM` (drives `and` in `MEM`):** carries `WB = 10` and `M = 000` after `EX` is dropped, plus destination register `$12`.
3. **`MEM/WB` (drives `sub` in `WB`):** carries `WB = 10` after `EX` and `M` are dropped, plus destination register `$11`.
4. **Register written in Clock Cycle 6:** because `MEM/WB` holds `WB = 10` (`RegWrite = 1`, `MemtoReg = 0`) and destination `11`, the Register File writes `sub`'s ALU result (`$2 - $3`) into **`$11`**.

**Check.** Cross-check against [Slide 58](#slide:L18-58): `ID/EX` feeds `$6` and `$7` into the ALU with `13` at `RegDst` input 1; `EX/MEM` carries `12` forward; `MEM/WB` loops `11` and `RegWrite = 1` back to the Register File's write port.

**Answer.** (a) In CC 6: `IF = after<1>`, `ID = add`, `EX = or`, `MEM = and`, `WB = sub`.

(b) `ID/EX` holds `WB = 10, M = 000, EX = 1100`, dest `13`; `EX/MEM` holds `WB = 10, M = 000`, dest `12`; `MEM/WB` holds `WB = 10`, dest `11`. Register **`$11`** is written in Clock Cycle 6.
:::

{slides:L18-51}

:::question Debugging an unpipelined RegWrite wire {#l18b-q-bug-unpipelined-regwrite}
Suppose a student forgets to pass `RegWrite` through `ID/EX`, `EX/MEM` and `MEM/WB`, and instead wires `RegWrite` directly from the `Control` unit in `ID` to the `Register File`. Consider this sequence entering the pipeline at `CC 1`:

1. `lw  $t0, 10($t1)` (`CC 1`)
2. `add $t2, $t3, $t4` (`CC 2`)
3. `sub $t5, $t6, $t7` (`CC 3`)
4. `sw  $s0, 20($s1)` (`CC 4`)

- **(a)** In **Clock Cycle 5**, which instruction is in `WB` and which instruction is in `ID`?
- **(b)** What value does the broken direct `RegWrite` wire have in Clock Cycle 5, and what catastrophic error happens to `$t0`? What happens in Clock Cycle 8 when `sw` reaches `WB` if an `add` instruction is in `ID`?
:::

:::solution
**Given.** Four instructions (`lw`, `add`, `sub`, `sw`) entering at `CC 1` to `CC 4`, plus an `add` entering `ID` at `CC 8`; buggy hardware wires `RegWrite` straight from `ID`'s `Control` unit to the Register File.

**Find.** (a) Instructions in `WB` and `ID` during `CC 5`. (b) Value of broken `RegWrite` in `CC 5` and `CC 8`, and the exact failures caused.

**Method.** Match the instruction in `WB`, which needs its own `RegWrite`, against the newer instruction three cycles behind it in `ID`, which actually drives the broken wire.

**(a) Instructions in `WB` and `ID` during Clock Cycle 5.**

1. `lw $t0, 10($t1)` started in `CC 1`, so in `CC 5` it is in **`WB`**.
2. `sw $s0, 20($s1)` started in `CC 4`, so in `CC 5` it is in **`ID`**.

**(b) Two failures caused by the unpipelined `RegWrite` wire.**

1. **Failure in `CC 5` (lost load):** `sw` in `ID` drives `RegWrite = 0` directly onto the Register File while `lw` is in `WB`. Consequently, `lw`'s loaded value is **never written into `$t0`**, silently losing the load!
2. **Failure in `CC 8` (corrupted register):** `sw` reaches `WB` in `CC 8` holding an undefined `X` destination register and data, while the newer `add` in `ID` drives `RegWrite = 1` onto the Register File. That forces `sw` to write garbage into whatever register number sits on `MEM/WB`'s write-register wire!

**Check.** Compare with the working Control II datapath in {{fig:l18b-pipeline-control-2}}: piping `RegWrite` through `ID/EX` $\to$ `EX/MEM` $\to$ `MEM/WB` delays each instruction's `RegWrite` by exactly $3$ cycles (`ID` $\to$ `EX` $\to$ `MEM` $\to$ `WB`), so `lw`'s `1` arrives in `CC 5` and `sw`'s `0` arrives in `CC 8`.

**Answer.** (a) In `CC 5`, **`lw`** is in `WB` and **`sw`** is in `ID`.

(b) In `CC 5`, `sw` forces `RegWrite = 0`, **dropping `lw`'s write to `$t0`**. In `CC 8`, `add` forces `RegWrite = 1` during `sw`'s `WB`, **corrupting a register with garbage**.
:::

## Quick Revision: Pipeline Diagrams and Pipeline Control {slides:none} {#l18b-rev-pipeline-control}

:::recap Pipeline diagrams, stage rules and control forwarding {#l18b-rev-card-1}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Single- vs multiple-clock-cycle diagrams | Single-cycle freezes ==all 5 stages in one cycle==; multi-cycle plots ==instructions vs cycles== | [Pipeline diagrams](#l18b-pipeline-diagrams) |
| Read/write half shading | ==Right half shaded = read==; ==left half shaded = write==; allows `WB` write + `ID` read in one cycle | [Single-cycle walkthrough](#l18b-single-cycle-diagrams) |
| Why R-type writes in Stage 5 | Prevents a ==register-file write-port structural hazard== with an earlier `lw` | [Multiple-clock-cycle view](#l18b-multi-cycle-view) |
| Ideal pipeline cycles and CPI | $N$ independent instructions take ==$N + 4$ cycles==; CPI $= 1 + 4 / N \to \mathbf{1}$ | [Multiple-clock-cycle view](#l18b-multi-cycle-view) |
| Control bits per pipeline register | ==`IF/ID`: 0, `ID/EX`: 9 (`EX` 4 + `M` 3 + `WB` 2), `EX/MEM`: 5, `MEM/WB`: 2== | [Control grouping](#l18b-control-grouping) |
| Control groups by stage | `EX`: `RegDst`, `ALUOp[1:0]`, `ALUSrc`; `M`: `Branch`, `MemRead`, `MemWrite`; `WB`: `RegWrite`, `MemtoReg` | [Control grouping](#l18b-control-grouping) |
| `funct` shortcut in `EX` | Tap ==lower 6 bits of sign-extended `IR[15:0]`== leaving `ID/EX` | [Control grouping](#l18b-control-grouping) |
| Trace control bundles | `lw`: `EX=0001, M=010, WB=11`; R-type: `EX=1100, M=000, WB=10` | [Control trace](#l18b-control-trace) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| single-clock-cycle pipeline diagram | | #l18b-pipeline-diagrams | Snapshot showing the entire pipelined datapath and active units during one specific clock cycle. |
| multiple-clock-cycle pipeline diagram | | #l18b-multi-cycle-view | Compact grid plotting instructions down rows against clock cycles across columns, shading reads (right) and writes (left). |
| pipeline registers | IF/ID; ID/EX; EX/MEM; MEM/WB | #l18a-pipeline-registers | Inter-stage registers (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) decoupling the five stages and carrying both data and control bits forward. |
| pipeline fill | | #l18b-single-cycle-diagrams | Initial ramp-up cycles at the start of execution while empty pipeline stages gradually fill with instructions. |
| pipeline drain | | #l18b-single-cycle-diagrams | Final cycles after the last instruction is fetched while remaining in-flight instructions complete write-back. |
| structural hazard | | #l18a-hazards | Pipeline conflict caused when two instructions need the same hardware resource (such as one register write port) in the same cycle. |
| ideal pipeline CPI | | #l18b-multi-cycle-view | Limiting CPI of $1$ achieved by a stall-free pipeline once fill overhead ($4 / N$) vanishes over many instructions. |
| execution stage | EX | #l18b-control-grouping | Third pipeline stage (`EX`), controlled by 4 bits (`RegDst`, `ALUOp[1:0]`, `ALUSrc`) from `ID/EX`. |
| memory access stage | MEM | #l18b-pipeline-control | Fourth pipeline stage (`MEM`), controlled by 3 bits (`Branch`, `MemRead`, `MemWrite`) from `EX/MEM`. |
| write-back stage | WB | #l18b-pipeline-control | Fifth pipeline stage (`WB`), controlled by 2 bits (`RegWrite`, `MemtoReg`) from `MEM/WB`. |
| Clock Cycle 1 | | | hide |
| Clock Cycle 2 | | | hide |
| Clock Cycle 3 | | | hide |
| Clock Cycle 4 | | | hide |
| Clock Cycle 5 | | | hide |
| Clock Cycle 6 | | | hide |
| Clock Cycle 7 | | | hide |
| Clock Cycle 8 | | | hide |
| Clock 1 | | | hide |
| Clock 2 | | | hide |
| Clock 3 | | | hide |
| Clock 4 | | | hide |
| Clock 5 | | | hide |
| Clock 6 | | | hide |
| Clock 7 | | | hide |
| Clock 8 | | | hide |
| Clock 9 | | | hide |
:::
