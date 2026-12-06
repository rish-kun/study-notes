# Outline: part9, L18 slides 1 to 32 (prefix `l18a-`)

Writer: read `outlines/READABILITY.md` first, then this outline, then the brief (sections 4, 4a, 5, 8, 9). Topics: t36, t37, t38. Part10 (L18 slides 33 to 62, already written) starts with single clock cycle diagrams, the multiple clock cycle diagram, the uniform 5 stage length, ideal CPI $(N + 4)/N$ and all pipeline control. Do not teach any of that here.

Deck: `Lec 18-20 Pipelined Architecture.pdf`. Slides 13 and 14 are a build: 13 shows the load-use hazard, 14 repeats it and adds the one stall panel. Slides 22 to 30 are pictures only (titles only in the text file): read them from the image.

Cross-file links allowed (registry only): `l1-introduction-and-cpu-performance-measure`, `l4-mips-instruction-set`, `l12-single-cycle-datapath-implementation`, `l13-single-cycle-control-unit`, `l14-multicycle-datapath-implementation`, `l16-multicycle-control`, `l18b-pipelined-architecture`.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Pipelined Architecture (slides 1 to 32) | `l18a-pipelined-architecture` | 1 (heading), 2 (lone marker before the agenda paragraph) | t36 |
| `##` The Pipelining Idea | `l18a-pipelining-idea` | 3 | t36 |
| `###` The Laundry Analogy | `l18a-laundry` | 3 | t36 |
| `###` Single-Cycle versus Pipelined Timing | `l18a-single-vs-pipelined` | 4 | t36 |
| `###` Throughput, Latency and the Slowest Stage | `l18a-throughput-latency` | 5 | t36 |
| `##` Why MIPS Is Easy to Pipeline | `l18a-mips-for-pipelining` | 6 | t36 |
| `##` Pipeline Hazards | `l18a-hazards` | 7 | t37 |
| `###` Structural Hazards | `l18a-structural-hazards` | 8 | t37 |
| `###` Control Hazards, Solution 1: Stall | `l18a-control-stall` | 9 | t37 |
| `###` Solution 2: Predict Branch Not Taken | `l18a-predict-not-taken` | 10 | t37 |
| `###` Solution 3: Delayed Branch | `l18a-delayed-branch` | 11 | t37 |
| `###` Data Hazards and Forwarding | `l18a-data-forwarding` | 12 | t37 |
| `###` The Load-Use Data Hazard | `l18a-load-use` | 13 (heading), 14 (lone marker before the stall paragraph) | t37 |
| `###` Reordering Code to Avoid a Stall | `l18a-reorder-code` | 15 | t37 |
| `##` Building the Pipelined Datapath | `l18a-pipelined-datapath` | 16 | t38 |
| `###` The Five Stages on the Single-Cycle Datapath | `l18a-five-stages` | 16, 17 (lone), 18 (lone) | t38 |
| `###` Pipeline Registers | `l18a-pipeline-registers` | 19, 20 (lone), 21 (lone) | t38 |
| `##` Load and Store, Stage by Stage | `l18a-load-store-stages` | 22 | t38 |
| `###` A Load in Five Stages | `l18a-load-stages` | 22 (heading), range `L18-22..26` alone before the steps card | t38 |
| `###` The Wrong Write Register and the Fix for the Load | `l18a-write-register-bug` | 26 (heading), 27 (lone) | t38 |
| `###` A Store in Five Stages | `l18a-store-stages` | 28 (heading), range `L18-28..30` before its steps card | t38 |
| `###` The Corrected Datapath for Every Instruction | `l18a-corrected-datapath` | 31 (heading), 32 (lone) | t38 |
| `##` Quick Revision: Pipelining, Hazards and the Pipelined Datapath | `l18a-rev-pipelining` | none | |

