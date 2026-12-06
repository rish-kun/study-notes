# Multicycle Datapath Implementation {slides:L14-1} {#l14-multicycle-datapath-implementation}

In [Single Cycle Datapath Implementation](#l12-single-cycle-datapath-implementation), every instruction finishes in one long clock cycle whose period must fit the slowest instruction (`lw`), and separate memories and adders are duplicated so one cycle can use each unit once. Splitting each instruction into smaller one-cycle steps lets hardware reuse a single memory and a single arithmetic logic unit (ALU) while allowing shorter instructions to finish in fewer cycles.

## The Multicycle Approach and Core Datapath {slides:L14-2} {#l14-multicycle-approach}

[Slide 2](#slide:L14-2) frames the chapter's goal: building a **multicycle datapath** for core instructions of the [MIPS instruction set](#l4-mips-instruction-set), namely `lw`, `sw`, R-type arithmetic/logic, `beq` and `j`. Rather than running a whole instruction from fetch to write-back in one clock cycle, we divide execution into balanced steps.

### Sharing Functional Units and Adding Internal Registers {slides:L14-3} {#l14-sharing-and-registers}

[Slide 3](#slide:L14-3) lays down four rules for the multicycle approach:

- Break each instruction into steps, where each step takes one clock cycle.
- Balance the work done in each step so every cycle takes roughly the same time.
- Restrict each cycle to use any major functional unit at most once, so no unit needs to be duplicated.
- Share functional units across different cycles within the same instruction.

Sharing hardware across cycles creates one new requirement: data computed at the end of cycle $k$ must survive until cycle $k + 1$. [Slide 3](#slide:L14-3) therefore separates state into two kinds:

- **Programmer-visible state elements** that hold values across *different* instructions: the Program Counter (PC), the register file and memory.
- **Internal registers** (programmer-invisible) that hold intermediate values across cycles of the *same* instruction.

{slides:L14-4}

[Slide 4](#slide:L14-4) contrasts the single-cycle datapath against the high-level multicycle datapath on three structural changes:

1. **One shared memory** holds both instructions and data (replacing separate instruction memory and data memory).
2. **One shared ALU** handles `PC + 4`, branch target addresses, memory addresses and R-type operations (removing the two extra dedicated adders).
3. **Five internal registers** sit between the major units to latch values at the end of each clock cycle: the **Instruction Register** (IR), the **Memory Data Register** (MDR), register **`A`**, register **`B`**, and **`ALUOut`**.

{{fig:l14-single-vs-multicycle}} shows this high-level architecture from [Slide 4](#slide:L14-4).

:::diagram l14-single-vs-multicycle
High-level multicycle datapath from Slide 4 showing one shared memory, one shared ALU with no extra adders, and five internal registers between cycles.
:::

:::explain
Start at the top comparison banner contrasting single-cycle hardware in grey against multicycle hardware in blue. Look below it to trace the shared datapath from left to right: blue `PC` feeds the single green `Memory`, whose output feeds two red internal registers (`IR` and `MDR`). Follow the path through violet `Registers` into red `A` and `B`, then into the single amber `ALU` and red `ALUOut`, with feedback wires looping back to `PC`, `Memory` and `Registers`.
:::

:::keyidea Reuse major units across cycles, isolate steps with internal registers {#l14-share-idea}
One instruction never needs instruction memory and data memory in the same cycle, nor three ALU additions at once. One memory and one ALU therefore suffice once internal registers hold intermediate results between cycles.
:::

### The Basic Multicycle Datapath and New Multiplexors {slides:L14-5} {#l14-basic-multicycle-datapath}

When one memory and one ALU serve multiple purposes in different cycles, we must add **multiplexors** at their inputs to select which source drives them during each cycle. [Slide 5](#slide:L14-5) draws the basic multicycle MIPS datapath (handling R-type instructions and loads/stores), highlighting the five internal registers and three new multiplexors:

- **`IorD` multiplexor (2-to-1)** before `Memory` address: selects `PC` (`0`) during instruction fetch, or `ALUOut` (`1`) during data load/store.
- **`ALUSrcA` multiplexor (2-to-1)** before ALU input A: selects `PC` (`0`) for `PC + 4` and branch targets, or register `A` (`1`) for memory addresses, R-type ops and branch comparison.
- **`ALUSrcB` multiplexor (4-to-1)** before ALU input B: selects register `B` (`00`), the constant `4` (`01`), the sign-extended immediate `IR[15:0]` (`10`), or the sign-extended immediate shifted left by 2 (`11`).

Alongside these three new multiplexors, the datapath keeps `RegDst` and `MemtoReg` from the single-cycle design. `RegDst` selects write register `rt` (`IR[20:16]`) on `0` or `rd` (`IR[15:11]`) on `1`, while `MemtoReg` selects write data `ALUOut` on `0` or `MDR` on `1`. Notice one vital difference among the five internal registers: `IR` receives a write-enable signal (`IRWrite`) so the fetched instruction stays untouched across cycles 2 to 5. By contrast, `MDR`, `A`, `B` and `ALUOut` overwrite unconditionally on every clock edge because their outputs are needed only in the next cycle. {{fig:l14-basic-datapath}} redraws [Slide 5](#slide:L14-5).

:::diagram l14-basic-datapath
Basic multicycle MIPS datapath from Slide 5 for R-type and load/store instructions: five internal registers in red and three new multiplexors in blue.
:::

:::explain
Start at the red boxes to locate all five programmer-invisible internal registers: `IR` and `MDR` right after green `Memory`, `A` and `B` right after violet `Registers`, and `ALUOut` right after the amber `ALU`. Next find the three blue multiplexors added for sharing: `IorD` in front of `Memory`, `ALUSrcA` feeding the top ALU input, and the 4-input `ALUSrcB` feeding the bottom ALU input. Trace the red feedback wire from `ALUOut` back to `IorD` input $1$ and `MemtoReg` input $0$, and the violet wire from `B` to `Memory` write data.
:::

{slides:L14-5}

:::question Why IR needs IRWrite while A, B, MDR and ALUOut do not {#l14-q-why-internal-regs}
On the multicycle datapath in {{fig:l14-basic-datapath}}, `IR` has an explicit write-enable control signal (`IRWrite`), whereas `A`, `B`, `MDR` and `ALUOut` are written unconditionally on every clock edge.

- **(a)** Trace a 5-cycle `lw $t1, 8($s0)` instruction and state in which cycle `IR` is written and in which later cycles its fields (`IR[31:26]`, `IR[25:21]`, `IR[20:16]`, `IR[15:0]`) are still needed.
- **(b)** Why would `lw` fail if `IR` lacked `IRWrite` and overwrote every cycle, yet `ALUOut` and `MDR` work safely without write-enable signals?
:::

:::solution
**Given.** The basic multicycle datapath of {{fig:l14-basic-datapath}}, executing `lw $t1, 8($s0)` across Cycles 1 to 5.

**Find.** (a) Which cycles read each field of `IR`. (b) Why `IR` requires `IRWrite` while `ALUOut` and `MDR` do not.

**Method.** Check when each register is written versus the latest cycle in which its stored value is still read by the datapath or control unit.

**(a) Lifetimes of `IR` fields during `lw`.**

1. **Cycle 1 (`IF`):** `IR` is written with `Memory[PC]` (`IRWrite = 1`).
2. **Cycle 2 (`ID`):** Control reads opcode `IR[31:26]`, while the register file reads `IR[25:21]` (`$s0`) and `IR[20:16]` (`$t1`).
3. **Cycle 3 (`EX`):** Sign-extend reads `IR[15:0]` (`8`) to compute the memory address.
4. **Cycle 5 (`WB`):** The register file writes `MDR` into destination register `IR[20:16]` (`$t1`).

**(b) Why `IR` needs `IRWrite` while `ALUOut` and `MDR` do not.**

1. **Why `IR` fails without `IRWrite`:** In Cycle 4 (`MEM`), `Memory` reads the *data word* at `Memory[ALUOut]`. Because `Memory`'s read-data wire connects directly to both `MDR` and `IR`, overwriting `IR` on Cycle 4 would replace the instruction word with loaded data, corrupting `IR[20:16]` right before Cycle 5 writes to the register file!
2. **Why `ALUOut` and `MDR` stay safe:** `ALUOut` holds the address computed in Cycle 3 and is consumed immediately in Cycle 4 (`MEM`), and `MDR` holds the word loaded in Cycle 4 and is consumed immediately in Cycle 5 (`WB`). Neither value needs to survive past the single cycle after it is written.

**Check.** Verify `A` and `B` as well: `A` is written in Cycle 2 and read in Cycle 3; `B` is written in Cycle 2 and read in Cycle 3 (R-type/`beq`) or Cycle 4 (`sw`), during which `RegWrite = 0` and `IR` stays constant, so `B` simply re-latches the same `Reg[rt]` value in Cycle 3!

**Answer.** (a) `IR` is written in Cycle 1 and read across Cycles 2, 3 and 5 (including `IR[20:16]` in Cycle 5).

(b) Without `IRWrite`, Cycle 4's data read would overwrite `IR` and destroy the destination register field `rt`. `MDR` and `ALUOut` are only needed in the very next cycle, so unconditional clocking cannot corrupt them.
:::

## The Five Execution Steps per Instruction Class {slides:L14-6} {#l14-five-execution-steps}

[Slide 6](#slide:L14-6) breaks MIPS instruction execution into five potential steps, each lasting one clock cycle:

1. **Instruction Fetch and PC Increment** (`IF`)
2. **Instruction Decode and Register Fetch** (`ID`)
3. **Execution, Memory Address Computation, or Branch/Jump Completion** (`EX`)
4. **Memory Access or R-Type Instruction Completion** (`MEM`)
5. **Memory Read Completion / Write-Back** (`WB`)

Crucially, not every instruction uses all five steps: **each MIPS instruction takes 3, 4 or 5 clock cycles** (`beq` and `j` take $3$, R-type and `sw` take $4$, and `lw` takes $5$). We describe each step's exact data movement using **Register Transfer Language** (RTL).

### Steps 1 and 2: Shared Fetch and Decode {slides:L14-7} {#l14-steps-1-2}

Because the processor has not decoded the opcode yet during Cycles 1 and 2, **Steps 1 and 2 are identical for every MIPS instruction**.

In **Step 1 (`IF`, [Slide 7](#slide:L14-7))**, the datapath fetches the instruction at `Memory[PC]` into `IR` and simultaneously uses the otherwise-idle ALU to compute `PC + 4` and store it back into `PC`:

```
IR = Memory[PC];
PC = PC + 4;
```

{slides:L14-8}

In **Step 2 (`ID`, [Slide 8](#slide:L14-8))**, the control unit decodes the opcode in `IR[31:26]`. While decoding happens, the datapath performs two speculative tasks in parallel. It reads source registers `rs` and `rt` into `A` and `B`, and it uses the idle ALU to precompute the branch target address into `ALUOut`:

```
A = Reg[IR[25:21]];
B = Reg[IR[20:16]];
ALUOut = PC + (sign-extend(IR[15:0]) << 2);
```

Notice that `PC` already holds `PC + 4` from Step 1, which is the exact base address MIPS PC-relative branching requires! If the instruction turns out not to be a branch, `ALUOut` is harmlessly overwritten in Step 3 without modifying any programmer-visible state.

### Steps 3, 4 and 5: Branching by Instruction Class {slides:L14-9} {#l14-steps-3-4-5}

Once Step 2 decodes the opcode, **Step 3 (`EX`, [Slide 9](#slide:L14-9))** splits into four instruction-class paths:

- **Memory reference (`lw`, `sw`):** compute the byte address into `ALUOut`: `ALUOut = A + sign-extend(IR[15:0]);`
- **R-type (`add`, `sub`, `and`, `or`, `slt`):** perform the ALU operation specified by `funct` (`IR[5:0]`): `ALUOut = A op B;`
- **Branch (`beq`, completes in 3 cycles):** subtract `A - B` in the ALU to test equality; if `Zero = 1`, copy the branch target already waiting in `ALUOut` into `PC`: `if (A == B) PC = ALUOut;`
- **Jump (`j`, completes in 3 cycles):** replace `PC` with the 32-bit jump target built from `PC[31:28]` concatenated with `IR[25:0] << 2`: `PC = PC[31:28] || (IR[25:0] << 2);`

{slides:L14-10}

**Step 4 (`MEM`, [Slide 10](#slide:L14-10))** is reached only by loads, stores and R-type instructions:

- **Load (`lw`):** read the data word from memory into `MDR`: `MDR = Memory[ALUOut];`
- **Store (`sw`, completes in 4 cycles):** write `B` into memory: `Memory[ALUOut] = B;`
- **R-type (completes in 4 cycles):** write `ALUOut` into destination register `rd`: `Reg[IR[15:11]] = ALUOut;`

{slides:L14-11}

**Step 5 (`WB`, [Slide 11](#slide:L14-11))** is reached only by `lw` (completes in 5 cycles):

```
Reg[IR[20:16]] = MDR;
```

[Slide 11](#slide:L14-11) asks an exam-favorite design question: why not eliminate Step 5 and `MDR` by writing `Reg[IR[20:16]] = Memory[ALUOut];` directly in Step 4? The multicycle design rule forbids it: **each cycle may contain at most one ALU operation, one register-file access, or one memory access**. Putting memory read and register write in series during Step 4 would lengthen the clock cycle period for every single step of every instruction!

{slides:L14-12}

[Slide 12](#slide:L14-12) collects all five steps and all four instruction classes into one master RTL table:

| Step | Step name | R-type | Memory reference (`lw` / `sw`) | Branch (`beq`) | Jump (`j`) |
| :- | :- | :- | :- | :- | :- |
| 1 (`IF`) | Instruction fetch | `IR = Memory[PC]; PC = PC + 4` | Same | Same | Same |
| 2 (`ID`) | Decode / reg fetch | `A = Reg[rs]; B = Reg[rt]; ALUOut = PC + (sext(imm) << 2)` | Same | Same | Same |
| 3 (`EX`) | Execute / address / branch or jump | `ALUOut = A op B` | `ALUOut = A + sext(imm)` | `if (A == B) PC = ALUOut` (done) | `PC = PC[31:28] \|\| (IR[25:0] << 2)` (done) |
| 4 (`MEM`) | Memory access / R-type completion | `Reg[rd] = ALUOut` (done) | `lw`: `MDR = Memory[ALUOut]`; `sw`: `Memory[ALUOut] = B` (done) | | |
| 5 (`WB`) | Memory read completion | | `lw`: `Reg[rt] = MDR` (done) | | |

{{fig:l14-five-steps-timeline}} visualizes these variable cycle lengths across all five instruction classes.

:::diagram l14-five-steps-timeline
The five multicycle execution steps (IF, ID, EX, MEM, WB) from Slides 6 to 12 showing why instructions finish in 3, 4 or 5 clock cycles.
:::

:::explain
Read left to right from Cycle 1 (`IF`) in blue through Cycle 5 (`WB`) in red. Notice the blue brace under Cycles 1 and 2 showing that every instruction executes the same fetch and decode steps. Follow each row to see where it finishes: `beq` and `j` end after Cycle 3 in amber, `sw` and R-type end after Cycle 4 in green, and only `lw` needs Cycle 5 in red.
:::

:::widget multicycle-stepper seq=lw,sw,add,beq,j
Step cycle by cycle across all five instruction classes and count how many cycles each instruction stays active before the next instruction fetches.
:::

### Active Datapath Walkthrough: Steps 1 Through 5 {slides:L14-13} {#l14-active-paths}

Slides 13 to 22 trace the active wires on the datapath for every single step and instruction class.

In **Step 1 (`IF`, [Slide 13](#slide:L14-13))**, two green/blue paths run in parallel: `PC` addresses `Memory` to load `IR`, while `PC` and constant `4` enter the ALU to write `PC + 4` back into `PC`. {{fig:l14-step1-if}} highlights these active paths.

:::diagram l14-step1-if
Active paths in Step 1 (Instruction Fetch, Slides 13 and 25): fetching Memory[PC] into IR while incrementing PC by 4 through the shared ALU.
:::

:::explain
Start at green `PC` on the left. Follow the blue arrow into green `Memory` and up into blue `IR` (`IRWrite = 1`). Simultaneously follow the green branch from `PC` across the top to the green `ALU` (`ALUSrcA = 0`) alongside `4` (`ALUSrcB = 01`), then follow the top green feedback loop carrying `PC + 4` straight back into `PC`. Notice that `MDR`, `Registers` and `ALUOut` remain grey and idle.
:::

{slides:L14-14}

In **Step 2 (`ID`, [Slide 14](#slide:L14-14))**, `IR` drives `rs` and `rt` into `Registers` to latch `A` and `B`, while `PC` (already `PC + 4`) and `sign-extend(IR[15:0]) << 2` feed the ALU to latch the speculative branch target in `ALUOut`. Watch for two errata printed on [Slide 14](#slide:L14-14) and repeated on [Slide 26](#slide:L14-26). First, they print `B = Reg[IR[20-15]]` instead of the correct 5-bit field `IR[20:16]`. Second, they print `ALUOut = (PC + sign-extend(IR[15-0]) << 2)` with the left parenthesis before `PC` instead of `ALUOut = PC + (sign-extend(IR[15:0]) << 2)`, which is shown correctly on Slides 8 and 12. {{fig:l14-step2-id}} shows the corrected Step 2 active paths.

:::diagram l14-step2-id
Active paths in Step 2 (Instruction Decode and Register Fetch, Slides 14 and 26): reading A and B from Registers while precomputing the branch target into ALUOut.
:::

:::explain
Start at blue `IR`, which supplies `IR[25:21]` and `IR[20:16]` to amber `Registers` so `Reg[rs]` and `Reg[rt]` latch into amber `A` and `B`. In parallel, follow the green wire from `PC` across the top (`ALUSrcA = 0`) and the blue wire from `IR[15:0]` down through `Sign-ext + Shift left 2` (`ALUSrcB = 11`) into the green `ALU`, storing the branch target in green `ALUOut`.
:::

{slides:L14-15}

In **Step 3 (`EX`)**, [Slide 15](#slide:L14-15) highlights memory-reference address calculation (`ALUOut = A + sign-extend(IR[15:0])`).

{slides:L14-16}

[Slide 16](#slide:L14-16) highlights R-type ALU execution (`ALUOut = A op B`). {{fig:l14-step3-mem-rtype}} places both Step 3 ALU paths side by side.

:::diagram l14-step3-mem-rtype
Active paths in Step 3 (Execution) for memory-reference address calculation (left, Slides 15 and 27) and R-type ALU execution (right, Slides 16 and 28).
:::

:::explain
Compare the two panels side by side. In Panel (a) for `lw` and `sw`, amber `A` and blue sign-extended `IR[15:0]` enter the amber `ALU` (`add`) to latch the byte memory address into `ALUOut`. In Panel (b) for R-type instructions, violet `A` and `B` enter the violet `ALU` (operation chosen by `funct`) to latch the arithmetic or logic result into `ALUOut`.
:::

{slides:L14-17}

[Slide 17](#slide:L14-17) highlights Step 3 for conditional branch `beq`: `A` and `B` enter the ALU for subtraction (`A - B`), and when `Zero = 1`, the precomputed branch target already sitting in `ALUOut` overwrites `PC`.

{slides:L14-18}

[Slide 18](#slide:L14-18) highlights Step 3 for unconditional jump `j`: `IR[25:0]` shifts left by 2 to form 28 bits, concatenates with `PC[31:28]` (from `PC + 4`), and writes straight into `PC` without using the ALU. {{fig:l14-step3-branch-jump}} compares both Step 3 completion paths.

:::diagram l14-step3-branch-jump
Active paths in Step 3 (Completion) for conditional branch beq (left, Slides 17 and 29) and unconditional jump j (right, Slides 18 and 30).
:::

:::explain
Look at Panel (a) on the left for `beq`: amber `A` and `B` subtract in the amber `ALU` to drive red `Zero`, gating whether green `ALUOut` (computed back in Step 2) writes into green `PC` via `PCSource = 01`. Look at Panel (b) on the right for `j`: blue `IR[25:0]` shifts left by 2 and joins green `PC[31:28]` inside `Concat` to overwrite green `PC` unconditionally (`PCSource = 10`), leaving the ALU idle.
:::

{slides:L14-19}

In **Step 4 (`MEM`)**, [Slide 19](#slide:L14-19) traces memory read for `lw` (`MDR = Memory[ALUOut]`).

{slides:L14-20}

[Slide 20](#slide:L14-20) traces memory write for `sw` (`Memory[ALUOut] = B`), which completes `sw` in 4 cycles. {{fig:l14-step4-lw-sw}} shows both memory-access paths.

:::diagram l14-step4-lw-sw
Active paths in Step 4 (Memory Access) for load read lw (left, Slides 19 and 31) and store write sw (right, Slides 20 and 32).
:::

:::explain
Start at Panel (a) on the left for `lw`: amber `ALUOut` supplies the address (`IorD = 1`) to green `Memory` (`MemRead = 1`), latching the fetched word into red `MDR` for Step 5. Look at Panel (b) on the right for `sw`: amber `ALUOut` supplies the address (`IorD = 1`) while violet `B` supplies the write data to red `Memory` (`MemWrite = 1`), completing the store in 4 cycles.
:::

{slides:L14-21}

[Slide 21](#slide:L14-21) traces Step 4 for R-type completion (`Reg[IR[15:11]] = ALUOut`), finishing R-type in 4 cycles.

{slides:L14-22}

Finally, [Slide 22](#slide:L14-22) traces **Step 5 (`WB`)** for `lw` write-back (`Reg[IR[20:16]] = MDR`), completing `lw` in 5 cycles. {{fig:l14-step45-wb}} places both register write-back paths side by side.

:::diagram l14-step45-wb
Register write-back paths: R-type completion in Step 4 (left, Slides 21 and 33) and lw write-back in Step 5 (right, Slides 22 and 34) under canonical Slide 24 mux polarity.
:::

:::explain
Compare both register write-back panels. In Panel (a) for R-type Step 4, blue `IR[15:11]` selects `rd` (`RegDst = 1`) and amber `ALUOut` drives write data (`MemtoReg = 0`) into violet `Registers` (`RegWrite = 1`). In Panel (b) for `lw` Step 5, blue `IR[20:16]` selects `rt` (`RegDst = 0`) and red `MDR` drives write data (`MemtoReg = 1`) into green `Registers` (`RegWrite = 1`).
:::

:::widget multicycle-stepper seq=lw,add step=4
Compare Cycle 4 of lw reading memory into MDR against Cycle 4 of add writing ALUOut into Registers, then advance one step to see lw finish in Cycle 5.
:::

{slides:L14-12}

:::question Counting multicycle clock cycles and CPI for a 5-instruction loop {#l14-q-cycle-count-program}
Consider a five-instruction MIPS sequence running on the multicycle datapath:

1. `lw $t0, 0($s0)`
2. `add $t1, $t0, $s1`
3. `sw $t1, 4($s0)`
4. `sub $s2, $s2, $t2`
5. `beq $s2, $zero, Loop`

- **(a)** List the clock cycles required by each instruction and compute the total clock cycles and average cycles per instruction (CPI) for one pass through the five instructions.
- **(b)** Suppose the multicycle clock period is $2\text{ ns}$, whereas a single-cycle processor running the same sequence needs a $9\text{ ns}$ clock period. Which processor finishes one pass faster, and by what factor?
:::

:::solution
**Given.** Five instructions (`lw`, `add`, `sw`, `sub`, `beq`); multicycle clock cycle time $T_{c,\text{multi}} = 2\text{ ns}$; single-cycle clock cycle time $T_{c,\text{single}} = 9\text{ ns}$.

**Find.** (a) Per-instruction cycle counts, total clock cycles and average CPI. (b) Execution time of both processors and relative performance.

**Method.** Assign $5$ cycles to `lw`, $4$ to `sw` and R-type (`add`, `sub`), and $3$ to `beq` from {{fig:l14-five-steps-timeline}}, sum them, and multiply by $T_c$.

**(a) Cycle counts and average CPI.**

1. **Per-instruction cycles:** `lw` takes $5$, `add` takes $4$, `sw` takes $4$, `sub` takes $4$, and `beq` takes $3$.
2. **Total clock cycles:** $5 + 4 + 4 + 4 + 3 = 17 + 3 = \mathbf{20\text{ cycles}}$.
3. **Average CPI:** $20\text{ cycles} / 5\text{ instructions} = \mathbf{4.0}$.

**(b) Multicycle versus single-cycle execution time.**

1. **Multicycle execution time:** $20\text{ cycles} \times 2\text{ ns/cycle} = \mathbf{40\text{ ns}}$.
2. **Single-cycle execution time ($1$ cycle per instruction):** $5\text{ cycles} \times 9\text{ ns/cycle} = \mathbf{45\text{ ns}}$.
3. **Compare and compute speedup:** Because $40\text{ ns} < 45\text{ ns}$, multicycle is faster by $45\text{ ns} / 40\text{ ns} = 9 / 8 = \mathbf{1.125}$.

**Check.** Compare average time per instruction directly: multicycle averages $4.0 \times 2\text{ ns} = 8.0\text{ ns}$ per instruction against single-cycle's $9.0\text{ ns}$, giving ratio $9.0 / 8.0 = 1.125$.

**Answer.** (a) The sequence uses **20 clock cycles** ($5, 4, 4, 4, 3$) with an average CPI of **4.0**.

(b) The **multicycle processor is 1.125 times faster** ($40\text{ ns}$ against $45\text{ ns}$).
:::

{slides:L14-10}

:::question Full step-by-step RTL trace for lw followed by sw {#l14-q-rtl-trace-lw-sw}
Initially, `PC = 0x00400000`, register `$s0 = 0x10010000`, and memory word `Memory[0x10010008]` holds `0x0000002A` ($42$). The processor executes:

1. `lw $t1, 8($s0)` (at `0x00400000`)
2. `sw $t1, 12($s0)` (at `0x00400004`)

- **(a)** List every RTL step and the exact value latched into `PC`, `A`, `B`, `ALUOut`, `MDR` or programmer-visible state for all 5 cycles of `lw`.
- **(b)** Continue for all 4 cycles of `sw` and state the final value stored in `Memory[0x1001000C]`.
:::

:::solution
**Given.** Initial `PC = 0x00400000`, `$s0 = 0x10010000`, `Memory[0x10010008] = 0x0000002A`. Two sequential instructions: `lw $t1, 8($s0)` and `sw $t1, 12($s0)`.

**Find.** (a) Cycle-by-cycle RTL and values for all 5 cycles of `lw`. (b) Cycle-by-cycle RTL and final memory write for all 4 cycles of `sw`.

**Method.** Follow the 5-step RTL table from [Slide 12](#slide:L14-12) in exact cycle order, carrying `PC` and register `$t1` from `lw` into `sw`.

**(a) Trace of `lw $t1, 8($s0)` (Cycles 1 to 5).**

1. **Cycle 1 (`IF`):** `IR = Memory[0x00400000]` (`lw $t1, 8($s0)`); `PC = 0x00400000 + 4 = 0x00400004`.
2. **Cycle 2 (`ID`):** `A = Reg[$s0] = 0x10010000`; `B` latches old `Reg[$t1]`; `ALUOut = 0x00400004 + (8 << 2) = 0x00400024` (speculative branch target, unused).
3. **Cycle 3 (`EX`):** `ALUOut = A + 8 = 0x10010000 + 8 = 0x10010008`.
4. **Cycle 4 (`MEM`):** `MDR = Memory[0x10010008] = 0x0000002A`.
5. **Cycle 5 (`WB`):** `Reg[$t1] = MDR = 0x0000002A` (`lw` completes).

**(b) Trace of `sw $t1, 12($s0)` (Cycles 6 to 9).**

1. **Cycle 6 (`IF`):** `IR = Memory[0x00400004]` (`sw $t1, 12($s0)`); `PC = 0x00400004 + 4 = 0x00400008`.
2. **Cycle 7 (`ID`):** `A = Reg[$s0] = 0x10010000`; `B = Reg[$t1] = 0x0000002A`; `ALUOut = 0x00400008 + (12 << 2) = 0x00400038` (unused).
3. **Cycle 8 (`EX`):** `ALUOut = A + 12 = 0x10010000 + 0xC = 0x1001000C`.
4. **Cycle 9 (`MEM`):** `Memory[0x1001000C] = B = 0x0000002A` (`sw` completes).

**Check.** Verify total cycles: `lw` took $5$ cycles and `sw` took $4$ cycles, totaling $5 + 4 = 9$ cycles; `PC` advanced by $2 \times 4 = 8$ bytes from `0x00400000` to `0x00400008`.

**Answer.** (a) `lw` completes in Cycle 5 with **`$t1 = 0x0000002A`** and `PC = 0x00400004`.

(b) `sw` completes in Cycle 9, storing **`0x0000002A`** into `Memory[0x1001000C]` with `PC = 0x00400008`.
:::

{slides:L14-11}

:::question Evaluating whether to merge Steps 4 and 5 of lw {#l14-q-why-not-combine-lw}
Suppose memory access takes $200\text{ ps}$, ALU operation takes $200\text{ ps}$, and register-file read or write takes $100\text{ ps}$. A student proposes removing `MDR` and combining Steps 4 and 5 of `lw` into a single Step 4 (`Reg[rt] = Memory[ALUOut]`), cutting `lw` from $5$ cycles down to $4$ cycles.

- **(a)** What is the minimum clock cycle time $T_c$ before and after this change?
- **(b)** On a workload where $25\%$ of instructions are `lw`, $10\%$ are `sw`, $45\%$ are R-type and $20\%$ are `beq`, compute average execution time per instruction ($\text{CPI} \times T_c$) before and after the change. Does merging Steps 4 and 5 speed up or slow down the processor?
:::

:::solution
**Given.** Unit delays: memory $200\text{ ps}$, ALU $200\text{ ps}$, register file $100\text{ ps}$. Workload fractions: `lw` $0.25$, `sw` $0.10$, R-type $0.45$, `beq` $0.20$.

**Find.** (a) Minimum $T_c$ before and after merging Steps 4 and 5. (b) Average time per instruction before and after, and whether the merge helps or hurts.

**Method.** Set $T_c$ to the slowest single step in each design, compute weighted average CPI before and after, and compare $\text{CPI} \times T_c$.

**(a) Minimum clock cycle time $T_c$.**

1. **Before merge (standard 5-step rule):** Every step uses at most one memory ($200\text{ ps}$), one ALU ($200\text{ ps}$), or one register-file access ($100\text{ ps}$), so $T_{c,\text{old}} = \max(200, 200, 100) = \mathbf{200\text{ ps}}$.
2. **After merge (memory read + register write in Step 4):** Step 4 puts memory ($200\text{ ps}$) and register write ($100\text{ ps}$) in series, forcing $T_{c,\text{new}} = 200 + 100 = \mathbf{300\text{ ps}}$ for *every* cycle.

**(b) Average time per instruction before and after.**

1. **Original weighted CPI ($5, 4, 4, 3$):** $(5 \times 0.25) + (4 \times 0.10) + (4 \times 0.45) + (3 \times 0.20) = 1.25 + 0.40 + 1.80 + 0.60 = \mathbf{4.05}$.
2. **Original time per instruction:** $4.05 \times 200\text{ ps} = \mathbf{810\text{ ps}}$.
3. **Merged weighted CPI (`lw` drops to $4$):** $(4 \times 0.25) + (4 \times 0.10) + (4 \times 0.45) + (3 \times 0.20) = 1.00 + 0.40 + 1.80 + 0.60 = \mathbf{3.80}$.
4. **Merged time per instruction:** $3.80 \times 300\text{ ps} = \mathbf{1140\text{ ps}}$.
5. **Compare:** Because $1140\text{ ps} > 810\text{ ps}$, merging Steps 4 and 5 **slows the processor down** by a factor of $1140 / 810 = 38 / 27 \approx \mathbf{1.41}$.

**Check.** Confirm CPI drop directly: reducing `lw` by $1$ cycle on $25\%$ of instructions drops CPI by $1 \times 0.25 = 0.25$, giving $4.05 - 0.25 = 3.80$. That saves only $0.25 / 4.05 \approx 6.2\%$ of cycles while lengthening every cycle by $50\%$ ($300 / 200 = 1.5$), explaining the huge slowdown.

**Answer.** (a) Minimum $T_c$ rises from **200 ps** to **300 ps**.

(b) Average time per instruction worsens from **810 ps** to **1140 ps** (about **1.41 times slower**), proving why [Slide 11](#slide:L14-11) forbids combining memory access and register write in one cycle.
:::

{slides:L14-8}

:::question Speculative branch target calculation in Step 2 (ID) {#l14-q-speculative-branch-id}
In Step 2 (`ID`, [Slide 8](#slide:L14-8)), the datapath computes `ALUOut = PC + (sign-extend(IR[15:0]) << 2)` before knowing whether the instruction is a branch.

- **(a)** Suppose `beq $t0, $t1, -3` sits at address `0x00400100`. What value is in `PC` when Step 2 runs, and what branch target address is latched into `ALUOut`?
- **(b)** Why is this speculative calculation completely safe if the instruction turns out to be `add $s0, $s1, $s2` instead of `beq`, and how many cycles does precomputing the branch target in Step 2 save for `beq`?
:::

:::solution
**Given.** Instruction `beq $t0, $t1, -3` at `0x00400100`, with 16-bit signed immediate $-3$.

**Find.** (a) `PC` during Step 2 and the computed `ALUOut` target address. (b) Why it is safe for `add` and how many cycles it saves for `beq`.

**Method.** Apply Step 1's `PC + 4` update first, shift $-3$ left by 2 (multiply by $4$), add to the updated `PC`, and trace what `add` does with `ALUOut` in Step 3.

**(a) `PC` and `ALUOut` during Step 2.**

1. **Value of `PC` after Step 1 (`IF`):** `PC = 0x00400100 + 4 = 0x00400104`.
2. **Shifted byte offset:** $-3 \times 4 = -12 = -0\text{xC}$.
3. **Branch target in `ALUOut`:** `0x00400104 - 0x0000000C =` **`0x004000F8`** ($3$ instructions earlier than `0x00400104`).

**(b) Safety for `add` and cycles saved for `beq`.**

1. **Why it is safe for `add`:** Step 2 writes only to the internal register `ALUOut` while keeping `RegWrite = 0`, `MemWrite = 0` and `PCWrite = 0`. No programmer-visible state changes, and in Step 3 `add` simply overwrites `ALUOut` with `A + B`.
2. **Cycles saved for `beq`:** Because the single ALU is busy computing `A - B` in Step 3, precomputing the target address during the idle ALU cycle in Step 2 lets `beq` complete in **$3$ cycles** instead of needing a 4th cycle.

**Check.** Count 4-byte instructions backward from `0x00400104`: step 1 reaches `0x00400100`, step 2 reaches `0x004000FC`, step 3 reaches `0x004000F8`. Matches step 3 of part (a).

**Answer.** (a) During Step 2, `PC` holds **`0x00400104`** and `ALUOut` latches **`0x004000F8`**.

(b) It is safe for `add` because only internal `ALUOut` changes and Step 3 overwrites it; precomputing the target saves **$1$ clock cycle** on every `beq` (3 cycles instead of 4).
:::

## Multicycle Control Signals Across Every Step {slides:L14-23} {#l14-control-signals}

Unlike single-cycle control, a multicycle control unit drives different control values on *each cycle* of an instruction. The finite-state machine that generates them belongs to the next chapter (Lecture 16); here we establish all 12 control signals and their values in every step.

### Complete Multicycle Datapath with Control {slides:L14-23} {#l14-complete-control-datapath}

[Slide 23](#slide:L14-23) adds the first group of control lines and the `ALU control` block, which takes `ALUOp` and `IR[5:0]`. These lines are `IorD`, `MemRead`, `MemWrite`, `IRWrite`, `RegDst`, `RegWrite`, `MemtoReg`, `ALUSrcA`, 2-bit `ALUSrcB` and 2-bit `ALUOp`. {{fig:l14-datapath-control-1}} redraws this stage from [Slide 23](#slide:L14-23).

:::diagram l14-datapath-control-1
Multicycle datapath with Control I from Slide 23: basic datapath control signals and the ALU control block before adding branch and jump PC logic.
:::

:::explain
Start along the top amber arrows to find seven single-bit control signals: `IorD`, `MemRead`, `MemWrite`, `IRWrite`, `RegDst`, `RegWrite` and `ALUSrcA`. Look along the bottom amber arrows for `MemtoReg`, 2-bit `ALUSrcB`, and 2-bit `ALUOp` entering the amber `ALU control` ellipse alongside `IR[5:0]` (`funct`). Notice that branch and jump `PC` control lines are not yet added here.
:::

{slides:L14-24}

[Slide 24](#slide:L14-24) finishes the **complete multicycle MIPS datapath** by adding three pieces for `beq` and `j`:

1. **Jump address path:** shifts `IR[25:0]` left by 2 into 28 bits and concatenates `PC[31:28]` on the left.
2. **3-to-1 `PCSource` multiplexor (2-bit control):** chooses the next `PC` source from the ALU result `PC + 4` (`00`), `ALUOut` branch target (`01`), or the jump address (`10`).
3. **PC write-enable gates (`AND` and `OR`):** combines unconditional `PCWrite` for `IF` and `j` with `PCWriteCond` ANDed with the ALU's `Zero` flag for `beq`.

{{fig:l14-datapath-control-complete}} draws the complete controlled datapath from [Slide 24](#slide:L14-24).

:::diagram l14-datapath-control-complete
Complete multicycle MIPS datapath from Slide 24 with main Control unit, all 12 control outputs, jump address path, 3-input PCSource mux and PC write gates.
:::

:::explain
Start at the amber `Main Control` block at top center, fed by `IR[31:26]` (`Op`). Trace the red lines leaving its left side into the red `AND` and `OR` gates: `PCWriteCond` combines with blue `Zero` from the ALU, and the `OR` gate combines that product with `PCWrite` to clock `PC`. Look at the top right to see the blue `Jump address` block entering input `2` of the blue `PCSource` multiplexor alongside `ALU` (`0`) and `ALUOut` (`1`), looping green back to `PC`.
:::

To make the `PC` update paths easier to trace in isolation, {{fig:l14-pc-update-logic}} zooms in on the `PC` write-enable gates and `PCSource` multiplexor.

:::diagram l14-pc-update-logic
Focused view of PC write-enable gating and the 3-input PCSource multiplexor from Slides 24, 25, 29 and 30.
:::

:::explain
Start on the left panel to read the gating equation $\text{PCWr}^* = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})$: red `PCWriteCond` and blue `Zero` enter the red `AND` gate, whose output joins green `PCWrite` in the green `OR` gate. Look at the right panel to match the 2-bit blue `PCSource` selector against its three inputs: `00` for green `PC + 4`, `01` for amber `ALUOut`, and `10` for violet `Jump address`.
:::

:::formula PC write-enable gating {#l14-pc-gate-formula}
$$
\text{PCWr}^* = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})
$$
In Step 1 (`IF`) and Step 3 (`j`), `PCWrite = 1` writes `PC` unconditionally. In Step 3 (`beq`), `PCWrite = 0` and `PCWriteCond = 1`, so `PC` updates if and only if `Zero = 1`.
:::

### Control Signals Asserted in Every Step {slides:L14-25} {#l14-control-by-step}

Slides 25 through 34 step through the exact control signal values for all 10 execution sub-steps. Remember one vital rule for **don't-cares** (`X`): any write-enable signal (`PCWrite`, `PCWriteCond`, `MemWrite`, `IRWrite`, `RegWrite`) MUST be explicitly `0` whenever its state element should not change. A multiplexor select line such as `IorD`, `RegDst`, `MemtoReg` or `PCSource` is `X` whenever its downstream unit is idle.

- **Step 1 (`IF`, [Slide 25](#slide:L14-25)):** `MemRead = 1`, `IorD = 0`, `IRWrite = 1`, `ALUSrcA = 0`, `ALUSrcB = 01`, `ALUOp = 00` (`add`), `PCWrite = 1`, `PCSource = 00`. All other write enables (`MemWrite`, `RegWrite`, `PCWriteCond`) are `0`.

{slides:L14-26}

- **Step 2 (`ID`, [Slide 26](#slide:L14-26)):** `ALUSrcA = 0`, `ALUSrcB = 11`, `ALUOp = 00` (`add`). All write enables (`PCWrite`, `PCWriteCond`, `MemWrite`, `IRWrite`, `RegWrite`) and `MemRead` are `0`. Slide 26 repeats Slide 14's two RTL typos (`IR[20-15]` and misplaced parentheses).

{slides:L14-27}

- **Step 3 (`EX`, Memory reference `lw`/`sw`, [Slide 27](#slide:L14-27)):** `ALUSrcA = 1`, `ALUSrcB = 10`, and `ALUOp = 00` for `add`. All write enables and `MemRead` are `0`.

{slides:L14-28}

- **Step 3 (`EX`, R-type, [Slide 28](#slide:L14-28)):** `ALUSrcA = 1`, `ALUSrcB = 00`, and `ALUOp = 10` so ALU control decodes `funct` bits `IR[5:0]`. All write enables and `MemRead` are `0`.

{slides:L14-29}

- **Step 3 (`EX`, Branch `beq`, [Slide 29](#slide:L14-29)):** `ALUSrcA = 1`, `ALUSrcB = 00`, `ALUOp = 01` to subtract `A - B`, `PCWriteCond = 1`, `PCSource = 01` and `PCWrite = 0`. Note an erratum in [Slide 29](#slide:L14-29)'s hidden control text: it prints 3-bit ALU `Operation = 011` for branch comparison, whereas subtraction in our L10 3-bit ALU control code (`Bnegate`, `Operation`) is `110` (`sub`).

{slides:L14-30}

- **Step 3 (`EX`, Jump `j`, [Slide 30](#slide:L14-30)):** `PCWrite = 1`, `PCSource = 10`; ALU inputs (`ALUSrcA`, `ALUSrcB`, `ALUOp`) are all don't-cares (`X`) because the jump address bypasses the ALU.

{slides:L14-31}

- **Step 4 (`MEM`, Load `lw`, [Slide 31](#slide:L14-31)):** `MemRead = 1` and `IorD = 1`; all write enables are `0`, while `MDR` latches unconditionally.

{slides:L14-32}

- **Step 4 (`MEM`, Store `sw`, [Slide 32](#slide:L14-32)):** `MemWrite = 1`, `IorD = 1`; `MemRead = 0` and all other write enables are `0`.

{slides:L14-33}

- **Step 4 (`MEM`, R-type completion, [Slide 33](#slide:L14-33)):** `RegDst = 1` for `rd`, `RegWrite = 1`, and under canonical Slide 24 mux polarity `MemtoReg = 0` for `ALUOut`.

{slides:L14-34}

- **Step 5 (`WB`, Load completion `lw`, [Slide 34](#slide:L14-34)):** `RegDst = 0` for `rt`, `RegWrite = 1`, and under canonical Slide 24 mux polarity `MemtoReg = 1` for `MDR`.

Watch carefully for one **mux-label erratum** on [Slide 33](#slide:L14-33) and [Slide 34](#slide:L14-34): on Slides 5, 23, 24 and 25 to 32, the `MemtoReg` multiplexor places `ALUOut` at input `0` and `MDR` at input `1` (the standard textbook polarity). On Slides 33 and 34 only, the drawing swaps the `0` and `1` labels on the `MemtoReg` multiplexor (`0` = `MDR`, `1` = `ALUOut`), making their hidden values print `MemtoReg = 1` on Slide 33 and `MemtoReg = 0` on Slide 34. Always follow the canonical Slide 24 wiring (`MemtoReg = 0` for `ALUOut`, `MemtoReg = 1` for `MDR`) unless an exam explicitly draws a swapped mux.

The complete step-by-step control table (canonical Slide 24 polarity) summarizes all 10 cases:

| Step / Case | `PCWr` | `PCWrC` | `IorD` | `MemR` | `MemW` | `IRWr` | `Mem2R` | `PCSrc` | `ALUOp` | `SrcB` | `SrcA` | `RegW` | `RegDst` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 1: `IF` (all) | `1` | `0` | `0` | `1` | `0` | `1` | `X` | `00` | `00` | `01` | `0` | `0` | `X` |
| 2: `ID` (all) | `0` | `0` | `X` | `0` | `0` | `0` | `X` | `XX` | `00` | `11` | `0` | `0` | `X` |
| 3: `EX` (`lw`/`sw`) | `0` | `0` | `X` | `0` | `0` | `0` | `X` | `XX` | `00` | `10` | `1` | `0` | `X` |
| 3: `EX` (R-type) | `0` | `0` | `X` | `0` | `0` | `0` | `X` | `XX` | `10` | `00` | `1` | `0` | `X` |
| 3: `EX` (`beq`) | `0` | `1` | `X` | `0` | `0` | `0` | `X` | `01` | `01` | `00` | `1` | `0` | `X` |
| 3: `EX` (`j`) | `1` | `0` | `X` | `0` | `0` | `0` | `X` | `10` | `XX` | `XX` | `X` | `0` | `X` |
| 4: `MEM` (`lw`) | `0` | `0` | `1` | `1` | `0` | `0` | `X` | `XX` | `XX` | `XX` | `X` | `0` | `X` |
| 4: `MEM` (`sw`) | `0` | `0` | `1` | `0` | `1` | `0` | `X` | `XX` | `XX` | `XX` | `X` | `0` | `X` |
| 4: `MEM` (R-type) | `0` | `0` | `X` | `0` | `0` | `0` | `0` | `XX` | `XX` | `XX` | `X` | `1` | `1` |
| 5: `WB` (`lw`) | `0` | `0` | `X` | `0` | `0` | `0` | `1` | `XX` | `XX` | `XX` | `X` | `1` | `0` |

Short column labels above stand for `PCWrite`, `PCWriteCond`, `MemRead`, `MemWrite`, `IRWrite`, `MemtoReg`, `PCSource`, `ALUSrcB`, `ALUSrcA` and `RegWrite`.

:::widget multicycle-stepper seq=beq,j step=3
Inspect Cycle 3 for beq and then advance to Cycle 3 of j to contrast PCWriteCond with PCSource=01 against PCWrite with PCSource=10.
:::

:::pitfall Two classic control-signal exam errors {#l14-control-pitfalls}
- **Putting `X` (don't-care) on a write-enable signal.** Multiplexor select lines (`IorD`, `RegDst`, `MemtoReg`, `PCSource`) can safely be `X` when idle, yet write enables (`PCWrite`, `PCWriteCond`, `MemWrite`, `IRWrite`, `RegWrite`) must NEVER be `X`: an accidental `1` corrupts architectural state!
- **Setting `PCSource = 00` during `beq`.** In Step 3 of `beq`, the ALU computes `A - B`, so `PCSource = 00` would overwrite `PC` with the *difference* `A - B` (`0` when taken!) instead of the branch target stored in `ALUOut` (`PCSource = 01`).
:::

{slides:L14-27}

:::question Setting all multicycle control signals for two specific steps {#l14-q-control-signals-step}
Using the canonical Slide 24 multicycle datapath ({{fig:l14-datapath-control-complete}}), specify every control signal (`PCWrite`, `PCWriteCond`, `IorD`, `MemRead`, `MemWrite`, `IRWrite`, `MemtoReg`, `PCSource`, `ALUOp`, `ALUSrcB`, `ALUSrcA`, `RegWrite`, `RegDst`), marking genuine don't-cares as `X`, for:

- **(a)** Step 3 (`EX`) of `sw $t2, 16($s1)`.
- **(b)** Step 4 (`MEM`) of `add $t3, $t0, $t1`.
:::

:::solution
**Given.** Canonical Slide 24 multicycle datapath (`MemtoReg = 0` selects `ALUOut`, `MemtoReg = 1` selects `MDR`).

**Find.** All 13 control outputs (counting `PCWrite` and `PCWriteCond` separately) for Step 3 of `sw` and Step 4 of `add`.

**Method.** Write each step's RTL first, assert only the signals required by its active units and muxes, force all inactive write enables to `0`, and mark unused muxes as `X`.

**(a) Step 3 of `sw $t2, 16($s1)` (`ALUOut = A + sign-extend(IR[15:0])`).**

1. **Active ALU inputs:** `ALUSrcA = 1` (`A`), `ALUSrcB = 10` (sign-extended `16`), `ALUOp = 00` (`add`).
2. **Inactive state writes (must be `0`):** `PCWrite = 0`, `PCWriteCond = 0`, `MemRead = 0`, `MemWrite = 0`, `IRWrite = 0`, `RegWrite = 0`.
3. **Unused multiplexors (`X`):** `IorD = X`, `MemtoReg = X`, `PCSource = XX`, `RegDst = X`.

**(b) Step 4 of `add $t3, $t0, $t1` (`Reg[IR[15:11]] = ALUOut`).**

1. **Active register write:** `RegWrite = 1`, `RegDst = 1` for `rd = $t3`, and `MemtoReg = 0` for `ALUOut`.
2. **Inactive state writes (must be `0`):** `PCWrite = 0`, `PCWriteCond = 0`, `MemRead = 0`, `MemWrite = 0`, `IRWrite = 0`.
3. **Unused multiplexors and ALU (`X`):** `IorD = X`, `PCSource = XX`, `ALUOp = XX`, `ALUSrcB = XX`, `ALUSrcA = X`.

**Check.** Count write-enable signals set to `1`: in Step 3 of `sw`, zero architectural writes occur (`ALUOut` latches unconditionally); in Step 4 of `add`, exactly one architectural write (`RegWrite = 1`) occurs. Neither step accidentally asserts `IRWrite` or `MemWrite`.

**Answer.** (a) Step 3 of `sw`: **`ALUSrcA = 1`, `ALUSrcB = 10`, `ALUOp = 00`**; all write enables and `MemRead` are `0`; `IorD`, `MemtoReg`, `PCSource`, `RegDst` are `X`.

(b) Step 4 of `add`: **`RegWrite = 1`, `RegDst = 1`, `MemtoReg = 0`**; all other write enables and `MemRead` are `0`; `IorD`, `PCSource`, `ALUOp`, `ALUSrcB`, `ALUSrcA` are `X`.
:::

{slides:L14-29}

:::question Tracing PC write-enable gating and PCSource across four cases {#l14-q-pc-gating-trace}
Evaluate $\text{PCWr}^* = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})$ and the value written into `PC` from {{fig:l14-pc-update-logic}} for each case (assume `PC = 0x00400010` before Step 1, `ALUOut = 0x00400040` for the branch target, and jump address $= \text{0x00400200}$):

1. Step 1 (`IF`).
2. Step 3 of `beq` when `A == B` (`Zero = 1`).
3. Step 3 of `beq` when `A != B` (`Zero = 0`).
4. Step 3 of `j`.
:::

:::solution
**Given.** `PC` write-enable gate $\text{PCWr}^* = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})$; initial `PC = 0x00400010` (so `PC + 4 = 0x00400014`); branch target `ALUOut = 0x00400040`; jump target `0x00400200`.

**Find.** `PCWrite`, `PCWriteCond`, `Zero`, `PCWr*`, `PCSource` and the resulting `PC` value in all four cases.

**Method.** Look up `PCWrite`, `PCWriteCond` and `PCSource` for each step, evaluate the Boolean gate `PCWr*`, and update `PC` only when `PCWr* = 1`.

1. **Case 1 (Step 1 `IF`):** `PCWrite = 1`, `PCWriteCond = 0`, `PCSource = 00`. Gate gives $\text{PCWr}^* = 1 + (0 \cdot \text{Zero}) = 1 + 0 = 1$, writing `ALU result` $= \mathbf{0\text{x00400014}}$ into `PC`.
2. **Case 2 (Step 3 taken `beq`, `Zero = 1`):** `PCWrite = 0`, `PCWriteCond = 1`, `PCSource = 01`. Gate gives $\text{PCWr}^* = 0 + (1 \cdot 1) = 0 + 1 = 1$, writing `ALUOut` $= \mathbf{0\text{x00400040}}$ into `PC`.
3. **Case 3 (Step 3 untaken `beq`, `Zero = 0`):** `PCWrite = 0`, `PCWriteCond = 1`, `PCSource = 01`. Gate gives $\text{PCWr}^* = 0 + (1 \cdot 0) = 0 + 0 = 0$, leaving `PC` unchanged at **`0x00400014`**.
4. **Case 4 (Step 3 `j`):** `PCWrite = 1`, `PCWriteCond = 0`, `PCSource = 10`. Gate gives $\text{PCWr}^* = 1 + (0 \cdot \text{Zero}) = 1 + 0 = 1$, writing `Jump address` $= \mathbf{0\text{x00400200}}$ into `PC`.

Collected table:

| Case | `PCWrite` | `PCWriteCond` | `Zero` | `PCWr*` | `PCSource` | New `PC` |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| 1: Step 1 (`IF`) | `1` | `0` | `X` | `1` | `00` | `0x00400014` |
| 2: Taken `beq` | `0` | `1` | `1` | `1` | `01` | `0x00400040` |
| 3: Untaken `beq` | `0` | `1` | `0` | `0` | `01` | `0x00400014` (unchanged) |
| 4: Jump `j` | `1` | `0` | `X` | `1` | `10` | `0x00400200` |

**Check.** Confirm Case 3 stays sequential: because Step 1 already incremented `PC` to `0x00400014`, keeping `PCWr* = 0` in Step 3 automatically falls through to the next instruction without an extra cycle!

**Answer.** `PCWr*` equals **`1`**, **`1`**, **`0`** and **`1`** across Cases 1 to 4, updating `PC` to **`0x00400014`**, **`0x00400040`**, **`0x00400014` (unchanged)** and **`0x00400200`**.
:::

{slides:L14-34}

:::question Debugging an inverted MemtoReg signal on lw and add {#l14-q-swapped-memtoreg-debug}
A hardware bug inverts the `MemtoReg` control line on the canonical Slide 24 multicycle datapath (`0` = `ALUOut`, `1` = `MDR`), so `lw` Step 5 drives `MemtoReg = 0` and R-type Step 4 drives `MemtoReg = 1`. Assume `$s0 = 0x10010000`, `Memory[0x10010008] = 0x00000055`, `$t0 = 10` and `$t2 = 7`.

- **(a)** The processor executes `lw $t1, 8($s0)`. What value is wrongly written into `$t1` in Step 5, and why?
- **(b)** Immediately afterward, the processor executes `add $t3, $t0, $t2`. What value sits in `MDR` when Step 4 runs, and what wrong value is written into `$t3`?
:::

:::solution
**Given.** Canonical Slide 24 mux (`0` = `ALUOut`, `1` = `MDR`) with an inverted control bug: `lw` Step 5 sends `MemtoReg = 0` and `add` Step 4 sends `MemtoReg = 1`. Initial `$s0 = 0x10010000`, `Memory[0x10010008] = 0x00000055`, `$t0 = 10`, `$t2 = 7`.

**Find.** (a) Wrong value written into `$t1` by `lw`. (b) Contents of `MDR` during `add` Step 4 and wrong value written into `$t3`.

**Method.** Trace what both `ALUOut` and `MDR` hold at the write-back cycle of each instruction (remembering that `MDR` latches `Memory`'s output on every clock edge, including Step 1's instruction fetch!).

**(a) `lw $t1, 8($s0)` with inverted `MemtoReg = 0`.**

1. **Step 3 (`EX`):** `ALUOut` latches effective byte address `0x10010000 + 8 = 0x10010008`.
2. **Step 4 (`MEM`):** `MDR` latches loaded memory word `0x00000055`; `ALUOut` is still `0x10010008` (or ALU idle value if clocked; on Slide 24 `ALUOut` was last computed in Step 3, and in Step 4 ALU is unused, while on Slide 34 the swapped mux selects the `ALUOut` bus).
3. **Step 5 (`WB`):** With `MemtoReg = 0` selecting `ALUOut` instead of `MDR`, `$t1` receives the **memory address (from `ALUOut`, `0x10010008`)** rather than the loaded data `0x00000055`!

**(b) `add $t3, $t0, $t2` with inverted `MemtoReg = 1`.**

1. **Step 1 (`IF`) of `add`:** `Memory` reads the 32-bit machine encoding of `add $t3, $t0, $t2`. Because `Memory`'s read-data wire feeds both `IR` and `MDR`, `MDR` also latches the instruction's machine word in Step 1 (and no memory read occurs in Steps 2 to 4).
2. **Step 3 (`EX`):** `ALUOut` latches `10 + 7 = 17` (`0x00000011`).
3. **Step 4 (`MEM`):** With `MemtoReg = 1` selecting `MDR` instead of `ALUOut`, `$t3` receives **stale `MDR` (holding garbage / the fetched instruction word)** instead of `17`!

**Check.** Confirm what happens when `MemtoReg` is restored to canonical polarity: `lw` Step 5 sets `MemtoReg = 1` (`$t1 = 0x00000055`), and `add` Step 4 sets `MemtoReg = 0` (`$t3 = 17`).

**Answer.** (a) `lw` writes the **effective address from `ALUOut` (`0x10010008`)** into `$t1` instead of `0x00000055`.

(b) `add` writes **stale `MDR` (from `Memory`'s output, not the sum)** into `$t3` instead of `17`.
:::

## Quick Revision: Multicycle Datapath Implementation {slides:none} {#l14-rev-multicycle}

:::recap Multicycle datapath structure, steps and control {#l14-rev-card-1}
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| Hardware sharing | ==1 shared memory + 1 shared ALU==; no extra adders | [Multicycle approach](#l14-sharing-and-registers) |
| Five internal registers | ==`IR` (needs `IRWrite`), `MDR`, `A`, `B`, `ALUOut`== (clocked every cycle) | [Basic datapath](#l14-basic-multicycle-datapath) |
| Three new multiplexors | ==`IorD` (2-to-1), `ALUSrcA` (2-to-1), `ALUSrcB` (4-to-1)== | [Basic datapath](#l14-basic-multicycle-datapath) |
| Cycles per instruction class | ==`beq` and `j`: 3==; ==R-type and `sw`: 4==; ==`lw`: 5== | [Five steps](#l14-steps-3-4-5) |
| Shared steps | ==Step 1 (`IF`) and Step 2 (`ID`)== are identical for every instruction | [Steps 1 and 2](#l14-steps-1-2) |
| Step-balance rule | At most ==one ALU, one register-file, or one memory access== per cycle | [Steps 3 to 5](#l14-steps-3-4-5) |
| PC write-enable gate | ==$\text{PCWr}^* = \text{PCWrite} + (\text{PCWriteCond} \cdot \text{Zero})$== | [Control datapath](#l14-complete-control-datapath) |
| `PCSource` multiplexor | ==`00`: `PC + 4` (ALU), `01`: `ALUOut` (branch), `10`: jump address== | [Control datapath](#l14-complete-control-datapath) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| multicycle datapath | | #l14-multicycle-approach | Processor datapath that splits each instruction into 3 to 5 balanced one-cycle steps, sharing one memory and one ALU. |
| internal registers | programmer-invisible registers | #l14-sharing-and-registers | Non-architectural registers (`IR`, `MDR`, `A`, `B`, `ALUOut`) holding intermediate values across cycles of one instruction. |
| Instruction Register | IR | #l14-sharing-and-registers | Internal register latching the fetched 32-bit instruction in Step 1 (`IF`); controlled by `IRWrite` so it survives Steps 2 to 5. |
| Memory Data Register | MDR | #l14-sharing-and-registers | Internal register latching the data word read from memory in Step 4 (`MEM`) of `lw` until Step 5 (`WB`). |
| ALUOut | | #l14-sharing-and-registers | Internal register latching the ALU output at the end of a cycle for use in the next cycle (branch target, address or R-type result). |
| IorD | | #l14-basic-multicycle-datapath | Multiplexor select controlling the shared memory address: `0` selects `PC` (instruction fetch), `1` selects `ALUOut` (data access). |
| ALUSrcA | | #l14-basic-multicycle-datapath | Multiplexor select for ALU input A: `0` selects `PC`, `1` selects internal register `A`. |
| ALUSrcB | | #l14-basic-multicycle-datapath | Two-bit multiplexor select for ALU input B: `00` = `B`, `01` = `4`, `10` = `sign-extend(imm)`, `11` = `sign-extend(imm) << 2`. |
| Register Transfer Language | RTL | #l14-five-execution-steps | Concise notation describing exact register and memory data transfers occurring during each clock cycle. |
| Instruction Fetch | IF | #l14-five-execution-steps | Multicycle Step 1: fetches `Memory[PC]` into `IR` and increments `PC = PC + 4` in parallel. |
| Instruction Decode | ID | #l14-five-execution-steps | Multicycle Step 2: decodes opcode, reads `rs`/`rt` into `A`/`B`, and speculatively computes the branch target in `ALUOut`. |
| PCSource | | #l14-complete-control-datapath | Two-bit multiplexor select choosing the next `PC`: `00` = `PC + 4` from ALU, `01` = `ALUOut`, `10` = jump address. |
| PCWrite | | #l14-complete-control-datapath | Unconditional `PC` write-enable control signal, asserted during Step 1 (`IF`) and Step 3 (`j`). |
| PCWriteCond | | #l14-complete-control-datapath | Conditional `PC` write-enable control signal ANDed with `Zero`, asserted during Step 3 of `beq`. |
| IRWrite | | #l14-basic-multicycle-datapath | Write-enable control signal for `IR`, asserted strictly in Step 1 (`IF`) so later memory reads do not overwrite the instruction. |
| Case 1 | | | hide |
| Case 2 | | | hide |
| Case 3 | | | hide |
| Case 4 | | | hide |
| A | | | hide |
| B | | | hide |
| Step 1 | | | hide |
| Step 2 | | | hide |
| Step 3 | | | hide |
| Step 4 | | | hide |
| Step 5 | | | hide |
:::
