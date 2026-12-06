# Single Cycle Datapath Implementation {slides:L12-1} {#l12-single-cycle-datapath-implementation}

In [MIPS Instruction Set](#l4-mips-instruction-set), we saw how assembly instructions encode into 32-bit binary words. Now we build the hardware circuits that fetch those bits and carry out each instruction. This chapter constructs the **single-cycle datapath**, a hardware design that completes every instruction in one clock cycle.

## Processor Styles, Logic Elements, and the Register File {slides:L12-2} {#l12-styles-elements-regfile}

Before wiring memories, registers, and adders together, we need three foundations. First, we choose the core MIPS subset and compare processor implementation styles. Second, we separate logic that computes from hardware that remembers state across clock edges. Third, we open the MIPS register file to see how it reads two registers and writes one in the same cycle.

### Target MIPS Subset and Processor Implementation Styles {slides:L12-3} {#l12-styles}

[Slide 2](#slide:L12-2) introduces our agenda: implementing the single-cycle datapath for core arithmetic, memory, and branch instructions (`add`, `and`, `sub`, `or`, `lw`, `sw`, `beq`, `bne`). [Slide 3](#slide:L12-3) frames the standard textbook MIPS subset across all three instruction formats from [MIPS Instruction Set](#l4-mips-instruction-set):

- **Arithmetic-logic instructions (R-format):** `add`, `sub`, `and`, `or`, and `slt`.
- **Memory-reference instructions (I-format):** `lw` and `sw`.
- **Control-flow instructions:** I-format `beq` and J-format `j`. Jump datapath wiring is added in [Single Cycle Control Unit](#l13-single-cycle-control-unit).

Notice that [Slide 2](#slide:L12-2) lists `bne` in the agenda while [Slide 3](#slide:L12-3) focuses on `slt`, `beq`, and `j`. Once the datapath supports `beq`, adding `bne` only inverts the branch zero test in the control unit.

{slides:L12-4}

[Slide 4](#slide:L12-4) compares the three **processor implementation styles** studied across this course (**Processor styles comparison table**):

| Style | How each instruction runs | Key advantage or disadvantage |
| :- | :- | :- |
| **Single-cycle** | Completes one instruction in 1 long clock cycle | Simple, yet every instruction waits for the slowest instruction |
| **Multicycle** | Splits execution into steps, 1 step per shorter clock cycle | Each instruction uses only as many cycles as it needs |
| **Pipelined** | Runs 1 step per instruction each cycle, overlapping many instructions | High throughput like an assembly line |

{slides:L12-8}

[Slide 8](#slide:L12-8) explains why we study the single-cycle processor first even though it is impractical in real chips. Every instruction begins on one rising (or falling) clock edge and finishes before the next matching edge. Because every instruction shares the same fixed clock period, the clock must stretch to fit the slowest instruction class (`lw`). A multicycle design avoids this penalty by letting quicker instructions finish in fewer cycles. Still, single-cycle wiring is the cleanest starting point before adding multicycle state or pipeline stages.

### Combinational Versus State Elements and Clocking {slides:L12-5} {#l12-comb-vs-state}

Every hardware block inside a datapath (the units and wires that hold and process data) falls into one of two categories:

- **Combinational elements:** behave as pure input-to-output functions with no internal memory. Examples include logic gates, adders, multiplexors, and the arithmetic logic unit (ALU, from [ALU Design](#l10-alu-design)). A combinational unit cannot store data from one clock cycle to the next.
- **State elements:** contain internal storage that retains bits across clock cycles. Examples include the program counter (**PC**), the register file, and main memory. Together, all state elements define the **state of the machine** at any instant.

[Slide 5](#slide:L12-5) shows **edge-triggered clocking**. Combinational logic safely reads a state element and writes back to another, or even the *same*, state element in one cycle. A state element presents its stored value right after one clock edge. Combinational logic computes the new output during the cycle, and the destination state element latches that new value only at the next clock edge.

{{fig:l12-comb-state-clock}} shows both transfer patterns above a single edge-triggered clock cycle.

:::diagram l12-comb-state-clock
Combinational logic between state elements, same-element read and write in one cycle, and the edge-triggered clock cycle from Slide 5.
:::

:::explain
This figure shows two datapath patterns above an amber clock waveform. On the upper left, green State element 1 feeds blue combinational logic, whose output feeds green State element 2. On the upper right, a single green state element feeds violet combinational logic, whose output loops back to the same state element. At the bottom, the amber square wave marks one clock cycle between two rising edges. Check why the upper-right loop can safely update `PC` to `PC + 4` in one cycle without corrupting the read value before the next rising edge.
:::

### The Register File and Its Read and Write Ports {slides:L12-6} {#l12-register-file}

MIPS arithmetic reads two source registers and writes one destination register inside the same clock cycle. [Slide 6](#slide:L12-6) defines the **register file** as a state element holding 32 registers built from arrays of **D flip-flops** (clocked 1-bit storage cells). Its external interface provides **two read ports** and **one write port**:

- **Read register 1 and Read register 2 (`RN1`, `RN2`, each 5 bits):** select any two of the 32 registers ($2^5 = 32$).
- **Read data 1 and Read data 2 (`RD1`, `RD2`, each 32 bits):** output the 32-bit contents of the two selected registers.
- **Write register `WN` (5 bits) and Write data `WD`:** select which register to overwrite and carry its new 32-bit value.
- **Write (`RegWrite`, 1-bit control) and Clock:** a register changes state only when `Write` is asserted (`1`) at the active clock edge.

{{fig:l12-regfile-interface}} displays all seven signal ports of the MIPS register file.

:::diagram l12-regfile-interface
MIPS register file interface with two 5-bit read ports, one 5-bit write port, 32-bit data lines, Write control, and Clock.
:::

:::explain
This figure shows the green Register File box with inputs on the left and outputs on the right. Blue `Clock` enters on top, and amber `Write` (`RegWrite`) enters at the bottom. Slashes mark bus widths: three 5-bit register numbers and one 32-bit `Write data` bus enter on the left. Two 32-bit `Read data` buses exit on the right. Notice that `Write` controls only writing, not reading. Check which inputs are 5 bits wide versus 32 bits wide and explain why.
:::

{slides:L12-7}

How do circuits inside the register file connect 32 registers to two simultaneous reads and one clocked write? [Slide 7](#slide:L12-7) opens both halves:

- **Read ports:** built with a pair of 32-to-1 multiplexors (MUXes), each driven by a 5-bit read register number (`RN1` or `RN2`). Because multiplexors are combinational, both reads work continuously without waiting for a clock edge. ([Slide 7](#slide:L12-7) calls these "5 bit multiplexors for 32 registers", referring to the 5-bit select input.)
- **Write port:** built with a **5-to-32 decoder** whose 32 one-hot outputs feed 32 AND gates alongside the `Write` control signal and `Clock`. Only the selected register receives a clock pulse at the clock edge, latching the 32-bit `Write data` bus into its D flip-flops.

Note a source erratum on [Slide 7](#slide:L12-7). The textbook figure prints `"n-to-1 decoder"` inside the decoder box, while the green caption right below correctly says **5-to-32 decoder**. A decoder expands $k$ select bits into $2^k$ lines (`5-to-32`), never `n-to-1`.

{{fig:l12-regfile-ports}} diagrams the read multiplexors on the left and the corrected 5-to-32 decoder write port on the right.

:::diagram l12-regfile-ports
Internal structure of the register file: two 32-to-1 multiplexors implement the read ports, while a 5-to-32 decoder and AND gates implement the clocked write port.
:::

:::explain
The dashed left box implements both read ports. All 32 green registers connect to two blue 32-to-1 MUXes, controlled by 5-bit `RN1` and `RN2` to output `RD1` and `RD2`. The dashed right box implements the write port. Five-bit `WN` feeds the amber 5-to-32 decoder, and each output enters a violet AND gate with `Write` and blue `Clock`. The green 32-bit `Write data` bus fans out to every register's `D` input, yet only the selected register updates on the clock edge. Find which register changes if `WN = 1` and `Write = 0` when the clock edge arrives.
:::

:::question Reading and writing the same register in one single clock cycle {#l12-q-regfile-read-write}
Consider `add $s0, $s0, $s1` executing in a single-cycle MIPS datapath when `$s0 = 10` and `$s1 = 4`. Explain how the register file reads old `$s0 = 10` and writes new `$s0 = 14` in the same cycle without mixing them.
:::

:::solution
**Answer.** During the clock cycle, the combinational read multiplexors output the old values `$s0 = 10` and `$s1 = 4`. The edge-triggered D flip-flops ignore `Write data = 14` until the closing clock edge, when the 5-to-32 decoder and AND gate latch `14` into `$s0`.

**Why.**

1. Right after the starting clock edge, `$s0`'s D flip-flops hold `10` and `$s1`'s hold `4`.
2. Setting `RN1 = 16` (`$s0`) and `RN2 = 17` (`$s1`) drives the two combinational 32-to-1 read multiplexors to output `RD1 = 10` and `RD2 = 4`.
3. The combinational ALU adds $10 + 4 = 14$ and sends `14` to `WD`, while `WN = 16` selects `$s0`'s AND gate via the 5-to-32 decoder.
4. Because D flip-flops update only on the active clock edge, `$s0` stays `10` all cycle. The closing edge then latches `14` cleanly.

**Common wrong answer.** "As soon as the ALU outputs `14`, `$s0` updates to `14`, which feeds back into the ALU and turns the sum into `18`." That ignores edge-triggered clocking: combinational wires settle during the cycle, while state elements change only once at the clock edge.
:::

## Building the Datapath Piece by Piece {slides:L12-9} {#l12-datapath-pieces}

Designing the full single-cycle datapath at once would look overwhelming. Instead, we build one small datapath slice for each instruction class. We then merge those slices using multiplexors wherever two classes drive the same input.

### Instruction Fetch and PC Increment {slides:L12-9} {#l12-fetch-datapath}

Every MIPS instruction starts with two fixed actions. First, it reads the 32-bit instruction from memory at `PC`. Second, it computes `PC + 4` for the next word-aligned instruction. [Slide 9](#slide:L12-9) introduces the three hardware units for this stage:

1. **Program counter (`PC`):** a 32-bit register holding the byte address of the current instruction.
2. **Instruction memory:** a state element (read-only during normal execution) that takes a 32-bit `Read address` and outputs the 32-bit `Instruction`.
3. **Dedicated `+4` adder:** a combinational ALU wired permanently to perform addition (`PC + 4`).

{slides:L12-10}

[Slide 10](#slide:L12-10) summarizes the fetch stage in two register transfers executed in parallel during the cycle:

$$\text{Instruction} \leftarrow \text{MEM}[\text{PC}], \qquad \text{PC} \leftarrow \text{PC} + 4.$$

{{fig:l12-fetch-datapath}} wires these three units together and highlights the `PC + 4` feedback loop.

:::diagram l12-fetch-datapath
Instruction fetch and PC increment datapath: PC feeds both Instruction Memory and a dedicated +4 adder that updates PC each cycle.
:::

:::explain
This figure connects the green `PC` register to both the blue `Instruction Memory` and the amber `Add` unit. Follow the green wire out of `PC`. It splits at the dot to feed `Read address` and the top input of the adder alongside constant `4`. The adder's output loops back across the top to update `PC` at the next clock edge, while blue `Instruction` exits to the right. Check why the constant input to the adder is `4` rather than `1`.
:::

### R-Type Datapath {slides:L12-11} {#l12-rtype-datapath}

Next, consider R-type arithmetic and logic instructions (`add`, `sub`, `and`, `or`, `slt`). [Slide 11](#slide:L12-11) shows the two hardware units they need: the **Register File** and the ALU. The ALU takes two 32-bit inputs and an `ALU operation` control signal. It produces a 32-bit `ALU result` plus a 1-bit `Zero` flag (`1` when `ALU result` is `0`).

{slides:L12-12}

[Slide 12](#slide:L12-12) wires the R-type instruction fields straight into those two units for `add rd, rs, rt` ($\text{R}[\texttt{rd}] \leftarrow \text{R}[\texttt{rs}] + \text{R}[\texttt{rt}]$):

- Bits 25 to 21 (`rs`) feed `RN1` (Read register 1), sending `R[rs]` out on `RD1` to the ALU's top input.
- Bits 20 to 16 (`rt`) feed `RN2` (Read register 2), sending `R[rt]` out on `RD2` to the ALU's bottom input.
- Bits 15 to 11 (`rd`) feed write register `WN`, while `ALU result` loops back to write data `WD` with `RegWrite = 1`.

{{fig:l12-rtype-datapath}} shows the exact bit-field wiring and ALU feedback loop for R-type instructions.

:::diagram l12-rtype-datapath
R-type datapath for add rd, rs, rt: rs and rt select two source registers for the ALU, and the ALU result feeds back to write register rd.
:::

:::explain
At the top, the R-type bar sends three blue 5-bit fields (`rs`, `rt`, `rd`) into `RN1`, `RN2`, and `WN` of the green Register File. Follow the amber data path out of `RD1` and `RD2` into the amber ALU, controlled by violet `ALU operation`. The 32-bit amber `ALU result` loops beneath the register file back into `WD`, while violet `RegWrite = 1` enables the write at the clock edge. Check which output of the ALU (grey `Zero` or amber `ALU result`) is unused by `add`.
:::

### Load and Store Datapath {slides:L12-13} {#l12-load-store-datapath}

Load word (`lw`) and store word (`sw`) compute a 32-bit byte address by adding base register `R[rs]` to a signed 16-bit offset. [Slide 13](#slide:L12-13) adds two new datapath elements:

1. **Sign-extension unit (`Sign-extend`):** combinational logic that widens the 16-bit signed `offset` (bits 15 to 0) to 32 bits. It copies bit 15 across bits 31 to 16.
2. **Data memory unit:** a state element with 32-bit `ADDR`, `WD`, and `RD` ports. Control lines `MemRead` and `MemWrite` govern `lw` reads and `sw` writes.

{slides:L12-14}

[Slide 14](#slide:L12-14) traces `lw rt, offset(rs)`:

$$\text{R}[\texttt{rt}] \leftarrow \text{MEM}[\text{R}[\texttt{rs}] + \text{sign\_extend}(\text{offset})].$$

Here `rs` feeds `RN1`, the 16-bit offset passes through `Sign-extend` into the ALU's bottom input, and the ALU adds them to form `Data memory ADDR`. With `MemRead = 1` and `MemWrite = 0`, memory outputs the loaded word on `RD`, which loops back to `Register File WD` with `WN = rt` and `RegWrite = 1`.

{slides:L12-15}

[Slide 15](#slide:L12-15) traces `sw rt, offset(rs)`:

$$\text{MEM}[\text{R}[\texttt{rs}] + \text{sign\_extend}(\text{offset})] \leftarrow \text{R}[\texttt{rt}].$$

The address calculation is identical to `lw`. However, `rt` now feeds `RN2`, so `RD2` carries the 32-bit word to store straight into `Data memory WD`. Setting `MemWrite = 1`, `MemRead = 0`, and `RegWrite = 0` writes the word to memory without touching any register.

{{fig:l12-load-store-datapath}} unites both `lw` and `sw` paths around the Sign-extend unit and Data Memory.

:::diagram l12-load-store-datapath
Load and store datapath adding the 16-to-32 Sign-extend unit and Data Memory: lw writes Read data back to rt, while sw writes RD2 to memory.
:::

:::explain
This figure adds the blue `Sign-extend` oval and violet `Data Memory` box to the register file and ALU. Blue lines split the instruction on the left into `rs`, `rt`, and the 16-bit offset entering `Sign-extend`. Its 32-bit output enters the bottom of the amber ALU alongside amber `RD1`. The ALU sends the computed address to `Data Memory ADDR`. Follow the two data paths: violet carries `sw` write data from `RD2` to `Data Memory WD`. Green carries the `lw` word from `Data Memory RD` back to `Register File WD`. Compare which path is active when `MemWrite = 1` and `MemRead = 0`.
:::

### Merging Fetch, R-Type, and Load/Store with Multiplexors {slides:L12-16} {#l12-merge-r-mem-fetch}

Look at what collides when we combine the R-type datapath ([Slide 12](#slide:L12-12)) with the load/store datapath ([Slide 13](#slide:L12-13)). Two hardware inputs receive two different wires depending on the instruction:

1. **Bottom ALU input (`ALUSrc` MUX):** R-type needs `Read data 2` (`RD2`), whereas `lw` and `sw` need the 32-bit sign-extended offset. [Slide 16](#slide:L12-16) inserts a 2-to-1 multiplexor controlled by **`ALUSrc`** (`0` for `RD2`, `1` for `Sign-extend`).
2. **Register File `Write data` (`MemtoReg` MUX):** R-type writes `ALU result`, whereas `lw` writes `Data memory Read data`. [Slide 16](#slide:L12-16) inserts a 2-to-1 multiplexor controlled by **`MemtoReg`** (`0` for `ALU result`, `1` for `Data memory Read data`).

Two subtle details on [Slide 16](#slide:L12-16) deserve a quick note. First, Slides 16, 18, and 20 label `ALU operation` as 4 bits. Slides 11 to 15, 17, and 21 to 24 show 3 bits from an earlier edition. Exact ALU control logic is derived in [Single Cycle Control Unit](#l13-single-cycle-control-unit). Second, R-type writes to `rd` while `lw` writes to `rt`. The `RegDst` multiplexor choosing between bits 20 to 16 and bits 15 to 11 is also added in [Single Cycle Control Unit](#l13-single-cycle-control-unit).

{slides:L12-17}

[Slide 17](#slide:L12-17) attaches the instruction fetch datapath to the left and makes two crucial single-cycle architectural points:

- **Why a separate `+4` adder?** Because `PC + 4` and the main ALU operation happen during the **same single clock cycle**, one ALU cannot do both jobs.
- **Why separate Instruction Memory and Data Memory?** Instruction fetch and data access (`lw` or `sw`) happen in the same single clock cycle. One single-port memory cannot serve both at once.

{{fig:l12-combined-fetch-r-mem}} shows this merged datapath with both multiplexors, the separate `+4` adder, and both separate memories.

:::diagram l12-combined-fetch-r-mem
Combined fetch, R-type, and load/store datapath showing why ALUSrc, MemtoReg, a separate +4 adder, and separate Instruction and Data memories are required in one cycle.
:::

:::explain
Read this merged datapath from left to right. Green `PC` feeds both the amber `+4` adder on the top left and the blue `Instr. Mem.` below it. Blue instruction bits feed green `Registers` and blue `Sign-ext`. The amber `ALUSrc` MUX chooses between `RD2` and `Sign-ext` for the amber ALU, while a green tap carries `RD2` straight to violet `Data Mem.` for `sw`. On the far right, the green `MemtoReg` MUX chooses between `Data Mem.` output and the amber ALU bypass wire before looping back to `Registers`. Find the two units that had to be duplicated because every instruction completes in one clock cycle.
:::

### Branch Datapath {slides:L12-18} {#l12-branch-datapath}

Conditional branch `beq rs, rt, offset` has two jobs to finish in the same single clock cycle: test whether `R[rs]` equals `R[rt]`, and compute the branch target address. [Slide 18](#slide:L12-18) lists the steps:

1. **Read register operands:** read `R[rs]` (`RD1`) and `R[rt]` (`RD2`) from the register file.
2. **Compare operands in the ALU:** subtract `RD1 - RD2` and inspect the ALU's **`Zero`** output (`Zero = 1` when `R[rs] == R[rt]`).
3. **Compute the branch target address in parallel:**
   - Sign-extend the 16-bit signed word displacement to 32 bits.
   - **Shift left 2** (`<< 2`) to convert words to bytes (multiplying by 4).
   - Add that shifted byte offset to `PC + 4` (already computed by the fetch adder) using a dedicated **branch adder**.

{slides:L12-19}

[Slide 19](#slide:L12-19) wires the branch datapath together for `beq rs, rt, offset`:

$$\text{if } (\text{R}[\texttt{rs}] = \text{R}[\texttt{rt}]) \text{ then } \text{PC} \leftarrow (\text{PC} + 4) + (\text{sign\_extend}(\text{offset}) \ll 2).$$

Note a tiny notation slip on [Slide 19](#slide:L12-19). Its equation prints `s_extend(offset<<2)`, whereas its own circuit (and [Slide 18](#slide:L12-18)) puts `EXTND` *before* `<< 2`. Shifting a 16-bit signed offset left by 2 before sign-extending would discard its top 2 bits and could flip its sign.

{{fig:l12-branch-datapath}} shows both parallel paths of `beq`: the ALU equality check below and the branch target calculation above.

:::diagram l12-branch-datapath
Branch datapath for beq rs, rt, offset: the ALU subtracts registers to produce Zero, while Sign-extend, Shift left 2, and a branch adder compute the target address.
:::

:::explain
This figure splits `beq` into two parallel tracks leaving the green Register File and blue `Sign-extend` unit. On the lower amber track, `RD1` and `RD2` enter the amber ALU set to `Sub`, outputting amber `Zero` to branch control logic. On the upper track, the 32-bit sign-extended offset enters the violet `<< 2` shifter. The green `Add` unit then adds it to `PC + 4` to produce `Branch target`. Check why `Sign-extend` must sit before `<< 2` rather than after it.
:::

:::question Why a single-cycle datapath needs separate memories and three adders {#l12-q-separate-units}
Look at the single-cycle MIPS datapath in Figure 7 and Figure 9. It uses two memories (Instruction Memory and Data Memory) and three addition units: the `+4` adder, branch adder, and main ALU. Explain why sharing one memory and one ALU is impossible in a single-cycle design.
:::

:::solution
**Answer.** In a single-cycle processor, every combinational and memory unit can produce only one result per clock cycle. During `lw`, both memories work at once; during `beq`, all three addition units work at once. Sharing one memory or one ALU would therefore create a conflict.

**Why.**

1. **Two memories:** during `lw`, the processor reads the 32-bit instruction word and the 32-bit data word inside the same clock cycle. One single-port memory cannot serve two different addresses at once.
2. **Three addition units:** during `beq`, three additions or subtractions happen within one cycle. The fetch adder computes `PC + 4`, the branch adder adds the shifted offset, and the main ALU computes `R[rs] - R[rt]`.
3. A multicycle processor removes this duplication by spreading fetch, ALU execution, and memory access across different cycles. One shared memory and one ALU can then serve different roles in different cycles.

**Common wrong answer.** "Two memories are needed only to double total memory capacity." Even with the exact same total capacity, a single-cycle datapath still needs separate instruction and data ports so both reads happen in one cycle.
:::

:::question Multiplexor choices and active units across instruction classes {#l12-q-mux-wiring}
For each of the four instructions `sub $s0, $t1, $t2`, `lw $t0, 12($s1)`, `sw $t0, 12($s1)`, and `beq $s0, $s1, Label` (when taken), state:
1. Which input `ALUSrc` selects (`RD2` or `Sign-extend`).
2. Which input `MemtoReg` selects (`ALU result`, `Data memory RD`, or unused/don't care because `RegWrite = 0`).
3. Which input `PCSrc` selects (`PC + 4` or `Branch target`).
:::

:::solution
**Answer.**
- `sub`: `ALUSrc` selects `RD2`; `MemtoReg` selects `ALU result`; `PCSrc` selects `PC + 4`.
- `lw`: `ALUSrc` selects `Sign-extend`; `MemtoReg` selects `Data memory RD`; `PCSrc` selects `PC + 4`.
- `sw`: `ALUSrc` selects `Sign-extend`; `MemtoReg` is unused (`RegWrite = 0`); `PCSrc` selects `PC + 4`.
- Taken `beq`: `ALUSrc` selects `RD2`; `MemtoReg` is unused (`RegWrite = 0`); `PCSrc` selects `Branch target`.

**Why.**

1. `sub` and `beq` operate on two registers (`RD1` and `RD2`), so `ALUSrc` selects `RD2`. `lw` and `sw` add base register `RD1` to the sign-extended 16-bit offset, so `ALUSrc` selects `Sign-extend`.
2. Only `sub` and `lw` write to the register file (`RegWrite = 1`): `sub` uses `ALU result`, while `lw` uses `Data memory RD`. Both `sw` and `beq` set `RegWrite = 0`, so whatever exits the `MemtoReg` multiplexor is ignored.
3. Non-branch instructions (`sub`, `lw`, `sw`) advance sequentially to `PC + 4`, whereas a taken `beq` loads `Branch target` into `PC` via `PCSrc`.

**Common wrong answer.** Saying `beq` selects `Sign-extend` on `ALUSrc` because `beq` has a 16-bit offset. In `beq`, the offset goes to the separate branch adder via `<< 2`, while the main ALU compares `RD1` and `RD2`, so `ALUSrc` must select `RD2`.
:::

## The Complete Single-Cycle Datapath and Instruction Traces {slides:L12-20} {#l12-complete-datapath}

With fetch, R-type, load/store, and branch slices complete, only one multiplexor remains to tie the entire single-cycle processor together. Next we assemble the full datapath and trace active paths for `add`, `lw`, `sw`, and `beq`. We then measure how the longest path sets the clock cycle time.

### Assembling the Complete Single-Cycle Datapath {slides:L12-20} {#l12-complete-assembly}

[Slide 20](#slide:L12-20) drops the branch datapath right into the top of the merged datapath from [Slide 17](#slide:L12-17). Adding the branch adder creates a second candidate for the next `PC`: either `PC + 4` for sequential execution or the branch target for a taken `beq`. Therefore, [Slide 20](#slide:L12-20) adds a third 2-to-1 multiplexor controlled by **`PCSrc`**, whose output loops back to `PC`.

Both adders at the top run every cycle. The left adder computes `PC + 4`, while the right branch adder computes `(PC + 4) + (sign_extend(offset) << 2)` in parallel. Meanwhile, the main ALU computes arithmetic, memory addresses, or `Zero` for `beq`. The control unit that generates these signals, plus `RegDst` and jump wiring, is designed in [Single Cycle Control Unit](#l13-single-cycle-control-unit).

{{fig:l12-complete-datapath}} presents the complete single-cycle datapath with the newly added branch section outlined in red.

:::diagram l12-complete-datapath
The complete single-cycle MIPS datapath uniting instruction fetch, register file, ALU, data memory, sign-extend, branch adder, and all three multiplexors.
:::

:::explain
This figure combines every unit of the single-cycle datapath. Follow green `PC` into blue `Instr. Mem.` and the amber `+4` adder at the upper left. Inside the dashed red box, violet `<< 2`, the amber branch `Add` unit, and the green `PCSrc` MUX form the branch path. Its output loops back across the top to `PC`. Across the lower half, blue instruction bits drive green `Register File` and blue `Sign ext`. They then feed the amber `ALUSrc` MUX, amber `ALU`, violet `Data Mem.`, and green `MemtoReg` MUX looping back to `Register File`. Trace all three multiplexors (`ALUSrc`, `MemtoReg`, `PCSrc`) and list the two inputs entering each one.
:::

:::steps Tracing wire values and critical-path delay on the single-cycle datapath {#l12-trace-steps}
Applies to `add`, `sub`, `and`, `or`, `slt`, `lw`, `sw`, and `beq` on the single-cycle datapath.

1. **Fetch stage:** read the instruction at `PC` from Instruction Memory and compute `PC + 4` in the `+4` adder.
2. **Decode and register read:** extract `rs` (`RN1`), `rt` (`RN2`), `rd` or `rt` (`WN`), and the 16-bit offset (sign-extended to 32 bits). Read `RD1 = R[rs]` and `RD2 = R[rt]`.
3. **Execute stage:** select the ALU's second input via `ALUSrc` (`RD2` for R-type/`beq`, sign-extended offset for `lw`/`sw`) and compute `ALU result` and `Zero`. For `beq`, also compute `(PC + 4) + (sign_extend(offset) << 2)` in the branch adder.
4. **Memory stage (load/store only):** `lw` reads `MEM[ALU result]` (`MemRead = 1`); `sw` writes `RD2` to `MEM[ALU result]` (`MemWrite = 1`). R-type and `beq` skip Data Memory (`MemRead = MemWrite = 0`).
5. **Writeback and PC update:** `add` and `lw` write `MemtoReg` output to `WN` (`RegWrite = 1`). At the closing clock edge, `PCSrc` loads `PC + 4` or the branch target into `PC`.
6. **Critical-path delay:** sum the delays of the units along the longest serial path from `PC` to the final state-element input (`Register File WD`, `Data Memory`, or `PC`). The slowest instruction class sets the minimum single-cycle clock period.
:::

### Tracing add, lw, sw, and beq Through the Datapath {slides:L12-21} {#l12-instruction-traces}

Slides 21 to 24 trace the exact active wires (highlighted in color while unused wires stay idle) for each of the four representative instructions.

#### 1. Execution of `add rd, rs, rt` {slides:L12-21} {#l12-exec-add}

[Slide 21](#slide:L12-21) highlights `add rd, rs, rt`. Along the top green track, `PC` indexes Instruction Memory while the `+4` adder feeds `PC + 4` through `PCSrc` back into `PC`. Along the main data track, `rs`, `rt`, and `rd` drive `RN1`, `RN2`, and `WN`. Both `RD1` and `RD2` enter the ALU (`ALUSrc` selects `RD2`), and `ALU result` bypasses Data Memory completely, flowing through `MemtoReg` back into `Register File WD`. Sign-extend, `<< 2`, the branch adder, and Data Memory are all idle.

{{fig:l12-trace-add}} highlights the active wires for `add` while fading unused units to grey.

:::diagram l12-trace-add
Active datapath for add rd, rs, rt (Slide 21): PC updates to PC + 4, registers rs and rt feed the ALU, and the ALU result bypasses Data Memory back to Register File WD.
:::

:::explain
This figure highlights only the active paths of `add rd, rs, rt` and fades idle hardware (`Sign ext`, `<< 2`, branch `Add`, and `Data Mem.`) to grey. Green traces the `PC + 4` loop through the top `PCSrc` MUX back to `PC`. Blue traces the 5-bit fields `rs`, `rt`, and `rd` from `Instr. Mem.` into `Register File`. Amber traces `RD1` and `RD2` through the `ALUSrc` MUX and `ALU`, then beneath idle `Data Mem.` through the `MemtoReg` MUX back into `WD`. Check why `Data Mem.` stays grey even though `ALU result` connects to its `ADDR` input in the full circuit.
:::

#### 2. Execution of `lw rt, offset(rs)` {slides:L12-22} {#l12-exec-lw}

[Slide 22](#slide:L12-22) highlights `lw rt, offset(rs)`, the **longest path** in the entire single-cycle processor because it uses every major stage in series. Instruction Memory feeds `rs` (`RN1`), `rt` (`WN`), and the 16-bit offset into `Sign-extend`. The ALU adds `RD1` and the sign-extended offset (`ALUSrc` selects `Sign-extend`) to produce the violet memory address `ADDR`. Data Memory reads that word (`MemRead = 1`), and `MemtoReg` routes `Data memory RD` back to `Register File WD` (`RegWrite = 1`). Meanwhile `PC` updates to `PC + 4`.

{{fig:l12-trace-lw}} highlights the full five-stage serial path of `lw`.

:::diagram l12-trace-lw
Active datapath for lw rt, offset(rs) (Slide 22): ALU adds RD1 and sign-extended offset, Data Memory reads that address, and MemtoReg routes Read data back to WD.
:::

:::explain
This figure highlights the active path of `lw rt, offset(rs)` across all five major stages. Green carries `PC` to `Instr. Mem.` and loops `PC + 4` back to `PC`. Blue carries `rs`, `rt` (into `WN`), and the 16-bit offset through `Sign ext` and the `ALUSrc` MUX into the bottom of the ALU. Amber `RD1` enters the top of the ALU, and violet carries the memory address to `Data Mem.`. Amber then carries the loaded word through `MemtoReg` back to `Register File WD`. Count how many major colored blocks (`Instr. Mem.`, `Register File`, `ALU`, `Data Mem.`, and `Register File` writeback) sit in series on this path.
:::

:::example Concrete wire-value trace for `lw $t1, 16($s0)` {#l12-ex-wire-lw}
**Given.** Instruction `lw $t1, 16($s0)` at `PC = 0x0040 0004`, with `$s0` (`$16`) $= \texttt{0x1000 0100}$, `$t1` $= 9$, and `MEM[0x1000 0110]` $= \texttt{0x0000 002A}$.

**Find.** The values on `PC + 4`, `RN1`, `WN`, `RD1`, `Sign-extend out`, `ALU result`, `Data memory RD`, and `Register File WD`.

**Method.** Follow the active `lw` wires in {{fig:l12-trace-lw}} from `PC` through `Sign-extend`, `ALU`, `Data Memory`, and back to `Register File WD`.

1. **Fetch:** Instruction Memory outputs `lw $t1, 16($s0)`, and the `+4` adder computes `PC + 4` $= \texttt{0x0040 0004} + 4 =$ **`0x0040 0008`**.
2. **Decode and register read:** `RN1 = 16` (`$s0`), `WN = 9` (`$t1`), so `RD1` $= \texttt{0x1000 0100}$.
3. **Sign-extend:** positive offset `16` (`0x0010`) sign-extends to 32 bits as **`0x0000 0010`**.
4. **ALU address calculation:** `ALUSrc` selects `Sign-extend out`, so `ALU result` $= \texttt{0x1000 0100} + \texttt{0x0000 0010} =$ **`0x1000 0110`**.
5. **Data Memory and writeback:** `Data Memory` reads address `0x1000 0110`, outputting `RD` $= \texttt{0x0000 002A}$. `MemtoReg` forwards **`0x0000 002A`** to `Register File WD`, which latches into `$t1` at the clock edge.

**Check.** Offset `16` in hex is `0x10`, and `0x1000 0100` $+ \texttt{0x10} =$ `0x1000 0110` (ends in `0`, word-aligned). Register `$t1` receives `0x0000 002A` ($42_{10}$), matching `MEM[$s0 + 16]`.

**Answer.** `PC + 4 = 0x0040 0008`, `RN1 = 16`, `WN = 9`, `RD1 = 0x1000 0100`, `Sign-extend out = 0x0000 0010`, `ALU result = 0x1000 0110`, and `Data memory RD = Register File WD = 0x0000 002A`.
:::

#### 3. Execution of `sw rt, offset(rs)` {slides:L12-23} {#l12-exec-sw}

[Slide 23](#slide:L12-23) highlights `sw rt, offset(rs)`. Address calculation matches `lw`: `rs` feeds `RN1`, `Sign-extend` feeds the `ALUSrc` MUX, and the ALU outputs violet `ADDR` to Data Memory. Meanwhile, `rt` feeds `RN2`, sending amber `RD2` directly to `Data Memory WD` (`MemWrite = 1`). Because `sw` writes to memory rather than to a register (`RegWrite = 0`), the `MemtoReg` MUX and register writeback loop stay grey.

{{fig:l12-trace-sw}} highlights the active wires for `sw`.

:::diagram l12-trace-sw
Active datapath for sw rt, offset(rs) (Slide 23): ALU computes the memory address while RD2 feeds Data Memory WD; no register writeback occurs.
:::

:::explain
This figure highlights `sw rt, offset(rs)` while fading the `MemtoReg` MUX and register writeback loop to grey. Follow green for `PC + 4`, and follow blue for `rs`, `rt`, and the 16-bit offset through `Sign ext` and `ALUSrc` into the ALU. Amber `RD1` feeds the ALU to produce violet `Data Mem. ADDR`, while a second amber wire branches straight from `RD2` into `Data Mem. WD`. Check why `sw` finishes slightly earlier than `lw` in a critical-path delay calculation.
:::

#### 4. Execution of `beq rs, rt, offset` {slides:L12-24} {#l12-exec-beq}

[Slide 24](#slide:L12-24) highlights a **taken** `beq rs, rt, offset`. Instruction Memory sends `rs` and `rt` to `RN1` and `RN2`. It also sends the 16-bit offset through `Sign-extend` and `<< 2` to the branch adder alongside `PC + 4`. Simultaneously, amber `RD1` and `RD2` enter the ALU (`ALUSrc` selects `RD2`) to subtract `RD1 - RD2`. When `RD1 = RD2`, the ALU asserts `Zero = 1`, causing `PCSrc` to select the branch adder's target into `PC` (if `Zero = 0`, `PCSrc` selects `PC + 4` instead). Data Memory and `MemtoReg` stay grey.

{{fig:l12-trace-beq}} highlights the active paths of a taken `beq`.

:::diagram l12-trace-beq
Active datapath for a taken beq rs, rt, offset (Slide 24): ALU subtracts RD1 and RD2 to assert Zero, while the branch adder feeds the target address through PCSrc into PC.
:::

:::explain
This figure highlights a taken `beq rs, rt, offset` while fading `Data Mem.` and the `MemtoReg` MUX to grey. On the upper green track, `PC + 4` enters the green branch `Add` unit alongside the blue shifted offset. The green `PCSrc` MUX then routes that branch target back to `PC`. On the lower amber track, `RD1` and `RD2` enter the ALU to assert `Zero = 1`. Compare the green path into the top `PCSrc` MUX here with Figure 10 (`add`) and state which MUX input is selected in each case.
:::

:::question Tracing datapath wire values for a load with a negative offset {#l12-q-wire-values-lw}
The instruction `lw $t2, -8($s1)` executes at `PC = 0x0040 0010` when `$s1` (`$17`) $= \texttt{0x1001 0020}$, `$t2` $= 10$, and `MEM[0x1001 0018]` $= \texttt{0x0000 003A}$. Find the values on these seven wires: `PC + 4`, `RN1`, `WN`, `Sign-extend out`, `ALU result`, `Data memory RD`, and `Register File WD`.
:::

:::solution
**Given.** `lw $t2, -8($s1)` at `PC = 0x0040 0010`; `$s1` (`$17`) $= \texttt{0x1001 0020}$; `$t2` $= 10$; `MEM[0x1001 0018]` $= \texttt{0x0000 003A}$.

**Find.** Values on `PC + 4`, `RN1`, `WN`, `Sign-extend out`, `ALU result`, `Data memory RD`, and `Register File WD`.

**Method.** Compute `PC + 4`, decode `rs` and `rt`, and sign-extend 16-bit $-8$ to 32 bits. Add to `$s1` in the ALU and read Data Memory.

1. **`PC + 4`:** $\texttt{0x0040 0010} + 4 =$ **`0x0040 0014`**.
2. **`RN1` and `WN`:** base register `$s1` gives `RN1 = 17` (`RD1 = 0x1001 0020`); destination `$t2` gives `WN = 10`.
3. **`Sign-extend out`:** in 16-bit two's complement, $-8$ is `0xFFF8` (bit 15 is `1`). Copying bit 15 (`1`) across bits 31 to 16 gives **`0xFFFF FFF8`**.
4. **`ALU result` (effective memory address):** adding $-8$ (`0xFFFF FFF8`) to `0x1001 0020` subtracts `8` bytes: $\texttt{0x1001 0020} - 8 =$ **`0x1001 0018`**.
5. **`Data memory RD` and `Register File WD`:** `Data Memory` reads `MEM[0x1001 0018]`, outputting **`0x0000 003A`**. `MemtoReg` forwards **`0x0000 003A`** to `Register File WD`.

**Check.** Verify `0x0020 - 8`: $32 - 8 = 24$, and $24 = 16 + 8 = \texttt{0x18}$, confirming `0x1001 0018`. Verify `0xFFFF FFF8 + 8`: `0xF8 + 0x08 = 0x100`, carrying all the way to `0x0000 0000`, confirming `0xFFFF FFF8` equals $-8$.

**Answer.** `PC + 4 = 0x0040 0014`, `RN1 = 17`, `WN = 10`, `Sign-extend out = 0xFFFF FFF8`, `ALU result = 0x1001 0018`, and `Data memory RD = Register File WD = 0x0000 003A`.
:::

:::question Tracing datapath wire values for a backward beq instruction {#l12-q-wire-values-beq}
The instruction `beq $s0, $s1, -4` (where `-4` is the signed 16-bit word offset) executes at `PC = 0x0040 0028` (`$s0 = 16`, `$s1 = 17`).
1. Find the values on `PC + 4`, `Sign-extend out`, `Shift-left-2 out`, and `Branch Adder out`.
2. Give `ALU Zero` and `Next PC` for both cases: (a) `$s0 = 15, $s1 = 15`; (b) `$s0 = 15, $s1 = 12`.
:::

:::solution
**Given.** `beq $s0, $s1, -4` at `PC = 0x0040 0028`, with word offset $-4$ (`0xFFFC`).

**Find.** (1) `PC + 4`, `Sign-extend out`, `Shift-left-2 out`, and `Branch Adder out`; (2) `ALU Zero` and `Next PC` for both register pairs.

**Method.** Compute `PC + 4`, sign-extend $-4$ to 32 bits, shift left 2, and add to `PC + 4`. Then test `RD1 - RD2` in the ALU for both cases.

1. **Compute the branch target path (identical for both cases).**
   - `PC + 4` $= \texttt{0x0040 0028} + 4 =$ **`0x0040 002C`**.
   - `Sign-extend out`: 16-bit $-4$ (`0xFFFC`) copies bit 15 (`1`) to upper 16 bits, giving **`0xFFFF FFFC`**.
   - `Shift-left-2 out`: multiplying $-4$ by 4 gives $-16$, which in 32-bit hex is **`0xFFFF FFF0`**.
   - `Branch Adder out`: $\texttt{0x0040 002C} + (-16) = \texttt{0x0040 002C} - \texttt{0x10} =$ **`0x0040 001C`**.
2. **Evaluate `ALU Zero` and `Next PC` for each case.**
   - Case (a) (`$s0 = 15, $s1 = 15`): ALU computes $15 - 15 = 0$, so **`Zero = 1`**. `PCSrc` selects `Branch Adder out`, giving **`Next PC = 0x0040 001C`**.
   - Case (b) (`$s0 = 15, $s1 = 12`): ALU computes $15 - 12 = 3 \ne 0$, so **`Zero = 0`**. `PCSrc` selects `PC + 4`, giving **`Next PC = 0x0040 002C`**.

**Check.** Using the branch formula from [MIPS Instruction Set](#l4-mips-instruction-set): $(40 + 4) + (4 \times (-4)) = 44 - 16 = 28$ bytes, and $28 = 16 + 12 = \texttt{0x1C}$, matching `0x0040 001C`.

**Answer.** (1) `PC + 4 = 0x0040 002C`, `Sign-extend out = 0xFFFF FFFC`, `Shift-left-2 out = 0xFFFF FFF0`, `Branch Adder out = 0x0040 001C`. (2) Case (a): `Zero = 1`, `Next PC = 0x0040 001C`; Case (b): `Zero = 0`, `Next PC = 0x0040 002C`.
:::

:::question Critical-path delay and single-cycle clock rate across instruction classes {#l12-q-critical-path}
Suppose single-cycle datapath units have these delays in picoseconds (ps): Instruction Memory `200 ps`, Register File `100 ps` per access, ALU `150 ps`, and Adders `150 ps`. Data Memory takes `200 ps`, each multiplexor takes `25 ps`, and `Sign-extend` and `Shift left 2` take `0 ps`. Ignore control logic delay.
1. Compute the critical-path delay in ps for `add`, `lw`, `sw`, and `beq`.
2. Find the minimum clock period in ps and in nanoseconds (ns). Find the maximum clock rate in megahertz (MHz). Convert that rate to gigahertz (GHz).
:::

:::solution
**Given.** Delays: `IM = 200 ps`, `RF = 100 ps`, `ALU = 150 ps`, `Add = 150 ps`, `DM = 200 ps`, `MUX = 25 ps`, `Sign-extend = 0 ps`, `<< 2 = 0 ps`.

**Find.** (1) Critical-path delay of `add`, `lw`, `sw`, and `beq`; (2) minimum single-cycle clock period and maximum clock rate.

**Method.** Sum delays along each class's longest serial chain of active units, checking all parallel paths for `beq`. Take the maximum across classes for clock period, then invert for frequency.

1. **Compute `add` and `sw` serial delays.**
   - `add` (`IM -> RF read -> ALUSrc MUX -> ALU -> MemtoReg MUX -> RF write`): $200 + 100 + 25 + 150 + 25 + 100 = \mathbf{600\text{ ps}}$.
   - `sw` (`IM -> RF read -> ALUSrc MUX -> ALU -> DM`): $200 + 100 + 25 + 150 + 200 = \mathbf{675\text{ ps}}$.
2. **Compute `lw` serial delay.**
   - `lw` (`IM -> RF read -> ALUSrc MUX -> ALU -> DM -> MemtoReg MUX -> RF write`): $200 + 100 + 25 + 150 + 200 + 25 + 100 = \mathbf{800\text{ ps}}$.
3. **Compare the three parallel paths of `beq` meeting at `PCSrc MUX`.**
   - ALU `Zero` path (`IM -> RF read -> ALUSrc MUX -> ALU -> PCSrc MUX`): $200 + 100 + 25 + 150 + 25 = 500\text{ ps}$.
   - Offset target path (`IM -> Sign-extend -> << 2 -> Branch Add -> PCSrc MUX`): $200 + 0 + 0 + 150 + 25 = 375\text{ ps}$.
   - `PC + 4` adder chain (`+4 Add -> Branch Add -> PCSrc MUX`): $150 + 150 + 25 = 325\text{ ps}$.
   - Longest `beq` path: $\max(500, 375, 325) = \mathbf{500\text{ ps}}$.
4. **Find the minimum clock period and maximum clock rate.**
   - Slowest class is `lw`, giving minimum clock period $T_c = \mathbf{800\text{ ps}}$.
   - In nanoseconds: $800 / 1000 = \mathbf{0.80\text{ ns}}$.
   - Maximum clock rate in MHz: $1000 / 0.80 = \mathbf{1250\text{ MHz}}$.
   - Maximum clock rate in GHz: $1250 / 1000 = \mathbf{1.25\text{ GHz}}$.

**Check.** Compare `lw` against `add`: `lw` adds one `Data Memory` access (`200 ps`), and $600 + 200 = 800\text{ ps}$. Compare `lw` against `sw`: `lw` adds `MemtoReg MUX` (`25 ps`) plus `RF write` (`100 ps`), and $675 + 125 = 800\text{ ps}$. Check frequency: $1.25 \times 0.80 = 1.00$.

**Answer.** (1) `add = 600 ps`, `lw = 800 ps`, `sw = 675 ps`, `beq = 500 ps`. (2) Minimum clock cycle time is **`800 ps` (`0.80 ns`)** set by `lw`, giving a maximum clock frequency of **`1.25 GHz` (`1250 MHz`)**.
:::

## Quick Revision: Single Cycle Datapath {slides:none} {#l12-rev-datapath}

:::recap Styles, logic elements, and the register file {#l12-rev-elements}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Three processor styles | ==Single-cycle== (1 long cycle, bound by `lw`), ==Multicycle== (1 step/cycle, variable cycles), ==Pipelined== (assembly-line overlap). | [Processor styles](#l12-styles) |
| Combinational vs state | ==Combinational== elements have no storage (ALU, adders, MUXes); ==state== elements retain data across clock edges (`PC`, registers, memory). | [Combinational vs state](#l12-comb-vs-state) |
| Edge-triggered clocking | A state element can be read and written in ==the same cycle== because updates latch only on the ==clock edge==. | [Combinational vs state](#l12-comb-vs-state) |
| Register file ports | ==Two read ports== built from two 32-to-1 MUXes (5-bit select); ==one write port== built from a ==5-to-32 decoder== + AND gates with `Write` and `Clock`. | [Register file](#l12-register-file) |
:::

:::recap Single-cycle datapath pieces, multiplexors, and traces {#l12-rev-pieces}
| Concept | Key fact to recall | Where |
| :- | :- | :- |
| Hardware duplication | Separate ==Instruction Memory== and ==Data Memory==, plus separate ==`+4` adder==, ==branch adder==, and ==main ALU==, because all work in 1 cycle. | [Merging datapaths](#l12-merge-r-mem-fetch) |
| Three datapath MUXes | ==`ALUSrc`== (`RD2` vs `Sign-extend`), ==`MemtoReg`== (`ALU result` vs `Data memory RD`), ==`PCSrc`== (`PC + 4` vs `Branch target`). | [Complete datapath](#l12-complete-assembly) |
| `add` active path | `PC -> IM -> RF -> ALU -> MemtoReg (ALU) -> RF WD`; `Data Memory` is ==idle==. | [Execution of add](#l12-exec-add) |
| `lw` active path | `PC -> IM -> RF & Sign-ext -> ALU -> Data Mem (RD) -> MemtoReg -> RF WD`; ==longest critical path== sets clock period. | [Execution of lw](#l12-exec-lw) |
| `sw` active path | `ALU` computes `ADDR` (`RD1 + Sign-ext`); `RD2` feeds `Data Mem WD`; ==`RegWrite = 0`== (no writeback). | [Execution of sw](#l12-exec-sw) |
| `beq` active path | `ALU` subtracts `RD1 - RD2` for ==`Zero`==; `Sign-extend` then ==`<< 2`== plus `PC + 4` gives branch target to `PCSrc`. | [Execution of beq](#l12-exec-beq) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| single-cycle datapath | single-cycle | #l12-single-cycle-datapath-implementation | A processor datapath that fetches, executes, and completes every instruction inside one long clock cycle set by the slowest instruction (`lw`). |
| multicycle | multi-cycle | #l12-styles | A processor style that breaks instruction execution into shorter steps (one step per clock cycle) so faster instructions use fewer cycles. |
| pipelined | | #l12-styles | A processor style that overlaps different execution steps of multiple instructions simultaneously, like an assembly line. |
| combinational elements | combinational logic | #l12-comb-vs-state | Hardware units whose outputs depend solely on current inputs with no internal storage (such as logic gates, multiplexors, adders, and the ALU). |
| state elements | state element | #l12-comb-vs-state | Hardware units with internal storage that retain values across clock cycles (such as PC, the register file, and memories). |
| edge-triggered clocking | | #l12-comb-vs-state | Timing methodology where state elements update only on an active clock edge, allowing safe same-cycle reads and writes. |
| register file | | #l12-register-file | The clocked 32-by-32-bit array of D flip-flops with two combinational read ports (32-to-1 MUXes) and one decoded write port (5-to-32 decoder). |
| D flip-flops | D flip-flop | #l12-register-file | Clocked 1-bit storage circuits wired in arrays to build registers that capture new data only at a clock edge. |
| 5-to-32 decoder | | #l12-register-file | Combinational circuit that turns a 5-bit write register number into a one-hot 32-line select signal to enable writing one register at the clock edge. |
| instruction memory | | #l12-fetch-datapath | Dedicated memory unit storing the program's 32-bit instructions, read by `PC` every cycle in parallel with Data Memory. |
| sign-extension unit | Sign-extend | #l12-load-store-datapath | Combinational unit that widens a 16-bit signed immediate to 32 bits by replicating bit 15 into bits 31 to 16. |
| data memory unit | data memory | #l12-load-store-datapath | Dedicated memory unit accessed by `lw` (`MemRead`) and `sw` (`MemWrite`) using the address computed by the ALU. |
| ALUSrc | | #l12-merge-r-mem-fetch | Control signal for the multiplexor selecting the ALU's second input (`RD2` for R-type and `beq`, or sign-extended offset for `lw` and `sw`). |
| MemtoReg | | #l12-merge-r-mem-fetch | Control signal for the multiplexor selecting whether `ALU result` (R-type) or `Data memory Read data` (`lw`) writes back to the register file. |
| PCSrc | | #l12-complete-assembly | Control signal for the top multiplexor selecting whether `PC` updates to `PC + 4` or the branch adder's target address. |
| processor implementation styles | | | hide |
| state of the machine | | | hide |
| two read ports | | | hide |
| one write port | | | hide |
| Dedicated +4 adder | | | hide |
| Shift left 2 | | | hide |
| branch adder | | | hide |
| longest path | | | hide |
| taken | | | hide |
:::