- No skips: slides 1 to 32 are all mapped (notes.json skips only L18-62, which is part10's).
- Slide 26 is mapped twice (load steps card range and the bug heading) and slide 13/14 by the load-use subsection: within S8.
- Question markers: lone markers before questions name the slide of the method (listed per question).

## Section plans

### `#` l18a-pipelined-architecture (slides 1, 2)

- Question for the reader: why build a third datapath after single cycle and multicycle?
- Already known: single cycle clock fits the slowest instruction (link `l12-single-cycle-datapath-implementation`, `l13-single-cycle-control-unit`); multicycle splits into steps and shares units (link `l14-multicycle-datapath-implementation`).
- Opening paragraph (C1): single cycle finishes one instruction per long cycle; most hardware sits idle most of the cycle (the instruction memory is busy only at the start, the register write only at the end). Pipelining keeps every unit busy with a different instruction.
- Lone `{slides:L18-2}` paragraph: the agenda in words: overlapping instructions, the datapath, hazards; control design is the second half of the lecture (link `l18b-pipelined-architecture`). No list copied from the slide.

### `##` l18a-pipelining-idea, `###` l18a-laundry (slide 3)

- Question: what does "overlap" mean, on an everyday task?
- Ideas in order: four loads (A, B, C, D), four tasks each (wash, dry, fold, store), 30 min per task; one person waits for a load to finish everything before starting the next (not pipelined); the pipelined way starts washing B as soon as A moves to the dryer. Condition the slide states: separate tasks use separate hardware, so they can overlap.
- Small case (running sentences, numbers verified twice):
  - Not pipelined: $4 \times 30 = 120$ min per load; $4 \times 120 = 480$ min $= 8$ h, 6 PM to 2 AM (matches the slide's axis).
  - Pipelined: load A ends after 120 min; each later load ends 30 min after the one before: $120 + 3 \times 30 = 120 + 90 = 210$ min $= 3.5$ h, 6 PM to 9:30 PM.
  - Second route: count the 30 min slots, $4 + 3 = 7$ slots, $7 \times 30 = 210$ min.
- C2 keyidea (after the case): one load still takes 2 h; what improves is how often a load finishes.
- Diagram `l18a-laundry`: two timelines from 6 PM to 2 AM, rows A to D, four coloured task blocks per row (wash blue, dry green, fold amber, store violet), top not pipelined, bottom pipelined; mark 2 AM and 9:30 PM. Redraws slide 3.
- C5 here (think of it like this): each task is one hardware unit; each load is one instruction. Say where it breaks: in a processor a later instruction may need the result of an earlier one (the hazards section).
- Confusion: "pipelining makes each load faster": no, load A still takes 120 min.

### `###` l18a-single-vs-pipelined (slide 4)

- Question: what does the same overlap give for MIPS instructions?
- Given (table): memory access 2 ns, ALU 2 ns, register read or write 1 ns (slide's green line); three `lw` instructions (`lw $1, 100($0)`, `lw $2, 200($0)`, `lw $3, 300($0)`).
- Worked example (Recipe N, in the flow):
  1. Single cycle clock = the whole `lw` path: fetch 2 + register read 1 + ALU 2 + data access 2 + register write 1. Write as $2 + 1 + 2 + 2 + 1 = \mathbf{8}$ ns. Reason: one cycle must fit the slowest instruction, and `lw` uses all five units (link `l13-single-cycle-control-unit` for why `lw` sets the clock).
  2. Pipelined clock = the slowest stage = **2 ns**. The 1 ns register stages still get a full 2 ns slot (the slide draws the Reg box inside a 2 ns slot): the clock cannot change from stage to stage.
  3. Three loads, single cycle: $3 \times 8 = \mathbf{24}$ ns.
  4. Three loads, pipelined: the first finishes after $5 \times 2 = 10$ ns; each later one 2 ns later: $10 + 2 \times 2 = 10 + 4 = \mathbf{14}$ ns.
  5. Speedup for these three: $24 / 14 = 1.71$ (to two decimals; $24/14 = 1.714$).
  - Check: read the finishing times off the slide's axis: the third single cycle `lw` starts at 16 ns, so it ends at $16 + 8 = 24$ ns; the third pipelined `lw` starts at 4 ns, so it ends at $4 + 10 = 14$ ns. Fails if the stage count or the clock is wrong.
  - Answer line says what it shows: the pipeline wins even with only three instructions.
- Diagram `l18a-single-vs-pipelined`: two timing rows like slide 4, time axis 0 to 24 ns top and 0 to 14 ns bottom, stage boxes labelled Instruction fetch, Reg, ALU, Data access, Reg; the 2 ns slots marked under the pipelined row. Place after the collected result (it shows results: brief 4a item 6).
- Widget: `:::widget datapath-timing preset=l18-4` right after the example. Try-line idea: change `reg` to 2 and watch the single cycle time grow while the pipeline clock stays 2 ns.
- Confusion: "the pipelined `lw` takes 8 ns too": it takes 10 ns, because every stage takes the slowest stage's 2 ns.

### `###` l18a-throughput-latency (slide 5)

- Question: what exactly gets faster, and what limits it?
- Ideas in order: **latency** of one task (link part1's definition, `l1-introduction-and-cpu-performance-measure`: latency there means response time; same meaning here); **throughput** (tasks finished per unit time, also part1); slide point 1: pipelining does not reduce latency, it raises throughput (instance: `lw` 8 ns single cycle, 10 ns pipelined, yet one finishes every 2 ns); slide point 2: the pipeline rate is limited by the longest stage; **potential speedup** = number of stages (keep "potential"); unbalanced stages reduce it.
- Worked continuation on slide 4 numbers (one chain each):
  - Ideal with 5 balanced stages: $8 / 5 = 1.6$ ns per stage, speedup limit 5.
  - Real (unbalanced, slowest stage 2 ns): one instruction finishes every 2 ns, so for many instructions the speedup approaches $8 / 2 = \mathbf{4}$, not 5.
  - Show with a count: 1003 loads: single cycle $1003 \times 8 = 8024$ ns; pipelined $10 + 1002 \times 2 = 10 + 2004 = 2014$ ns; $8024 / 2014 = 3.98$. Label 1003 as the notes' own choice.
- C6 here (formal, once): time for $N$ instructions on a $k$ stage pipeline with clock $T$: the first after $k \times T$, each later one $T$ later: $k \times T + (N - 1) \times T$. Tie symbols to slide 4 ($k = 5$, $T = 2$ ns, $N = 3$ gives 14 ns). Do not convert to CPI (part10 does that at slide 43).
- Takeaway line: the slowest stage sets the clock; the stage count sets only the best case.
- Confusion: "5 stages, so 5 times faster": only with balanced stages and many instructions.
- Question l18a-q-unbalanced-stages here (see questions).

### `##` l18a-mips-for-pipelining (slide 6)

- Question: why is the MIPS instruction set a good fit for a 5 stage pipeline?
- Already known (link `l4-mips-instruction-set`): R, I and J formats; restate the three field layouts in a small table (R: op, rs, rt, rd, shamt, funct; I: op, rs, rt, 16 bit address; J: op, 26 bit address), field widths 6, 5, 5, 5, 5, 6 and 6, 5, 5, 16 and 6, 26.
- Four slide points as a table (claim, so what for the pipeline, instance):
  - All instructions are 32 bits: fetch is the same for every instruction, and the next PC is always PC + 4 during fetch.
  - Few formats, `rs` and `rt` in the same place in R and I: decode and register read fit in one stage, and the registers can be read before the instruction is fully decoded.
  - Memory operands only in `lw` and `sw`: memory access sits in exactly one stage (MEM), after the address is computed in EX.
  - Operands aligned in memory: one data transfer needs one memory access, so MEM always takes one stage.
- Contrast (labelled addition, one sentence): an instruction set with variable length or with memory operands inside arithmetic instructions would need extra or repeated stages.
- Takeaway: MIPS was designed to be pipelined.
- Question l18a-q-memory-operand-instruction here.

### `##` l18a-hazards (slide 7)

- Question: what can stop the next instruction from starting in the next cycle?
- Define **hazard** first (a situation in which the next instruction cannot run in its planned cycle). Then a three-row table, from slide 7, each row: kind, what conflicts, one-line instance from the coming slides:
  - **structural hazard**: two instructions at different stages want one hardware unit in the same cycle (one memory for fetch and data).
  - **control hazard**: which instruction to fetch next depends on a branch still in the pipeline (`beq`).
  - **data hazard**: an instruction needs a value a previous instruction has not produced yet (`add` then `sub` using `$s0`).
- Define **stall** and **bubble** here (both are used from slide 9 on): a stall holds the later instruction back one cycle; the empty slot that moves down the pipeline is a bubble.
- Note: part10 also defines structural hazard in its slide 43 context; here is its first definition on the page.

### `###` l18a-structural-hazards (slide 8)

- Question: what goes wrong if instructions and data share one memory?
- Small case on slide 8: four `lw` (`$1` to `$4`, offsets 100 to 400), clock 2 ns. `lw $1` reads data memory in its 4th stage, 6 to 8 ns. `lw $4` is fetched in the same slot, 6 to 8 ns. One memory with one read port cannot serve both.
- Diagram `l18a-structural-memory`: multiple clock cycle view of the four loads, the clash at 6 to 8 ns marked red on `lw $1` Data access and `lw $4` Instruction fetch. Redraws slide 8.
- Slide's last point: MIPS was designed to be pipelined, so structural hazards are easy to avoid: separate instruction and data memories (as in the single cycle datapath, link `l12-single-cycle-datapath-implementation`).
- Do not count the stall cycles here: that is question l18a-q-single-memory (the slide does not say what the hardware does; the question states an assumption).

### `###` l18a-control-stall (slide 9)

- Question: what should the pipeline fetch right after a `beq`?
- Define control hazard decision on slide 9's example: `add $4, $5, $6`, `beq $1, $2, 40`, `lw $3, 300($0)`.
- Key fact (slide's green note): the branch outcome is computed in ID "with added hardware (later...)". Explain: the comparison is known at the end of `beq`'s ID stage, one cycle after its fetch. Say plainly that this datapath (slide 17) decides in MEM, and that the extra ID hardware is built in Lecture 21 (page B, restate, no link).
- Small case: without the decision, `lw` cannot be fetched at 4 ns; it waits one slot and is fetched at 6 ns. The slide marks **4 ns** between the two fetches instead of 2 ns: one bubble, one cycle lost per branch.
- Diagram `l18a-control-stall`: the three rows, one bubble (grey) between `beq` and `lw`, the 4 ns gap marked. Redraws slide 9.
- Cost line: every branch costs one extra cycle, taken or not.

### `###` l18a-predict-not-taken (slide 10)

- Question: can we avoid waiting by guessing?
- Ideas: **predict branch not taken**: keep fetching the next instruction in order; if the guess is right, nothing is lost; if wrong, the wrongly fetched instruction is thrown away (**flush**, slide's "undo (=flush) lw") and the target is fetched.
- Two cases on slide 10 (one row table: case, what is fetched after `beq`, gap, cycles lost):
  - Prediction success (branch not taken): `lw $3, 300($0)` 2 ns after `beq`, 0 lost.
  - Prediction failure (taken): `lw` is fetched, then flushed (five bubbles in its row), and `or $7, $8, $9` at the target is fetched 4 ns after `beq`: 1 cycle lost.
- Diagram `l18a-predict-not-taken`: two panels, success and failure, bubbles in the flushed row. Redraws slide 10.
- Widget: `:::widget pipeline-diagram preset=l18-10` (the preset sets `taken=1`). Try-line idea: switch `taken` to 0 and watch the flushed row become a normal `lw`.
- Confusion: a flush is not free when the guess is right? It is: a right guess costs 0 cycles; only a wrong guess costs the cycle.

### `###` l18a-delayed-branch (slide 11)

- Question: can the slot after a branch do useful work instead?
- Ideas: **delayed branch**: the instruction right after the branch always runs; the branch takes effect one instruction later. That position is the **branch delay slot** (slide: "delayed branch slot"). The compiler must find an instruction that is independent of the branch outcome. Slide: "MIPS does this".
- Small case: `beq $1, $2, 40`, then `add $4, $5, $6` in the slot, then `lw $3, 300($0)`. Why `add` is legal: it reads `$5`, `$6` and writes `$4`; `beq` reads `$1`, `$2`; no register in common, and `add` must run whichever way the branch goes. No bubble: fetches at 2 ns spacing.
- Diagram `l18a-delayed-branch`: three rows, no bubble, the slot row labelled. Redraws slide 11.
- Comparison table at the end of the three subsections (one home for the comparison): solution, cycles lost per branch when taken, when not taken, who does the work (hardware or compiler). Stall 1 and 1; predict not taken 1 and 0; delayed branch 0 and 0 when the slot is filled with a useful instruction (if not, a `nop` fills it and costs the cycle: label as an addition).
- Takeaway: control hazards cost one cycle per branch at most here, because the decision is made in ID.

### `###` l18a-data-forwarding (slide 12)

- Question: what if the next instruction needs the result right away?
- Define **data hazard** case on slide 12: `add $s0, $t0, $t1` then `sub $t2, $s0, $t3`.
- Define the slide's diagram notation before reading it: stage boxes IF, ID, EX, MEM, WB; shading means the unit is used; left half shaded = write, right half = read.
- Small case with times (slide axis, 2 ns per stage): `add` has the sum at the end of EX, 6 ns. It writes `$s0` in WB, 8 to 10 ns. `sub` needs `$s0` at the start of its EX, 6 ns. Waiting for the register file means the value must go back in time (red line on the slide). The sum already exists at 6 ns inside the pipeline, so a wire can pass it straight to the ALU input of `sub` (green line): **forwarding** (also called bypassing: label the alternative name as an addition).
- Diagram `l18a-forwarding`: the two rows, red arrow from `add` WB back to `sub` EX start, green arrow from end of `add` EX to start of `sub` EX. Redraws slide 12.
- Widget: `:::widget pipeline-diagram preset=l18-12`. Try-line idea: set `forward` to 0 and count the stall cycles that appear (2; the widget assumes the register file writes in the first half of a cycle and reads in the second, which part10 explains: say so in the try-line or not at all).
- Slide strength: "Forward data if possible": keep "if possible", which the next slide cashes in.

### `###` l18a-load-use (slides 13, 14)

- Question: can forwarding always save us?
- Small case on slide 13: `lw $s0, 20($t1)` then `sub $t2, $s0, $t3`. The loaded value exists only at the end of MEM, 8 ns. `sub` needs it at the start of its EX, 6 ns. No wire can send a value back in time: forwarding is not enough. Name: **load-use data hazard** (an instruction uses the register a load is loading, right after it).
- Lone `{slides:L18-14}` before: one stall (bubble row on slide 14) moves `sub`'s EX to 8 to 10 ns; the value is then forwarded from the end of MEM to the start of EX in time.
- Diagram `l18a-load-use`: two panels (without stall: the impossible backward line; with one stall: bubbles and the forward line). Redraws slide 14 (which contains 13).
- Widget: `:::widget pipeline-diagram preset=l18-13`. Try-line idea: find the cycle in which `sub` repeats ID.
- Pitfall (C7) after this subsection: "any dependence needs a stall" (no: ALU to ALU is forwarded with 0 stalls, slide 12) and "a load needs a stall before any later instruction" (no: only an instruction that uses the loaded register right after it).

### `###` l18a-reorder-code (slide 15)

- Question: can the compiler remove the stall instead of the hardware?
- Given: the slide's code (in a code block, slide's form):
  - `lw $t0, 0($t1)`, `lw $t2, 4($t1)`, `sw $t2, 0($t1)`, `sw $t0, 4($t1)`; say what it does (swaps the words at `0($t1)` and `4($t1)`).
- Working (labelled steps):
  1. Find each use of a loaded register: `sw $t2` uses `$t2` right after `lw $t2`: load-use, 1 stall (slide marks "Data hazard"). `sw $t0` uses `$t0` two instructions after `lw $t0`: no stall.
  2. The two stores are independent of each other, so their order can change without changing the result (different addresses).
  3. Reordered (slide): `lw $t0`, `lw $t2`, `sw $t0, 4($t1)`, `sw $t2, 0($t1)`. Now `$t2` is used two instructions after its load: no stall.
  4. Cycles with forwarding: original $4 + 4 + 1 = 9$ cycles; reordered $4 + 4 = 8$ cycles (instruction count plus 4 for the first instruction's other stages, plus stalls; from the count rule of `l18a-throughput-latency`).
  - Check: the widget presets `l18-15a` and `l18-15b` show 9 and 8 cycles. Also check that both orders store the same values: `0($t1)` gets old `4($t1)`, `4($t1)` gets old `0($t1)`.
- Diagram `l18a-reorder-code`: two multiple clock cycle grids (original with one bubble, reordered without). Not on the slide (slide 15 is code only): list it as the notes' drawing.
- Widgets: `:::widget pipeline-diagram preset=l18-15a` then the inline link `[the reordered code](#try:pipeline-diagram?preset=l18-15b)` in the same try-line, or a second placement `preset=l18-15b`. One try-line only.
- Warning to state: the slide counts the `sw` after `lw` as a stall, like the hardware of Lecture 21 (which forwards only into EX). Do not mention a memory to memory forward.
- Takeaway for `##` hazards: structural hazards are avoided by design, control hazards cost at most one cycle here, data hazards are forwarded except load-use, which costs one stall or a reordering.
- Questions here: l18a-q-single-memory, l18a-q-branch-loop, l18a-q-find-hazards, l18a-q-reorder-loads.

### `##` l18a-pipelined-datapath, `###` l18a-five-stages (slides 16, 17, 18)

- Question: how do we turn the single cycle datapath into a pipeline?
- Already known: the five steps (link `l14-multicycle-datapath-implementation` and part7's IF/ID terms; restate names once): IF instruction fetch and PC increment; ID decode and register read; EX execute or calculate address; MEM memory access; WB write result into register.
- Slide 16 contrast as a 3-row table: single cycle (all five steps in one cycle, dedicated hardware per step), multicycle (one step per cycle, shared hardware), pipelined (one step per cycle, keep the dedicated hardware, a new instruction starts every cycle).
- Lone `{slides:L18-17}`: the slide's figure is the single cycle datapath with control, cut by blue lines into IF, ID, EX, MEM, WB, with the PCSrc multiplexor circled red and an arrow back to IF. Explain the cut: each unit belongs to the stage that uses it.
- Lone `{slides:L18-18}`: the same datapath in block form (the "steps" review), five stage labels under it.
- Diagram `l18a-five-stages`: the single cycle datapath in block form with the five stage bands, and the two right-to-left paths in red (WB write data and write register to the register file; the branch target through the PCSrc multiplexor back to the PC). Redraws slides 17 and 18.
- Hold the right-to-left explanation for slide 21 (its home), and in this subsection only name the two paths in the figure note.

### `###` l18a-pipeline-registers (slides 19, 20, 21)

- Question: when five instructions share the datapath, where does each keep its values?
- Slide 19 idea: breaking into cycles while keeping the hardware lets a new instruction start every cycle, but values made in one stage must be held for the next stage, because the stage behind is already working on the next instruction. Define **pipeline register** (a register between two stages, written at the end of every cycle); names IF/ID, ID/EX, EX/MEM, MEM/WB, each named by the two stages it sits between.
- Lone `{slides:L18-20}`: worked example "pipeline register widths" (slide prints 64, 128, 97, 64 bits; derive them).
  - Given (table): every field each register holds, 32 bits each except Zero (1 bit).
  - Working (grid form, rule in the header "width = sum of fields"):
    - IF/ID: instruction 32 + PC + 4 32 = $32 + 32 = \mathbf{64}$.
    - ID/EX: PC + 4 32 + read data 1 32 + read data 2 32 + sign-extended immediate 32 = $32 + 32 + 32 + 32 = \mathbf{128}$.
    - EX/MEM: branch target 32 + Zero 1 + ALU result 32 + read data 2 32 = $32 + 1 + 32 + 32 = \mathbf{97}$.
    - MEM/WB: memory read data 32 + ALU result 32 = $32 + 32 = \mathbf{64}$.
  - Check: the slide's printed widths 64, 128, 97, 64. Fails if a field is dropped or counted twice.
  - Say: these widths count data only; part10 adds the control bits (link `l18b-pipelined-architecture`).
- Diagram `l18a-pipeline-registers`: the datapath with the four tall registers and their widths. Redraws slide 20.
- Lone `{slides:L18-21}`: answer the slide's question "Only data flowing right to left may cause hazard, why?" Values that flow left to right go with their own instruction into its next stage. The two right-to-left paths carry a result from an older instruction (further right) into a stage where a younger instruction already is: WB to the register file gives data hazards; the branch target through PCSrc in MEM gives control hazards. Small case: `add $s0` in WB while `sub` reading `$s0` is three stages behind.
- Confusion: pipeline registers are not programmer-visible registers like `$t0` (part7's internal registers are the analogy).

### `##` l18a-load-store-stages, `###` l18a-load-stages (slides 22 to 26)

- Question: what exactly happens to one `lw` in each stage?
- Small worked case with numbers (notes' own values, slides have none): `lw $s0, 20($t1)` at PC 0x0040 0000, `$t1` = 1000, the word at address 1020 holds 55. Register numbers: `$s0` = 16, `$t1` = 9.
- Notation before the card: in the slides' pictures a unit shaded on its right half is being read, on its left half written (same rule as slide 12).
- Steps card (range `{slides:L18-22..26}` alone before it; each step links its slide):
  1. **IF** (slide 22, "for Load, Store, ..."): read instruction memory at PC; compute PC + 4 = 0x0040 0004; write both into IF/ID; PC + 4 also goes back to the PC.
  2. **ID** (slide 23): read register `rs` = 9, giving 1000; read `rt` (unused data for `lw`); sign-extend 20 to 32 bits; write PC + 4, the two register values and 20 into ID/EX.
  3. **EX** (slide 24): ALU adds read data 1 and the immediate: $1000 + 20 = \mathbf{1020}$; result into EX/MEM.
  4. **MEM** (slide 25): read data memory at 1020, giving 55; into MEM/WB.
  5. **WB** (slide 26): the multiplexor picks the memory data (55) and the register file writes it into the register whose number is on its Write register input.
  - Collected: `$s0` should become 55, written in cycle 5.
- Diagram `l18a-load-stages`: five compact panels (IF to WB), the active unit and the pipeline register written in each panel shaded blue with right/left half shading; redraws slides 22 to 26. Place after the card.
- Takeaway: IF and ID are the same for every instruction; EX, MEM and WB depend on the class.

### `###` l18a-write-register-bug (slides 26, 27)

- Question: on slide 26, whose register number reaches the Write register input?
- Explain: the number comes from IF/ID. In cycle 5, IF/ID holds the instruction fetched in cycle 4, which is now in ID, not the `lw`. So the loaded word goes into a register named by a later instruction (slide's "Wrong register number").
- Small case: say only the rule ("the instruction now in ID"); do not name which concrete register, because question l18a-q-write-register-bug does that.
- Fix (lone `{slides:L18-27}`, "Corrected Datapath for Load"): carry the 5 bit destination number with the instruction: from IF/ID into ID/EX, then EX/MEM, then MEM/WB, and feed the Write register input from MEM/WB, so number and data arrive together in WB.
- Diagram `l18a-write-register-fix`: two panels: (a) the bug, the Write register wire from IF/ID in red; (b) the fix, the 5 bit wire through ID/EX, EX/MEM, MEM/WB in green. Redraws slides 26, 27 (and 31, 32 show the same).
- Confusion: "the number is wrong because the wire is wrong in the single cycle datapath": no, the single cycle datapath had one instruction at a time; the bug appears only because IF/ID now holds a different instruction.

### `###` l18a-store-stages (slides 28 to 30)

- Question: how does `sw` differ after ID?
- Small case: the same IF and ID as the load (slides 22, 23). Notes' values (kept apart from question l18a-q-store-registers): `sw $s0, 24($t1)` with `$t1` = 1000, `$s0` = 55.
- Steps card (range `{slides:L18-28..30}`):
  1. **EX** (slide 28): address $1000 + 24 = \mathbf{1024}$; the value of `rt` (`$s0` = 55, read in ID) is passed into EX/MEM, because MEM needs it as the data to write.
  2. **MEM** (slide 29): write 55 into data memory at 1024 (left half shaded).
  3. **WB** (slide 30): nothing happens; the store writes no register.
- Point: so the write register bug does no harm to a store (it writes no register), but every instruction that writes a register needs the fix.
- No separate diagram (the load panels and the fix figure cover the units); optional: none.

### `###` l18a-corrected-datapath (slides 31, 32)

- Question: what does the corrected datapath look like, and how wide are the registers now?
- Slide 31 restates the bug for all instructions ("Write register number comes from another later instruction!"): one sentence and a link back to `l18a-write-register-bug` (reference, no rerun).
- Lone `{slides:L18-32}`: widths after the fix, grid with the rule "old width + 5":
  - IF/ID: unchanged, **64** (the number is still inside the instruction word).
  - ID/EX: $128 + 5 = \mathbf{133}$.
  - EX/MEM: $97 + 5 = \mathbf{102}$.
  - MEM/WB: $64 + 5 = \mathbf{69}$.
  - Check: slide 32 prints 64, 133, 102, 69.
- Note in place: slide 32's simplified datapath carries one 5 bit field (the load's `rt`). An R-type writes `rd`; the datapath with control in part10 carries both and picks with RegDst in EX (link `l18b-pipelined-architecture`).
- Diagram `l18a-corrected-datapath`: slide 32 redrawn with the 5 bit wire in green and the four widths. (If the writer prefers fewer figures, panel (b) of `l18a-write-register-fix` may carry the widths and this figure is dropped; then the diagram count is 12.)
- Closing keyidea for the `##`: each value travels in the pipeline register with its own instruction; anything needed in a later stage, including the destination number, must be carried.
- Questions here: l18a-q-store-registers, l18a-q-write-register-bug.

## Questions of the writer's own (8)

| Id | Placed after | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l18a-q-unbalanced-stages` | `l18a-throughput-latency` (marker L18-5) | Stages IF 250 ps, ID 150 ps, EX 200 ps, MEM 250 ps, WB 150 ps. (a) Single cycle and pipeline clock. (b) Latency of one instruction in each. (c) Time for 4 and for 1000 instructions, and the speedups. (d) If the same 1000 ps of work were split into 5 equal stages, the limit speedup. | Latency gets worse while throughput improves; balanced redesign (text only uses slide 4 numbers and never rebalances). | (a) $250 + 150 + 200 + 250 + 150 = 1000$ ps; pipeline 250 ps. (b) 1000 ps and $5 \times 250 = 1250$ ps. (c) 4: $4 \times 1000 = 4000$ ps against $1250 + 3 \times 250 = 2000$ ps, speedup 2.00. 1000: $1\,000\,000$ ps against $1250 + 999 \times 250 = 251\,000$ ps, speedup $1\,000\,000 / 251\,000 = 3.98$. (d) $1000 / 5 = 200$ ps stages, limit $1000 / 200 = 5$. |
| `l18a-q-memory-operand-instruction` | `l18a-mips-for-pipelining` (marker L18-6) | Conceptual: a hypothetical `addm $t0, 8($t1)` meaning `$t0 = $t0 + Mem[$t1 + 8]`. Why does it not fit IF, ID, EX, MEM, WB? | Applies slide 6's "memory operands only in loads and stores" to a new instruction; the text states the rule, not a case. | It needs the ALU twice (address, then add) with MEM in between: IF, ID, EX (address), MEM (read), EX again (add), WB: six stages or a second ALU after MEM. Case: `$t1` = 100, word at 108 = 5, `$t0` = 3: the address 108 is known after EX, the 5 after MEM, the sum 8 only in a stage after MEM. Common wrong answer: "MEM can do the add": data memory has no adder. |
| `l18a-q-single-memory` | end of `l18a-reorder-code` (marker L18-8) | Four `lw` as on slide 8, one memory with one port. Assume the hardware delays a fetch until the memory is free (state as the question's assumption). (a) In which cycles is the memory busy with data? (b) When is `lw $4` fetched? (c) Total cycles; compare with separate memories. (d) Four `add` instead. | Counts structural stalls (the text only marks the clash). | (a) cycles 4, 5, 6 (`lw $1`, `$2`, `$3` MEM). (b) cycle 7 (4, 5, 6 busy). (c) `lw $4` IF 7, ID 8, EX 9, MEM 10, WB 11: 11 cycles against $4 + 4 = 8$. (d) no data access, so 8 cycles. |
| `l18a-q-branch-loop` | end of `l18a-reorder-code` (marker L18-11) | A loop of 5 instructions (4 plus a `beq` back to the top) runs 10 times: the branch is taken 9 times, then not taken; one `add` follows the loop. No data hazards. Cycles until that `add` leaves WB under (a) stall, (b) predict not taken, (c) delayed branch with the slot filled by one of the 4 loop instructions. | Penalties counted over many branches; prediction wrong more often than right (text shows one branch per case). | Instructions $5 \times 10 + 1 = 51$; base $51 + 4 = 55$ cycles. (a) 10 branches $\times$ 1 = 10, total 65. (b) 9 taken $\times$ 1 = 9, total 64. (c) 0, total 55 (instruction count unchanged: the moved instruction still runs once per iteration, exit included). |
| `l18a-q-find-hazards` | end of `l18a-reorder-code` (marker L18-14) | `lw $t1, 0($t0)`, `add $t2, $t1, $t3`, `sub $t4, $t2, $t5`, `sw $t4, 8($t0)`, with forwarding. (a) Every dependence. (b) Forward or stall for each. (c) Total cycles. | A stall followed by two forwards in a chain, and a store that needs forwarded data (text: one pair at a time). | (a) `$t1` lw to add; `$t2` add to sub; `$t4` sub to sw (`$t0` is only read). (b) load-use: 1 stall; ALU to ALU: forward; ALU to store data: forward. (c) $4 + 4 + 1 = 9$. Per instruction: lw IF1 to WB5; add ID 3 and 4, EX5, WB7; sub ID5, EX6, WB8; sw ID6, EX7, WB9. |
| `l18a-q-reorder-loads` | end of `l18a-reorder-code` (marker L18-15) | `lw $t1, 0($t0)`, `lw $t2, 4($t0)`, `add $t3, $t1, $t2`, `sw $t3, 12($t0)`, `lw $t4, 8($t0)`, `add $t5, $t1, $t4`, `sw $t5, 16($t0)`. (a) Stalls and cycles with forwarding. (b) Reorder to remove every stall. (c) New cycles. | Moves a load up across independent instructions (the slide swaps two stores). | (a) 2 load-use stalls (add after lw `$t2`, add after lw `$t4`): $7 + 4 + 2 = 13$. (b) move `lw $t4, 8($t0)` to third place. (c) $7 + 4 = 11$, 2 cycles saved. Check each use distance: `$t2` used 2 after its load, `$t4` used 3 after. |
| `l18a-q-store-registers` | end of `l18a-corrected-datapath` (marker L18-28) | `sw $t3, 20($t4)` at PC 0x0040 0008; `$t4` = 400, `$t3` = 77. What does it write into IF/ID, ID/EX, EX/MEM, MEM/WB, and which values does a later stage use? | Pipeline register contents for a store with numbers (text worked the load's stages and only the store's EX to WB). | IF/ID: the instruction and PC + 4 = 0x0040 000C. ID/EX: PC + 4, read data 1 = 400, read data 2 = 77, immediate 20, number 11 (`$t3`). EX/MEM: branch target $0x0040\,000C + 20 \times 4 = 0x0040\,000C + 0x50 = 0x0040\,005C$ (unused), Zero (unused), ALU result $400 + 20 = 420$ (used: address), 77 (used: data), number (unused). MEM/WB: nothing used; WB writes no register. |
| `l18a-q-write-register-bug` | end of `l18a-corrected-datapath` (marker L18-31) | Buggy datapath, Write register wired to IF/ID's `rt` field. `lw $t0, 0($s0)`, `add $t1, $t2, $t3`, `sub $t4, $t5, $t6`, `and $t7, $s1, $s2`. (a) In which cycle does `lw` write? (b) Which instruction is in IF/ID then? (c) Which register gets the loaded word, and which misses its update? (d) With the fix, where does the number come from? | Names the concrete victim register (text gives the rule only). | (a) cycle 5. (b) `and`, fetched in cycle 4. (c) `and`'s `rt` is `$s2` (register 18), so `$s2` is overwritten; `$t0` keeps its old value. (d) MEM/WB, carried 5 bits through ID/EX and EX/MEM. |

Path tables (for the writer's hand-in): branches B1 no dependence (slide 4 loads), B2 ALU to ALU forward (slide 12), B3 load-use stall (slides 13, 14, 15a), B4 load used two or more later (slide 15b), B5 structural clash (slide 8, counted only in a question), B6 branch stall (slide 9), B7 prediction right (slide 10 top), B8 prediction wrong and flush (slide 10 bottom), B9 delay slot filled (slide 11). Every question fires a new branch or a new combination as listed above.

## Diagrams (13)

`l18a-laundry` (s3), `l18a-single-vs-pipelined` (s4), `l18a-structural-memory` (s8), `l18a-control-stall` (s9), `l18a-predict-not-taken` (s10), `l18a-delayed-branch` (s11), `l18a-forwarding` (s12), `l18a-load-use` (s13, s14), `l18a-reorder-code` (s15, notes' drawing), `l18a-five-stages` (s17, s18), `l18a-pipeline-registers` (s20), `l18a-load-stages` (s22 to s26), `l18a-write-register-fix` (s26, s27). Optional 14th: `l18a-corrected-datapath` (s32). Hue meanings, said once in the text: red = conflict or wrong path, green = forwarding or fixed path, grey = bubble, blue = active unit.

## Quick Revision `l18a-rev-pipelining`

- Card 1 "Pipelining in numbers": slide 4 clocks (single cycle ==8 ns==, pipelined ==2 ns==), latency of one `lw` pipelined ==10 ns==, three loads ==24 ns== against ==14 ns==, limit speedup ==4==, potential speedup = ==number of stages==; links to `l18a-single-vs-pipelined`, `l18a-throughput-latency`.
- Card 2 "Hazards and their fixes" (table): kind, cause, fix on the slides, cost here: structural (==one memory==, separate memories, 0); control (==branch outcome==, stall / predict not taken / delayed branch, ==1 / 0 or 1 / 0== cycles); data (==result not yet written==, forwarding, 0); load-use (==loaded value used next==, one stall or reorder, ==1==).
- Card 3 "Pipeline registers": the four names and widths before and after the fix (64, 128 to ==133==, 97 to ==102==, 64 to ==69==); what is carried for the bug fix (==5 bit destination number==).
- No numbers in the cards that the chapter did not compute.

## Terms to curate (about 15)

pipelining; pipeline stage (stage); hazard (pipeline hazard); control hazard; data hazard; stall (pipeline stall); bubble; predict branch not taken (branch-not-taken prediction); flush; delayed branch; branch delay slot (delayed branch slot); forwarding (bypassing); load-use data hazard; pipeline register (if the orchestrator agrees, see requests); potential speedup.

Do not curate (an earlier part already does): throughput, latency (part1), pipelined (part5), Instruction Fetch / IF, Instruction Decode / ID (part7), PCSrc (part5), RegDst (part6). Part10 curates "pipeline registers", "structural hazard", "execution stage", "memory access stage", "write-back stage": define them in prose here (bold at first use) but do not add rows, unless the orchestrator moves part10's rows.

Hide rows: any bold step label that the auto-card picks up (for example "IF", "ID", "EX", "MEM", "WB" if bolded in the steps cards).

## Requests to pass to the orchestrator

- Part10's term rows "pipeline registers" and "structural hazard" point at `l18b-` sections, though part9 now defines both first. Suggest moving their "Defined at" to `l18a-pipeline-registers` and `l18a-hazards`.
- Slide issues not in the brief: slides 9 and 10 assume the branch is decided in ID ("added hardware, later") while the datapath built on slides 17 to 32 decides it in MEM (PCSrc after EX/MEM); slide 15 treats a store that uses a just-loaded register as a stall (consistent with Lecture 21's EX-only forwarding); slide 32 carries one 5 bit field (the load's `rt`), not `rt` and `rd`; slide 14 is a build of slide 13.
