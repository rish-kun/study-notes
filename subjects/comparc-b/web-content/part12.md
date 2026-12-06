# Pipelined Hazards: Control Hazards and Performance {slides:L21-35} {#l21b-pipelined-hazards}

In the first half of this lecture (see [Pipelined Hazards](#l21a-pipelined-hazards)), we resolved data hazards with forwarding and load-use stalls. A second hazard class arises from branch and jump instructions. A **control hazard** (also called a **branch hazard**) occurs because fetch must pick the next instruction before the branch outcome is known.

## 1. Control Hazards and Predict-Not-Taken {slides:L21-35} {#l21b-control-hazards}

### Why Branches Stall or Flush the Unoptimized Pipeline {slides:L21-35} {#l21b-branch-in-mem}

In our five-stage Microprocessor without Interlocked Pipeline Stages (MIPS) pipeline (Lecture 18 on the Lectures 1 to 20 page), control signals come from pipeline registers. Look at where branch hardware sits: the target adder and Arithmetic Logic Unit (ALU) sit in Execute (EX). The `Branch AND Zero` gate drives `PCSrc` only in Memory (MEM). Because the branch decision arrives three cycles after Instruction Fetch (IF), three sequential instructions have already entered the pipeline behind the branch.

{slides:L21-36}

Two basic hardware strategies handle this three-cycle uncertainty:
- **Always stall:** Hold fetch until the branch decision finishes in MEM. That inserts three wasted cycles on *every* branch, taken or not, slowing the pipeline sharply.
- **Predict branch-not-taken:** Assume the branch will not be taken and keep fetching sequential instructions at `PC + 4`. If the branch is not taken, execution suffers zero penalty. If the branch *is* taken, we **flush** the wrong-path instructions behind the branch and fetch from the branch target.

See {{fig:l21b-branch-in-mem-datapath}} for the unoptimized datapath showing why three instructions sit behind a branch when `PCSrc` is decided in MEM.

:::diagram l21b-branch-in-mem-datapath
Caption: Unoptimized five-stage pipeline from Slides 35 and 36: the branch target adder sits in EX and the Branch AND Zero gate decides PCSrc in MEM, leaving three sequential instructions behind a branch.
:::

:::explain
Start at the violet **Branch Adder (EX)** in the third stage and follow its violet target wire into `EX/MEM`. Look right into the MEM stage at the red **Branch & Zero** block. Trace the red `PCSrc` feedback wire across the top back to the IF multiplexor. Notice that while the branch sits in MEM, three following instructions already occupy EX, ID, and IF.
:::

### Predict-Not-Taken Misprediction Delay {slides:L21-37} {#l21b-predict-not-taken}

Consider the taken branch `40: beq $1, $3, 7` from Slide 37 under predict-not-taken with MEM-stage resolution. Remember from the Lecture 4 notes on the page for Lectures 1 to 20 that MIPS branch targets are PC-relative word offsets from `PC + 4`. Here `PC + 4 = 40 + 4 = 44`, the shifted byte offset is $7 \times 4 = 28$, and the target address is $44 + 28 = 72$.

While `beq` advances from IF in Clock Cycle 1 (CC1) to MEM in CC4, the pipeline fetches three sequential instructions:
- `44: and $12, $2, $5` enters IF in CC2, Decode (ID) in CC3, and EX in CC4.
- `48: or $13, $6, $2` enters IF in CC3 and ID in CC4.
- `52: add $14, $2, $2` enters IF in CC4.

When `beq` resolves as taken in CC4, all three wrong-path instructions (`44`, `48`, and `52`) must be flushed before they can modify registers or memory. Instruction `72: lw $4, 50($7)` then fetches in CC5. Because three sequential cycles are discarded, MEM-stage resolution incurs a **3-cycle branch misprediction penalty** on every taken branch. See {{fig:l21b-predict-not-taken-mem}} for this nine-cycle timeline.

:::diagram l21b-predict-not-taken-mem
Caption: Nine-cycle predict-not-taken timeline with MEM-stage branch resolution (Slide 37): when beq at address 40 is taken, three sequential instructions (44, 48, 52) are flushed before lw at 72 fetches in CC5.
:::

:::explain
Start at the blue `beq` row in CC1 and follow it to the red-bordered **MEM** cell in CC4. Follow the amber downward arrow from CC4 MEM into the green **IF** cell of `72: lw` in CC5. Look at the three red rows between them: `44: and`, `48: or`, and `52: add` are all flushed after CC4.
:::

:::widget pipeline-diagram preset=l21-37
Toggle `taken` between `1` and `0` to see the three flushed instructions vanish when the branch is not taken. Then switch `branch` from `mem` to `id` to compare a 3-cycle penalty against a 1-cycle penalty.
:::

:::question {#l21b-q-mem-vs-id-penalty}
**Q1 (Branch Target and Flushed Count).** Suppose a backward loop branch `beq $t0, $t1, -4` sits at byte address `0x0040 0030` and is taken under predict-not-taken.
- (a) Compute the exact branch target address in hexadecimal.
- (b) List the byte addresses of every sequential instruction flushed when the branch decision is made in MEM versus when it is made in ID.
:::

:::solution
**Given.** Taken `beq $t0, $t1, -4` at `PC = 0x0040 0030`, word offset $-4$, predict-not-taken policy.

**Find.** Target address in hex and flushed instruction addresses for MEM-resolved and ID-resolved pipelines.

**Method.** Compute `Target = (PC + 4) + (offset * 4)`, then list the next three sequential words for MEM resolution and the next one word for ID resolution.

1. Add 4 bytes to `PC` to get `PC + 4`: $\text{0x0040 0030} + 4 = \text{0x0040 0034}$.
2. Multiply the word offset by 4 bytes per word: $-4 \times 4 = -16\text{ bytes} = -\text{0x10}$.
3. Add the byte offset to `PC + 4`: $\text{0x0040 0034} - \text{0x10} = \mathbf{\text{0x0040 0024}}$.
4. Under MEM resolution, three sequential instructions enter IF during the three cycles after `beq` fetches: `0x0040 0034`, `0x0040 0038`, and `0x0040 003C`. All three are flushed.
5. Under ID resolution, only the single sequential instruction at `0x0040 0034` enters IF before the decision finishes. Only `0x0040 0034` is flushed.

**Check.** Moving backward by 4 instructions from `PC + 4` (`0x0040 0034`) steps through `0x30`, `0x2C`, `0x28`, landing on `0x0040 0024`.

**Answer.** Target address is **0x0040 0024**; MEM resolution flushes **3 instructions** (`0x0040 0034`, `0x0040 0038`, `0x0040 003C`), whereas ID resolution flushes **1 instruction** (`0x0040 0034`).
:::

:::question {#l21b-q-stall-vs-predict}
**Q2 (Always-Stall vs Predict-Not-Taken).** On a MEM-resolved pipeline (3-cycle branch latency), a workload executes 60% of its branches as not taken and 40% as taken.
- (a) Compute the average branch penalty cycles per branch under always-stall and under predict-not-taken.
- (b) Under what condition does always-stall tie predict-not-taken?
:::

:::solution
**Given.** MEM-resolved latency = 3 cycles; 60% branches not taken ($0.60$), 40% branches taken ($0.40$).

**Find.** Average penalty per branch for always-stall and predict-not-taken, plus the tie condition.

**Method.** Weight the penalty on taken and not-taken branches by their frequencies.

1. Under always-stall, every branch waits 3 cycles regardless of outcome: $0.60 \times 3 + 0.40 \times 3 = 1.80 + 1.20 = \mathbf{3.00\text{ cycles/branch}}$.
2. Under predict-not-taken, not-taken branches pay 0 cycles and taken branches pay 3 cycles: $0.60 \times 0 = 0$, and $0.40 \times 3 = \mathbf{1.20\text{ cycles/branch}}$.
3. Compare the two policies: predict-not-taken saves $3.00 - 1.20 = 1.80\text{ cycles}$ per branch.
4. For the two policies to tie, the predict-not-taken penalty $3 \times f_{\text{taken}}$ must equal $3$, which requires $f_{\text{taken}} = \mathbf{1.00}$ (100% taken branches).

**Check.** Predict-not-taken never pays more than 3 cycles on any branch, so its average can never exceed always-stall.

**Answer.** Always-stall costs **3.00 cycles/branch**, predict-not-taken costs **1.20 cycles/branch**, and they tie only when **100% of branches are taken**.
:::

## 2. Moving the Branch Decision to ID and Flushing {slides:L21-38} {#l21b-branch-in-id}

### Moving Target Calculation and Equality Test to ID {slides:L21-38} {#l21b-id-branch-hardware}

To shrink the 3-cycle branch misprediction penalty, we move *both* pieces of branch resolution from EX and MEM earlier into the **ID stage**:
1. **Branch target address adder:** Move the shift-left-2 unit and branch target adder from EX into ID. Both inputs (`PC + 4` and the 16-bit immediate field) are already waiting in the `IF/ID` pipeline register, so no extra stage delay is introduced.
2. **Fast equality comparator (`=`):** Waiting for the EX ALU to subtract `rs - rt` and test `Zero` suffers 32-bit carry delay. Instead, we place a dedicated **equality comparator** in ID right after the register file. It takes a bitwise `XOR` of each bit pair from `rs` and `rt`, ORs all 32 results together, and inverts the output. Without a carry chain, this comparator fits inside ID without lengthening the clock cycle, keeping all five pipeline stages balanced.

Moving the comparison into ID adds one hardware trade-off. Both the [forwarding unit](#l21a-forwarding-unit) and the [hazard detection unit](#l21a-hazard-detection-unit) must now forward to or stall a branch in ID.

### Flushing with `IF.Flush` {slides:L21-39} {#l21b-if-flush}

Flushing a mispredicted instruction reuses the load-use stall mechanism (see [hazard detection unit](#l21a-hazard-detection-unit)). We zero out the instruction or its control bits, turning it into a harmless `nop` (`0x0000 0000`, equal to `sll $0, $0, 0`). With the branch resolved in ID, only **one** wrong-path instruction has entered the pipeline (sitting in IF).

{slides:L21-40}

To discard that single instruction when a branch is taken, we add one control signal named **`IF.Flush`**. Asserting `IF.Flush = 1` zeros out the instruction field of the `IF/ID` pipeline register on the next clock edge. Consequently, the misprediction penalty drops from three clock cycles to **one clock cycle**. See {{fig:l21b-branch-in-id-datapath}} for this optimized datapath (simplified as on Slide 40 by omitting the ID forwarding wires).

:::diagram l21b-branch-in-id-datapath
Caption: Optimized pipelined datapath from Slides 38 to 40: moving the shift-left-2 branch target adder and fast equality comparator (=) into ID lets IF.Flush clear only one instruction in IF/ID.
:::

:::explain
Start inside ID and locate the two moved blocks. The violet **Branch Adder (ID)** with its `<< 2` shifter sits above, and the red `=` circle sits beside green **Register File**. Follow the violet target wire back to the IF multiplexor. Then trace the red `IF.Flush & PCSrc` wire across the top, noting its downward branch into `IF/ID` to clear the single sequential instruction.
:::

### Worked Branch-Taken Trace: Clock 3 and Clock 4 {slides:L21-41} {#l21b-branch-taken-trace}

Consider the code sequence from Slide 41, where `beq $1, $3, 7` is taken:
```mips
36: sub $10, $4, $8
40: beq $1,  $3, 7     # target = 40 + 4 + (7 * 4) = 72
44: and $12, $2, $5    # fetched speculatively, then flushed
48: or  $13, $2, $6    # never fetched
52: add $14, $4, $2    # never fetched
56: slt $15, $6, $7    # never fetched
...
72: lw  $4, 50($7)     # branch target
```

{slides:L21-42}

- **Clock 3 (Slide 42):** `sub $10, $4, $8` runs in EX, `beq $1, $3, 7` runs in ID, and `and $12, $2, $5` fetches in IF at `PC = 44`. Inside ID, `IF/ID` supplies `44` and immediate `7`; `Sign-extend` and `Shift left 2` produce `28`, and the ID branch adder computes $44 + 28 = 72$. Simultaneously, the register file reads `$1` and `$3` into the `=` comparator, which detects `$1 = $3`. Control routes `72` through the `PC` multiplexor and asserts `IF.Flush = 1` to zero out `IF/ID` on the upcoming clock edge.

{slides:L21-43}

- **Clock 4 (Slide 43):** `PC` now holds `72`, so IF fetches the target instruction `72: lw $4, 50($7)` while `PC + 4` computes `76`. Inside ID sits a **`Bubble (nop)`** created when `IF.Flush` cleared `and $12, $2, $5` out of `IF/ID`. Meanwhile, `beq` advances harmlessly into EX, and `sub $10, ...` advances into MEM. Notice that `or`, `add`, and `slt` were never even fetched, so the total branch penalty is just **1 clock cycle**.

See {{fig:l21b-branch-taken-cc3-cc4}} for both pipeline snapshots side by side.

:::diagram l21b-branch-taken-cc3-cc4
Caption: Two-cycle snapshot of the ID-resolved branch-taken example (Slides 41 to 43): Clock 3 evaluates beq in ID and asserts IF.Flush; Clock 4 replaces and with a nop bubble and fetches lw from address 72.
:::

:::explain
Start at the top **Clock 3** panel and locate violet **ID** (`beq $1,$3,7`), which computes target `72`. Follow its red `IF.Flush` arrow left into red **IF** (`and $12,$2,$5`). Follow the blue transition arrow down to **Clock 4**. Notice that green **IF** now fetches `lw $4,50($7)` at `PC = 72`, while the flushed `and` becomes a red **Bubble (nop)** in ID.
:::

:::widget pipeline-diagram preset=l21-41
Step through `cc=3` and `cc=4` to watch `IF.Flush` turn `and $12,$2,$5` into a single bubble while `lw $4,50($7)` enters IF in Clock 4.
:::

:::question {#l21b-q-fast-comparator}
**Q3 (Why a Dedicated Equality Comparator in ID?).** Why does the optimized MIPS pipeline place a bitwise `XOR`-`NOR` comparator in ID instead of a 32-bit ripple-carry subtractor?
:::

:::solution
**Answer.** A bitwise `XOR`-`NOR` equality comparator avoids 32-bit carry propagation, keeping the ID stage short enough not to lengthen the pipeline clock period.

**Why.**
1. Pipeline throughput depends on keeping all five stages balanced, because the slowest stage sets the clock cycle time for every stage.
2. In ID, the register file read already consumes a large portion of the cycle (1 ns out of a 2 ns clock).
3. A 32-bit subtractor ripples a carry across all 32 bit positions. That would push ID past 2 ns and slow down *every* instruction.
4. A bitwise `XOR` tests all 32 bit pairs in parallel in one gate level. A shallow `OR`-invert tree then finishes with no carry chain.

**Common wrong answer.** Saying a subtractor is omitted only to save chip area. Even if chip area were free, a carry-propagating subtractor in ID after the register read would stretch the clock cycle and hurt overall performance.
:::

:::question {#l21b-q-branch-taken-trace}
**Q4 (Tracing an ID-Resolved Taken Branch).** Trace the five-instruction sequence below on the ID-resolved pipeline (assuming `beq $s0, $s1, Target` is taken with no data hazard):
```mips
100: add $t0, $t1, $t2
104: beq $s0, $s1, Target
108: sub $t3, $t4, $t5
Target: or $t6, $t7, $s2
```
- (a) Which instruction is flushed, and in which clock cycle does `IF.Flush` assert?
- (b) List the exact instruction (or bubble) occupying IF, ID, EX, MEM, and Writeback (WB) during Clock 4.
- (c) How many total clock cycles elapse from fetching `add` (CC1) until `or` finishes WB?
:::

:::solution
**Given.** `100: add`, taken `104: beq`, sequential `108: sub`, and target `or` running on an ID-resolved pipeline.

**Find.** Flushed instruction, `IF.Flush` cycle, Clock 4 stage contents, and total cycles until `or` completes WB.

**Method.** Advance each instruction one stage per cycle from CC1, applying `IF.Flush` when `beq` is in ID.

1. CC1: `add` in IF.
2. CC2: `beq` in IF, `add` in ID.
3. CC3: `sub` in IF, `beq` in ID, `add` in EX. Because `beq` resolves taken in ID during **CC3**, `IF.Flush = 1` asserts in **CC3** to flush `sub`.
4. CC4: `or` (target) in IF, **Bubble (`nop`)** in ID, `beq` in EX, `add` in MEM, nothing new in WB.
5. Track `or` to completion: CC4 IF, CC5 ID, CC6 EX, CC7 MEM, CC8 WB. Total elapsed cycles = **8 cycles**.

**Check.** Three executed instructions (`add`, `beq`, `or`) plus 1 branch bubble fill 4 issue slots, so the last instruction finishes at $4 + 4 = 8$ cycles.

**Answer.** `sub $t3, $t4, $t5` is flushed when `IF.Flush` asserts in **CC3**; in Clock 4, IF=`or`, ID=`Bubble (nop)`, EX=`beq`, MEM=`add`, WB=empty; total time is **8 cycles**.
:::

## 3. Data Hazards for Branches {slides:L21-44} {#l21b-branch-data-hazards}

Moving the branch comparison into ID creates a tighter timing constraint. A branch now needs its source registers `rs` and `rt` in **ID**, one cycle earlier than EX. Therefore, the forwarding unit and hazard detection unit must check dependencies targeting a branch in ID.

### Zero-Stall Forwarding into ID {slides:L21-44} {#l21b-branch-fwd-0stall}

Suppose a branch comparison register is written by the **2nd preceding** or **3rd preceding** ALU instruction:
```mips
add $1, $2, $3        # 3rd preceding ALU: in WB during beq's ID
add $4, $5, $6        # 2nd preceding ALU: in MEM during beq's ID
...                   # independent instruction in EX during beq's ID
beq $1, $4, target    # in ID during CC5
```
When `beq` enters ID in CC5, `add $1` is in WB and `add $4` is in MEM. Thus `$1` sits ready in `MEM/WB` and writes the register file in the first half of CC5, while `$4` sits ready in `EX/MEM`. Forwarding `$1` from `MEM/WB` and `$4` from `EX/MEM` directly into the ID equality comparator resolves both dependencies with **0 stall cycles**. A **3rd preceding load** also sits in WB during CC5 and forwards from `MEM/WB` with 0 stalls. See {{fig:l21b-branch-data-fwd}}.

:::diagram l21b-branch-data-fwd
Caption: Data hazards for branches with zero stalls (Slide 44): results from the 3rd preceding ALU (MEM/WB) and 2nd preceding ALU (EX/MEM) forward directly into the ID comparator in CC5.
:::

:::explain
Start at CC5 on the bottom violet `beq` row (**ID**). Trace both incoming arrows from the amber pipeline-register bars at the end of CC4: green `MEM/WB -> ID ($1)` from `add $1` and blue `EX/MEM -> ID ($4)` from `add $4`. Notice that both arrows point forward in time, so zero stall cycles are required.
:::

### One-Stall-Cycle Branch Hazards {slides:L21-45} {#l21b-branch-1stall}

Now suppose a comparison register is the destination of either the **immediately preceding ALU** instruction or the **2nd preceding load** instruction:
```mips
lw  $1, addr          # 2nd preceding load: data ready only after MEM (end of CC4)
add $4, $5, $6        # immediately preceding ALU: result ready only after EX (end of CC4)
beq $1, $4, target    # enters ID in CC4 -> must stall 1 cycle until CC5
```
When `beq` first enters ID in CC4, `lw $1` is still reading data memory in MEM and `add $4` is still computing in EX. Neither value exists yet! The hazard detection unit therefore inserts **1 stall cycle**, holding `beq` in ID for CC5 while injecting a bubble downstream. At the start of CC5, `$1` is ready in `MEM/WB` and `$4` is ready in `EX/MEM`, so both forward into the ID comparator. See {{fig:l21b-branch-data-1stall}}.

:::diagram l21b-branch-data-1stall
Caption: One-stall-cycle data hazard for branches (Slide 45): when beq depends on a 2nd preceding load or immediately preceding ALU, beq stalls one cycle in ID before forwarding from MEM/WB and EX/MEM in CC5.
:::

:::explain
Look at CC4 on the red `beq (stalled)` row: `lw $1` is still in MEM and `add $4` is still in EX, so neither result is available yet. Follow the red dashed `bub` cells showing the 1-cycle stall as violet `beq` re-runs **ID** in CC5. Now both green `MEM/WB -> ID ($1)` and blue `EX/MEM -> ID ($4)` arrows forward cleanly into CC5 ID.
:::

### Two-Stall-Cycle Branch Hazard (Load Immediately Before Branch) {slides:L21-46} {#l21b-branch-2stalls}

The worst-case branch data hazard occurs when a comparison register is written by an **immediately preceding load** instruction:
```mips
lw  $1, addr          # MEM finishes at end of CC4
beq $1, $0, target    # enters ID in CC3 -> must stall 2 cycles (CC3, CC4) until CC5
```
Here `beq` enters ID in CC3 while `lw` is only in EX. Even after one stall cycle (CC4), `lw` is still in MEM reading data memory. Thus, `beq` stalls in ID for **2 stall cycles** (CC3 and CC4) before `MEM/WB` forwards `$1` in CC5. See {{fig:l21b-branch-data-2stalls}}.

:::diagram l21b-branch-data-2stalls
Caption: Two-stall-cycle data hazard for branches (Slide 46): when beq immediately follows a load writing a comparison register, beq stalls twice in ID until MEM/WB forwards the loaded word in CC5.
:::

:::explain
Start at the top green `lw` row and find its **MEM** stage in CC4, which produces `$1` into `MEM/WB` at the end of CC4. Trace the two red stalled rows below it (`beq (stall 1)` and `beq (stall 2)`), each emitting dashed `bub` bubbles while holding `beq` in ID through CC3 and CC4. Finally, follow the green arrow into violet **ID** at CC5.
:::

Summary of data-hazard stall counts for an ID-resolved branch (with `EX/MEM -> ID` and `MEM/WB -> ID` forwarding):

| Producer relative to `beq` | Producer type | Ready at end of | Stalls before `beq` ID | Forwarding source |
| :- | :- | :- | :-: | :- |
| 3rd preceding | ALU or `lw` | Producer MEM | **0** | `MEM/WB -> ID` (or register file) |
| 2nd preceding | ALU | Producer EX | **0** | `EX/MEM -> ID` |
| 2nd preceding | `lw` | Producer MEM | **1** | `MEM/WB -> ID` |
| Immediately preceding | ALU | Producer EX | **1** | `EX/MEM -> ID` |
| Immediately preceding | `lw` | Producer MEM | **2** | `MEM/WB -> ID` |

:::widget pipeline-diagram preset=l21-45
Inspect the 1-stall case (`lw` + `add` + `beq`) here. Then [try the 0-stall forwarding case](#try:pipeline-diagram?preset=l21-44) and [try the 2-stall load-before-branch case](#try:pipeline-diagram?preset=l21-46) to compare bubble counts.
:::

:::question {#l21b-q-branch-data-stalls}
**Q5 (Counting Branch Data-Hazard Stalls).** On the ID-resolved pipeline with `EX/MEM -> ID` and `MEM/WB -> ID` forwarding, find the stall cycles and forwarding source for `beq` in each sequence:
- (a) `sub $t0, $s1, $s2` followed immediately by `beq $t0, $zero, L1`
- (b) `lw $t1, 0($s0)`, then `add $t2, $s3, $s4`, then `beq $t1, $s5, L2`
- (c) `lw $t1, 0($s0)` followed immediately by `beq $t1, $s5, L3`
:::

:::solution
**Given.** Three MIPS code pairs/triples feeding an ID-resolved `beq` with `EX/MEM -> ID` and `MEM/WB -> ID` forwarding.

**Find.** Number of stall cycles and the forwarding pipeline register for each case.

**Method.** Compare the cycle when the producer finishes its result (EX for ALU, MEM for `lw`) with the cycle when `beq` first enters ID.

1. Sequence (a): `sub` produces `$t0` at the end of EX (CC3). `beq` fetches in CC2 and enters ID in CC3, one cycle too early. It needs **1 stall cycle** so `EX/MEM -> ID` forwards `$t0` in CC4.
2. Sequence (b): `lw` produces `$t1` at the end of MEM (CC4). `add` is independent (`$t2` is unused by `beq`). `beq` fetches in CC3 and enters ID in CC4, one cycle too early. It needs **1 stall cycle** so `MEM/WB -> ID` forwards `$t1` in CC5.
3. Sequence (c): `lw` finishes MEM at the end of CC4, while `beq` enters ID in CC3 (two cycles too early). Holding `beq` across CC3 and CC4 costs **2 stall cycles**, allowing `MEM/WB -> ID` forwarding in CC5.

**Check.** In every case, `beq` evaluates in ID during the exact cycle immediately after the producer writes `EX/MEM` (ALU) or `MEM/WB` (`lw`).

**Answer.** (a) **1 stall**, `EX/MEM -> ID`; (b) **1 stall**, `MEM/WB -> ID`; (c) **2 stalls**, `MEM/WB -> ID`.
:::

## 4. Comparing Single-Cycle, Multicycle, and Pipelined Performance {slides:L21-47} {#l21b-performance-comparison}

### Benchmark Assumptions and Single-Cycle vs Multicycle Baselines {slides:L21-47} {#l21b-perf-baselines}

Slides 47 and 48 compare single-cycle, multicycle, and pipelined datapaths on a realistic `gcc` workload using these timing and hazard parameters:
- **Functional-unit delays:** Memory access = $2\text{ ns}$, ALU operation = $2\text{ ns}$, register file read or write = $1\text{ ns}$ (all other delays neglected).
- **Dynamic `gcc` instruction mix:** $23\%$ loads, $13\%$ stores, $19\%$ branches, $2\%$ jumps, and $43\%$ ALU instructions ($0.23 + 0.13 + 0.19 + 0.02 + 0.43 = 1.00$).
- **Pipelined hazard rates:** $50\%$ of loads have an immediate load-use stall. Also, $25\%$ of branches mispredict with a 1-cycle delay, and jumps always cost 2 cycles.

{slides:L21-48}

First, compute the single-cycle and multicycle baselines:
1. **Single-cycle datapath:** Every instruction takes cycles per instruction (CPI) $= 1$, and `lw` sets the clock period (IF $2\text{ ns}$ + ID $1\text{ ns}$ + EX $2\text{ ns}$ + MEM $2\text{ ns}$ + WB $1\text{ ns}$). Summing gives $2 + 1 + 2 + 2 + 1 = 8\text{ ns}$, so average instruction time is $1 \times 8\text{ ns} = \mathbf{8\text{ ns}}$.
2. **Multicycle datapath:** The clock cycle equals the slowest individual stage, $\max(2, 1, 2, 2, 1) = 2\text{ ns}$. Slide 48 states `8.04 ns` without listing per-class cycle counts. Those counts come from Lecture 16 on the page for Lectures 1 to 20. Loads take 5 cycles, stores 4, branches 3, jumps 3, and ALU instructions 4. Multiplying each class share by its cycles gives:
   - Loads: $0.23 \times 5 = 1.15$
   - Stores: $0.13 \times 4 = 0.52$
   - Branches: $0.19 \times 3 = 0.57$
   - Jumps: $0.02 \times 3 = 0.06$
   - ALU: $0.43 \times 4 = 1.72$
   - Sum: $\text{CPI}_{\text{multi}} = 1.15 + 0.52 + 0.57 + 0.06 + 1.72 = 4.02$.
   - Average instruction time: $4.02 \times 2\text{ ns} = \mathbf{8.04\text{ ns}}$.

:::widget datapath-timing preset=l21-47
Inspect the stage delays (`2 ns`, `2 ns`, `1 ns`) and `gcc` mix from Slide 47. Watch `lw` set the `8 ns` single-cycle clock and `2 ns` set the pipelined clock.
:::

### Pipelined CPI, Rounding Note, and Three-Way Speedup {slides:L21-48} {#l21b-pipelined-cpi}

In the five-stage pipeline, the clock period is again $2\text{ ns}$ (set by the slowest stage), and ideal CPI is $1$ cycle per instruction plus hazard stalls:
- **Loads (`23%`):** Half take 1 cycle ($0.5 \times 1 = 0.5$) and half suffer a 1-cycle stall ($0.5 \times 2 = 1.0$). Adding gives $0.5 + 1.0 = 1.5\text{ cycles/load}$, and contribution $0.23 \times 1.5 = 0.345$.
- **Stores (`13%`):** 1 cycle each. Contribution: $0.13 \times 1 = 0.13$.
- **Branches (`19%`):** Three quarters predict right ($0.75 \times 1 = 0.75$) and one quarter mispredict ($0.25 \times 2 = 0.50$). Adding gives $0.75 + 0.50 = 1.25\text{ cycles/branch}$, and contribution $0.19 \times 1.25 = 0.2375$.
- **Jumps (`2%`):** Always pay a 1-cycle fetch flush because the jump opcode is decoded in ID, giving $2\text{ cycles/jump}$. Contribution: $0.02 \times 2 = 0.04$.
- **ALU (`43%`):** 1 cycle each (forwarding eliminates ALU-to-ALU stalls). Contribution: $0.43 \times 1 = 0.43$.

Summing all five weighted terms gives the exact pipelined CPI:

$$\text{CPI}_{\text{pipe}} = 0.345 + 0.13 + 0.2375 + 0.04 + 0.43 = \mathbf{1.1825}$$

Multiplying by the $2\text{ ns}$ clock cycle yields the exact average instruction time:

$$T_{\text{pipe,avg}} = 1.1825 \times 2\text{ ns} = \mathbf{2.365\text{ ns}}$$

> **Rounding note (L21-48):** Slide 48 prints `CPI = 1.18` and then multiplies $1.18 \times 2 = 2.36\text{ ns}$. The exact values are $\text{CPI} = 1.1825$ and $1.1825 \times 2 = 2.365\text{ ns}$; the slide's `2.36 ns` simply comes from rounding CPI to two decimal places before multiplying, not from an arithmetic error.

Comparing all three datapaths on the exact numbers:

| Datapath | Clock period | Average CPI | Average time per instruction | Pipelined speedup over design |
| :- | :-: | :-: | :-: | :-: |
| Single-cycle | $8\text{ ns}$ | $1.00$ | $8.00\text{ ns}$ | $8.00 / 2.365 \approx \mathbf{3.38\times}$ ($3.39\times$ rounded) |
| Multicycle | $2\text{ ns}$ | $4.02$ | $8.04\text{ ns}$ | $8.04 / 2.365 \approx \mathbf{3.40\times}$ ($3.41\times$ rounded) |
| Pipelined | $2\text{ ns}$ | $1.1825$ ($1.18$ slide) | $2.365\text{ ns}$ ($2.36\text{ ns}$ slide) | $1.00\times$ |

Notice that even with realistic load-use stalls, branch mispredictions, and jump delays, pipelining runs over **$3.38\times$ faster** than single-cycle and **$3.40\times$ faster** than multicycle! See {{fig:l21b-perf-comparison-chart}} for the visual comparison.

:::diagram l21b-perf-comparison-chart
Caption: Average instruction time comparison across single-cycle (8.00 ns), multicycle (8.04 ns), and pipelined (2.365 ns exact; 2.36 ns slide rounded) datapaths on the Slide 47 and 48 gcc mix.
:::

:::explain
Compare the lengths of the three horizontal bars against the `0 ns` to `10 ns` axis at the bottom, where shorter bars mean faster execution. Notice that red **Single-cycle** (`8.00 ns`) and amber **Multicycle** (`8.04 ns`) are nearly tied. Look at the green **Pipelined** bar at the bottom (`2.365 ns` exact, `2.36 ns` rounded). It cuts average time by over three times.
:::

:::widget weighted-cpi preset=l21-48-pipe
Adjust the branch CPI or load CPI sliders to see how higher misprediction rates raise pipelined execution time. You can also [try the multicycle CPI preset](#try:weighted-cpi?preset=l21-48-multi) to verify `CPI = 4.02` and `8.04 ns`.
:::

:::question {#l21b-q-branch-cpi-mix}
**Q6 (Pipelined CPI: ID-Resolved vs MEM-Resolved Branches).** A benchmark has this mix on a $2\text{ ns}$ pipelined Central Processing Unit (CPU):
- 20% loads with a 40% load-use stall rate, and 10% stores at 1 cycle.
- 20% branches with 30% mispredicted, 5% jumps at 2 cycles, and 45% ALU at 1 cycle.
- (a) Compute pipelined CPI and average instruction time if branches resolve in ID (1-cycle misprediction penalty).
- (b) Repeat if branches resolve in MEM (3-cycle misprediction penalty), and find the speedup of ID resolution over MEM resolution.
:::

:::solution
**Given.** Clock = $2\text{ ns}$; mix = $20\%$ loads with $40\%$ stall rate, $10\%$ stores, $20\%$ branches with $30\%$ mispredicted, $5\%$ jumps at $2$ cc, and $45\%$ ALU at $1$ cc.

**Find.** Pipelined CPI and average time for ID-resolved and MEM-resolved branches, plus speedup.

**Method.** Compute each class's average cycles, form the weighted sum $\text{CPI} = \sum f_i \cdot \text{CPI}_i$, multiply by $2\text{ ns}$, and take the ratio.

1. Average load cycles: extra stall $= 0.40 \times 1 = 0.40$, so average $= 1 + 0.40 = 1.40$.
2. Load and store contributions: loads $0.20 \times 1.40 = 0.28$; stores $0.10 \times 1 = 0.10$.
3. Jump and ALU contributions: jumps $0.05 \times 2 = 0.10$; ALU $0.45 \times 1 = 0.45$.
4. Subtotal without branches: $0.28 + 0.10 + 0.10 + 0.45 = 0.93$.
5. ID-resolved branches (1-cycle penalty): extra stall $= 0.30 \times 1 = 0.30$, so average $= 1 + 0.30 = 1.30$.
6. ID-resolved branch contribution: $0.20 \times 1.30 = 0.26$, giving $\text{CPI}_{\text{ID}} = 0.93 + 0.26 = \mathbf{1.19}$.
7. ID-resolved average instruction time: $1.19 \times 2\text{ ns} = \mathbf{2.38\text{ ns}}$.
8. MEM-resolved branches (3-cycle penalty): extra stall $= 0.30 \times 3 = 0.90$, so average $= 1 + 0.90 = 1.90$.
9. MEM-resolved branch contribution: $0.20 \times 1.90 = 0.38$, giving $\text{CPI}_{\text{MEM}} = 0.93 + 0.38 = \mathbf{1.31}$.
10. MEM-resolved average instruction time: $1.31 \times 2\text{ ns} = \mathbf{2.62\text{ ns}}$.
11. Speedup of ID over MEM resolution: $2.62\text{ ns} / 2.38\text{ ns} \approx \mathbf{1.10\times}$.

**Check.** Moving branches to ID saves 2 cycles on $30\%$ of $20\%$ of instructions: $2 \times 0.30 \times 0.20 = 0.12$ CPI, and $1.31 - 0.12 = 1.19$.

**Answer.** ID-resolved gives **CPI = 1.19** and **2.38 ns**; MEM-resolved gives **CPI = 1.31** and **2.62 ns**; speedup = **1.10x**.
:::

:::question {#l21b-q-three-way-timing}
**Q7 (Effect of Slower Memory on All Three Datapaths).** Keep the Slide 47 `gcc` mix (`CPI_multi = 4.02`, `CPI_pipe = 1.1825`). Now suppose memory slows to $3\text{ ns}$ while ALU stays $2\text{ ns}$ and registers stay $1\text{ ns}$. Compute the new average instruction time for all three datapaths and the new pipelined speedups.
:::

:::solution
**Given.** Memory = $3\text{ ns}$, ALU = $2\text{ ns}$, register file = $1\text{ ns}$; `CPI_single = 1.00`, `CPI_multi = 4.02`, `CPI_pipe = 1.1825`.

**Find.** New average instruction time for single-cycle, multicycle, and pipelined CPUs, plus pipelined speedups over single-cycle and multicycle.

**Method.** Recompute the single-cycle `lw` critical path and the slowest-stage clock period for multicycle and pipelined CPUs, then multiply by each CPI.

1. Single-cycle clock period (`lw` path: IF + ID + EX + MEM + WB): $3 + 1 + 2 + 3 + 1 = 10\text{ ns}$. Average time: $1 \times 10\text{ ns} = \mathbf{10.0\text{ ns}}$.
2. Slowest stage for multicycle and pipelined CPUs: $\max(3, 1, 2, 3, 1) = 3\text{ ns}$.
3. Multicycle average time: $4.02 \times 3\text{ ns} = \mathbf{12.06\text{ ns}}$.
4. Pipelined average time: $1.1825 \times 3\text{ ns} = \mathbf{3.5475\text{ ns}}$.
5. Pipelined speedup over single-cycle: $10.0 / 3.5475 \approx \mathbf{2.82\times}$.
6. Pipelined speedup over multicycle: $12.06 / 3.5475 \approx \mathbf{3.40\times}$.

**Check.** Multicycle and pipelined clocks both scale by $3 / 2 = 1.5$, so their relative speedup stays $4.02 / 1.1825 \approx 3.40\times$, whereas single-cycle scales only by $10 / 8 = 1.25$, lowering pipelined-vs-single speedup from $3.38\times$ to $2.82\times$.

**Answer.** Single-cycle = **10.0 ns**, multicycle = **12.06 ns**, pipelined = **3.5475 ns**; pipelined speedup is **2.82x** over single-cycle and **3.40x** over multicycle.
:::

:::question {#l21b-q-jump-delay-conceptual}
**Q8 (Why Unconditional Jumps Still Cost 2 Cycles).** On Slides 47 and 48, unconditional jumps (`j`) require no register comparison, yet they still incur a 1-cycle delay (2 cycles per jump). Explain why.
:::

:::solution
**Answer.** A jump costs 1 flush cycle because `Op[31:26]` and the target field are decoded only in ID. By then, the next sequential instruction has already entered IF.

**Why.**
1. During IF, the processor has only `PC`. It cannot tell what instruction sits in memory until the read ends.
2. Meanwhile, the IF stage automatically increments `PC` to `PC + 4` and begins fetching that sequential instruction on the very next cycle.
3. Only during ID does control recognize the `j` opcode and redirect `PC` to `PC[31:28] || IR[25:0] || 00`.
4. Therefore, `IF.Flush` must discard the sequential instruction already sitting in IF, creating 1 wasted cycle for every jump (2 cycles total).

**Common wrong answer.** Assuming jumps take 1 cycle because they never mispredict a condition. Even without a condition check, decoding the jump in ID comes one cycle too late to prevent fetching `PC + 4`.
:::

## Quick Revision: Control Hazards and Performance {slides:none} {#l21b-rev-control-hazards}

:::recap
| Concept | Key formula or rule | Where |
| :- | :- | :- |
| MEM-resolved branch penalty | Predict-not-taken flushes ==3 sequential instructions== on a taken branch (`PCSrc` in MEM) | [Predict-Not-Taken](#l21b-predict-not-taken) |
| ID-resolved branch hardware | Move ==branch target adder== and ==fast `XOR`-`NOR` comparator (`=`)== into ID | [Branch Decision in ID](#l21b-id-branch-hardware) |
| Flushing in ID | ==`IF.Flush = 1`== zeros `IF/ID` into a `nop`, cutting misprediction delay to ==1 clock cycle== | [Flushing with IF.Flush](#l21b-if-flush) |
| Branch data-hazard stalls | 2nd/3rd ALU: ==0 stalls==; 1st ALU or 2nd `lw`: ==1 stall==; immediately preceding `lw`: ==2 stalls== | [Data Hazards for Branches](#l21b-branch-data-hazards) |
| Single-cycle vs multicycle | Slide 47/48 `gcc` mix (`2, 2, 1 ns`): single-cycle ==$8\text{ ns}$==; multicycle ==$4.02 \times 2 = 8.04\text{ ns}$== | [Baselines](#l21b-perf-baselines) |
| Pipelined CPI and time | Exact ==$\text{CPI} = 1.1825$==, time ==$2.365\text{ ns}$== (slide rounded: ==$1.18$== and ==$2.36\text{ ns}$==); ==$3.38\times$== vs single | [Pipelined CPI](#l21b-pipelined-cpi) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| control hazard | branch hazard | #l21b-pipelined-hazards | Pipeline hazard where fetch must choose the next PC before a branch outcome or target address is known. |
| predict branch-not-taken | predict-not-taken | #l21b-branch-in-mem | Static policy that continues fetching sequential instructions after a branch and flushes them only if the branch is taken. |
| flush | flushing | #l21b-branch-in-mem | Discarding wrong-path instructions already in the pipeline by turning them into harmless nops. |
| branch misprediction penalty | branch delay penalty | #l21b-predict-not-taken | Number of wasted clock cycles lost when a taken branch flushes speculatively fetched sequential instructions. |
| equality comparator | register comparator | #l21b-id-branch-hardware | Fast bitwise XOR-NOR gate tree in the ID stage that tests register equality without ALU carry delay. |
| IF.Flush | | #l21b-if-flush | Control signal asserted on a taken ID-resolved branch to zero the instruction field of the IF/ID register into a nop. |
| branch target adder | | #l21b-id-branch-hardware | Dedicated adder computing PC + 4 plus the sign-extended, left-shifted immediate offset; moved from EX to ID to cut branch delay. |
| PCSrc | | #l21b-branch-in-mem | Multiplexor selector choosing PC + 4 (0) or the branch target address (1) as the next PC value. |
| wrong-path instruction | wrong-path instructions | #l21b-branch-in-mem | Sequential instruction fetched speculatively behind a taken branch that must be flushed before altering architectural state. |
| balanced pipeline stages | | #l21b-id-branch-hardware | Design goal of keeping every pipeline stage near equal delay so no single stage stretches the shared clock cycle. |
| branch data hazard | data hazards for branches | #l21b-branch-data-hazards | Data dependency where an ID-resolved branch compares a register still being computed by an earlier instruction in EX or MEM. |
| jump delay | | #l21b-pipelined-cpi | One-cycle flush penalty incurred by an unconditional jump because its opcode and target are decoded in ID after PC + 4 is fetched. |
| average instruction time | | #l21b-perf-baselines | Product of average CPI and clock cycle time, used to compare single-cycle, multicycle, and pipelined datapaths directly. |
| Bubble (nop) | | | hide |
| Always stall | | | hide |
| Clock 3 | | | hide |
| Clock 4 | | | hide |
:::
