# Outline: part16, L37 slides 1 to 24 (prefix `l37a-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9). Topics: t58, t59. Fixed ids to create exactly: `l37a-data-dependences` (slides 7 to 10), `l37a-loop-unrolling` (slides 20 to 24). Part17 and part18 link to these.

Known from this page (link, do not reteach): data hazards, forwarding, stalls (`l21a-pipelined-hazards`, `l21a-forwarding-unit`, `l21a-hazard-detection-unit`); branch delay and prediction (`l21b-branch-in-id`, `l25-two-bit-predictor`). New here: floating point instructions with longer latencies, MIPS64 names.

Brief names: the deck uses MIPS64 names (`L.D`, `S.D`, `ADD.D`, `DADDUI`, `DSUBUI`, `BNEZ`, `F0` to `F30`, `R1`); say once that `L.D` loads a 64-bit double into an FP register, `ADD.D` adds doubles, `DADDUI` adds an immediate to a 64-bit integer register. "Latency" on slides 16 to 22 means the **stall cycles needed** between a producing and a using instruction; part17 uses "latency" for execution time. Give this sense its own name in the notes: **required stall cycles** (slide's "latency"), and say so once.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Instruction Level Parallelism I: Dependences and Loop Unrolling | `l37a-instruction-level-parallelism-i` | 1 (heading), 2 (lone before the agenda paragraph) | t58 |
| `##` Instruction Level Parallelism | `l37a-ilp` | 3 | t58 |
| `###` Pipeline CPI as a Sum | `l37a-pipeline-cpi` | 3 | t58 |
| `###` Two Ways to Find Parallelism | `l37a-two-approaches` | 4 | t58 |
| `###` Basic Blocks and Loop-Level Parallelism | `l37a-basic-blocks` | 5 (heading), 6 (lone) | t58 |
| `##` Data Dependences and Hazards | `l37a-data-dependences` (fixed) | 7 | t58 |
| `###` True Dependence and RAW | `l37a-true-dependence` | 7 (heading), 8 (lone) | t58 |
| `###` Anti-dependence and WAR | `l37a-anti-dependence` | 9 | t58 |
| `###` Output Dependence and WAW | `l37a-output-dependence` | 10 | t58 |
| `##` Keeping the Program Correct | `l37a-correctness` | 11 | t58 |
| `###` Exception Behaviour | `l37a-exception-behaviour` | 12 | t58 |
| `###` Data Flow | `l37a-data-flow` | 13 | t58 |
| `###` Control Dependence | `l37a-control-dependence` | 14 (heading), 15 (lone) | t58 |
| `##` Scheduling a Floating Point Loop | `l37a-loop-scheduling` | 16 | t59 |
| `###` The Loop and Its Latencies | `l37a-loop-latencies` | 16 (heading), 17 (lone) | t59 |
| `###` The Loop with Its Stalls | `l37a-loop-stalls` | 18 | t59 |
| `###` The Scheduled Loop | `l37a-scheduled-loop` | 19 | t59 |
| `##` Loop Unrolling | `l37a-loop-unrolling` (fixed) | 20 | t59 |
| `###` Unrolling Four Times | `l37a-unroll-four` | 20 | t59 |
| `###` When n Is Not a Multiple of k | `l37a-n-mod-k` | 21 | t59 |
| `###` The Unrolled and Scheduled Loop | `l37a-unrolled-scheduled` | 22 | t59 |
| `###` Five Decisions and Three Limits | `l37a-unrolling-limits` | 23 (heading), 24 (lone) | t59 |
| `##` Quick Revision: Dependences and Loop Unrolling | `l37a-rev-dependences-unrolling` | none | |

- No skips in 1 to 24.

## Section plans

### `#` l37a-instruction-level-parallelism-i (slides 1, 2)

- Question for the reader: the pipeline overlaps instructions, but stalls still waste cycles; how much more overlap can we find, and who finds it?
- Lone `{slides:L37-2}`: agenda in words: what ILP is, a compiler technique (loop unrolling), and dynamic scheduling with Tomasulo's algorithm (part17, link `l37b-instruction-level-parallelism-i`).

### `##` l37a-ilp, `###` l37a-pipeline-cpi (slide 3)

- Question: where do the lost cycles of a pipeline go?
- Formula after a small case: CPI of a pipeline = ideal CPI + structural stalls + data hazard stalls + control stalls (each per instruction). Define each from the slide: ideal CPI (the best the implementation can do); structural (the hardware cannot support this combination); data (depends on a result still in the pipeline); control (delay between fetching and deciding a branch or jump). Restate in one clause each with a link: data stalls (`l21a-hazard-detection-unit`), control stalls (`l21b-branch-in-id`).
- Small case (notes' own): ideal 1, data 0.3, control 0.15, structural 0: $1 + 0 + 0.3 + 0.15 = 1.45$.
- Diagram `l37a-pipeline-cpi`: one stacked bar: ideal 1, then the three stall slices. Redraws slide 3's formula as a picture.

### `###` l37a-two-approaches (slide 4)

- Define **instruction level parallelism** (ILP: overlapping the execution of instructions). Two approaches (table: approach, who finds the parallelism, when, slide's examples): hardware, dynamically (Pentium 4, AMD Opteron, IBM Power); software, statically at compile time (Itanium 2).

### `###` l37a-basic-blocks (slides 5, 6)

- Define **basic block** (straight-line code: the only way in is at the top, the only way out at the bottom).
- Slide numbers with working: branch frequency 15% to 25%: $1 / 0.25 = 4$ and $1 / 0.15 = 6.7$, so about 4 to 7 instructions per branch (slide's "4 to 7"). Instructions inside a block also tend to depend on each other: little ILP inside one block.
- So: look across blocks. Simplest: **loop-level parallelism**, among iterations. Slide's loop: `for (i=1; i<=1000; i=i+1) x[i] = x[i] + y[i];`: each iteration touches only its own `x[i]` and `y[i]`, so the 1000 iterations are independent.
- Diagram `l37a-basic-blocks`: a short code sequence cut into basic blocks at branch targets and branches. Notes' drawing (brief must-exist).
- Lone `{slides:L37-6}`: two ways to unroll: dynamically via branch prediction or statically by the compiler. Define **parallel** (can run at once in a pipeline of any depth with no stall, structural hazards aside) and **dependent** (must run in order, though often partly overlapped). Determining dependence is the critical step.

### `##` l37a-data-dependences, `###` l37a-true-dependence (slides 7, 8)

- Question: when must two instructions keep their order?
- Define **true dependence** (data dependence): J reads a value I produces; also through a chain (J depends on K, K on I). Slide's two cases in code blocks: `add r1,r2,r3` then `sub r4,r1,r3`; the chain `add r2,r3,r4`, `add r1,r2,r3`, `sub r4,r1,r3`.
- Consequence (slide): data dependent instructions cannot run at the same time or completely overlap. If it causes a hazard in the pipeline: **RAW** (read after write) hazard. Link to part11's forwarding (`l21a-forwarding-unit`): the pipeline hides most RAW hazards by forwarding.
- Lone `{slides:L37-8}`: dependences belong to the program; whether a hazard happens, and how long it stalls, belongs to the pipeline. Three roles of a dependence (slide's list, each with its because): it signals a possible hazard; it fixes the order of results; it bounds the parallelism. Goal: keep program order only where it changes the outcome.

### `###` l37a-anti-dependence (slide 9)

- Define **name dependence** (two instructions use the same register or memory location, the name, with no data flowing between them through it) and **anti-dependence**: J writes a name that I reads before it (slide: `sub r4,r1,r3`, then `add r1,r2,r3`, then `mul r6,r1,r7`). In a pipeline it would be a **WAR** (write after read) hazard.
- Small case: if `add` wrote `r1` before `sub` read it, `sub` would use the new value. Instance: `r1` = 5, `r2` = 1, `r3` = 2: `sub` should compute $5 - 2 = 3$; after an early `add` ($1 + 2 = 3$ into `r1`) it computes $3 - 2 = 1$.

### `###` l37a-output-dependence (slide 10)

- Define **output dependence**: J writes a name that I also writes (slide: `sub r1,r4,r3`, then `add r1,r2,r3`, then `mul r6,r1,r7`). The final `r1` must be `add`'s, so `mul` reads the right value. In a pipeline: **WAW** (write after write) hazard.
- Erratum in place: slide 10 writes "If anti-dependence caused a hazard in the pipeline, called a Write After Write (WAW) hazard". It means output dependence (slide 9 already tied anti-dependence to WAR).
- Slide's fix: name dependences disappear if the name is changed: **register renaming**, by the compiler or by hardware (part17's Tomasulo does it in hardware: link `l37b-instruction-level-parallelism-i`). Instance: rename `add`'s `r1` to `r9` and `mul`'s source to `r9`.
- Summary table (one home): dependence, who reads or writes the shared name, hazard name, removable by renaming? true (I writes, J reads), RAW, no; anti (I reads, J writes), WAR, yes; output (both write), WAW, yes.
- Diagram `l37a-dependence-graph`: the three slide fragments as one dependence graph with edges labelled true, anti, output (and RAW, WAR, WAW). Brief must-exist.
- Takeaway for `##`: only true dependences carry data; the other two are reuse of a name and can be renamed away.

### `##` l37a-correctness (slide 11), `###` l37a-exception-behaviour (slide 12)

- Slide 11: any reordering must keep two things: exception behaviour and data flow.
- Slide 12: exception behaviour: reordering must not change how exceptions are raised; no new exceptions. Example in a code block: `DADDU R2,R3,R4`, `BEQZ R2,L1`, `LW R1,0(R2)`, `L1:`.
- Answer the slide's question with numbers: if R3 = 5 and R4 = −5, R2 = 0, the branch is taken and `LW` never runs. Moved above `BEQZ`, `LW` reads address $0 + 0 = 0$, which may raise a memory protection exception the original program never raised. With R3 = 8, R4 = 4, R2 = 12, the `LW` runs either way: the problem shows only on the path that skips it.

### `###` l37a-data-flow (slide 13)

- Define **data flow** (which producer actually supplies each consumer's value); branches make it dynamic.
- Slide's example: `DADDU R1,R2,R3`, `BEQZ R4,L`, `DSUBU R1,R5,R6`, `L: OR R7,R1,R8`. Answer: `OR` gets R1 from `DADDU` when the branch is taken and from `DSUBU` when not. So `DSUBU` cannot move above the branch: on the taken path `OR` would then see `DSUBU`'s R1.

### `###` l37a-control-dependence (slides 14, 15)

- Define **control dependence** (an instruction runs or not depending on a branch).
- Slide 14's example: `DADDU R1,R2,R3`, `BEQZ R12,skip`, `DSUBU R4,R5,R6`, `DADDU R5,R4,R9`, `skip: OR R7,R8,R9`. Answer "can we move `DSUBU` before `BEQZ`?": yes if R4 is not read after `skip` before being written (R4 is "dead" there; define dead in one clause) and `DSUBU` cannot raise an exception: then executing it on the taken path changes nothing visible. The `OR` at `skip` reads R8, R9 only.
- Lone `{slides:L37-15}`: control dependence need not be preserved; the processor may run instructions early, even unneeded ones, if the observable outcome (final visible state, outputs, exceptions) is unchanged.
- Diagram `l37a-control-dependence`: the slide 14 code with the two paths drawn, the `DSUBU` move arrow, and R4's uses marked. Brief must-exist.
- Pitfall: "a branch always fixes the order of the instructions after it" (slide 15 says it need not) and "moving is safe whenever the moved instruction's result is overwritten on one path" (it must also raise no new exception, slide 12).

### `##` l37a-loop-scheduling, `###` l37a-loop-latencies (slides 16, 17)

- Question: how many cycles does a simple floating point loop waste, and can the compiler remove them?
- Given: the C loop `for (i=1000; i>0; i=i-1) x[i] = x[i] + s;` and the latency table of slide 16 as a Markdown table (producer, user, required stall cycles): FP ALU op to FP ALU op 3; FP ALU op to store double 2; load double to FP ALU op 1; load double to store double 0; integer op to integer op 0. Slide: ignore the delayed branch.
- Explain the table once with a small case: "FP ALU op to store double 2" means an `S.D` that stores an `ADD.D` result must come at least 3 cycles after it, so 2 empty cycles sit between them.
- Lone `{slides:L37-17}`: the MIPS64 code in a code block (slide's form): `Loop: L.D F0,0(R1)`, `ADD.D F4,F0,F2`, `S.D 0(R1),F4`, `DADDUI R1,R1,-8`, `BNEZ R1,Loop`. Line table (line, what it does, why): R1 points at `x[i]` (8 bytes per double), F2 holds `s`, `DADDUI` steps back one double, `BNEZ` loops until R1 = 0 (slide: 8 is the lowest address). Note: slide 17 writes `S.D 0(R1),F4` and slide 18 `S.D F4, 0(R1)`: the same store.

### `###` l37a-loop-stalls (slide 18)

- Worked (Recipe N, steps with cycle numbers):
  1. Cycle 1 `L.D F0`.
  2. Cycle 2 stall: load to FP op needs 1.
  3. Cycle 3 `ADD.D F4,F0,F2`.
  4. Cycles 4, 5 stall: FP op to store needs 2.
  5. Cycle 6 `S.D F4,0(R1)`.
  6. Cycle 7 `DADDUI R1,R1,-8`.
  7. Cycle 8 stall: integer op to branch needs 1 (slide: "assumes can forward to branch"; this pair is not in slide 16's table: state it as slide 18's assumption).
  8. Cycle 9 `BNEZ`.
  - Collected: 9 cycles per element: 5 instructions, 4 stalls.
  - Check: count stalls from the table alone: $1 + 2 + 1 = 4$; $5 + 4 = 9$.
- Widget: `:::widget loop-stalls preset=l37-18`. Try-line idea: set `fpstore` to 0 and watch the two stalls after `ADD.D` disappear.

### `###` l37a-scheduled-loop (slide 19)

- Idea: move `DADDUI` up into the load's stall slot; then the store's offset must change because R1 has already moved.
- Worked: cycle 1 `L.D F0,0(R1)`; 2 `DADDUI R1,R1,-8`; 3 `ADD.D F4,F0,F2` (load used 2 cycles later: 1 required stall covered by `DADDUI`); 4, 5 stall (FP to store 2); 6 `S.D F4,8(R1)`: offset $0 + 8 = 8$, because R1 is already 8 less; 7 `BNEZ` (`DADDUI` at 2, so the integer-to-branch stall is covered).
  - Collected: 7 cycles.
  - Check: the store still writes the original address: new R1 + 8 = (old R1 − 8) + 8 = old R1.
- Slide's remark: 7 cycles, but only 3 do the element's work (`L.D`, `ADD.D`, `S.D`); 4 are loop overhead (`DADDUI`, `BNEZ`, 2 stalls).
- Diagram `l37a-loop-schedules`: the 9-cycle and the 7-cycle schedules side by side, stalls grey. Place after this result.
- Widget: inline `#try:loop-stalls?preset=l37-19` in the subsection's try-line, or a second placement.

### `##` l37a-loop-unrolling, `###` l37a-unroll-four (slide 20)

- Question: the overhead (`DADDUI`, `BNEZ`) and the stalls are per iteration; can we pay them once for several elements?
- Define **loop unrolling**: copy the body k times, adjust offsets, keep one decrement and one branch.
- Worked (slide 20; 4 copies, registers renamed F0/F4, F6/F8, F10/F12, F14/F16; offsets 0, −8, −16, −24; one `DADDUI R1,R1,#-32`): cycles as the slide numbers them: 1 `L.D F0`, 3 `ADD.D F4`, 6 `S.D F4`, 7 `L.D F6`, 9 `ADD.D F8`, 12 `S.D F8`, 13 `L.D F10`, 15 `ADD.D F12`, 18 `S.D F12`, 19 `L.D F14`, 21 `ADD.D F16`, 24 `S.D F16`, 25 `DADDUI`, 27 `BNEZ`.
  - Collected: 27 cycles for 4 elements: $27 / 4 = 6.75$ per element.
  - Check: 14 instructions; stalls $4 \times (1 + 2) + 1 = 12 + 1 = 13$; $14 + 13 = 27$.
- Name notes in place: the slide's comments say "drop DSUBUI & BNEZ" while its code decrements with `DADDUI R1,R1,#-32`; slide 22 uses `DSUBUI R1,R1,#32`: the same step written two ways (brief). Slide's "(Assumes R1 is multiple of 4)" means the number of elements is a multiple of 4 (R1 itself then steps by 32).
- Why rename registers: with one F0/F4 pair, the copies would have WAR and WAW dependences on F0 and F4 (link `l37a-anti-dependence`, `l37a-output-dependence`).
- Widget: `:::widget loop-stalls preset=l37-20`.

### `###` l37a-n-mod-k (slide 21)

- Idea: the trip count n is often unknown; build two loops: the first runs (n mod k) times with the original body, the second runs the unrolled body n / k times (integer division). For large n almost all time is in the unrolled loop.
- Small case: n = 10, k = 4: $10 \bmod 4 = 2$ original iterations, then $10 \div 4 = 2$ unrolled iterations of 4: $2 + 2 \times 4 = 10$ elements.
- Diagram `l37a-unroll-loop-pair`: the two loops in sequence with their trip counts (n mod k, then n / k). Brief must-exist.

### `###` l37a-unrolled-scheduled (slide 22)

- Worked (slide 22): all four loads first, then the four adds, then the stores, with `DSUBUI R1,R1,#32` at cycle 12 and the last store's offset adjusted: `S.D F16,8(R1)` because $-24 + 32 = 8$ (slide: "8 − 32 = −24").
  - Check each required stall: `L.D F0` (1) to `ADD.D F4` (5): gap 4, needs 2; `ADD.D F4` (5) to `S.D F4` (9): needs at least $5 + 3 = 8$; `ADD.D F16` (8) to `S.D F16` (13): needs at least 11; `DSUBUI` (12) to `BNEZ` (14): needs at least 14. All met, so no stall.
  - Collected: 14 cycles for 4 elements: $14 / 4 = 3.5$ per element.
- Diagram `l37a-unrolled-schedules`: slide 20's 27-cycle schedule against slide 22's 14-cycle one.
- Widget: `:::widget loop-stalls preset=l37-22`.
- Results chart: diagram `l37a-cycles-per-element`: bars 9, 7, 6.75, 3.5 for the four versions (brief must-exist). Place here, after all four results.

### `###` l37a-unrolling-limits (slides 23, 24)

- Slide 23's five decisions as a steps card (each with its because): (1) check iterations are independent apart from loop maintenance; (2) use different registers; (3) remove extra tests and branches, adjust termination and offsets; (4) check that loads and stores from different iterations do not touch the same address, so they may be interchanged; (5) schedule, keeping the dependences.
- Lone `{slides:L37-24}`: three limits (each with an instance): overhead saved shrinks with each extra copy (4 copies: 2 overhead instructions per 4 elements, 0.5 each; 8 copies: 0.25 each); code grows (more instruction cache misses for large loops: link `l30a-memory-hierarchy`); **register pressure** (not enough registers for all live values). Slide's last line: branch prediction is the other way to cut branch cost (link `l25-two-bit-predictor`).
- Takeaway for `##`: unrolling plus scheduling took the loop from 9 to 3.5 cycles per element; the limits are overhead, code size and registers.

## Questions of the writer's own (10)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l37a-q-classify` | `l37a-output-dependence` (L37-10) | `L.D F0,0(R1)`; `MUL.D F2,F0,F4`; `ADD.D F0,F6,F8`; `S.D F2,0(R1)`; `SUB.D F2,F10,F12`. Classify every dependence, name the hazard each could cause, and rename to remove the name dependences. | All three kinds in one fragment, plus a name dependence through memory. | 1 to 2 true F0 (RAW); 2 to 3 anti F0 (WAR); 1 to 3 output F0 (WAW); 2 to 4 true F2 (RAW); 4 to 5 anti F2 (WAR); 2 to 5 output F2 (WAW); 1 to 4 anti through memory `0(R1)` (load then store). Rename instruction 3's F0 to F14 and 5's F2 to F16 (if later code uses the new names); the memory pair cannot be renamed. |
| `l37a-q-count-stalls` | `l37a-loop-stalls` (L37-18) | DAXPY loop: `L.D F0,0(R1)`, `MUL.D F0,F0,F2`, `L.D F4,0(R2)`, `ADD.D F0,F0,F4`, `S.D F0,0(R2)`, `DADDUI R1,R1,#-8`, `DADDUI R2,R2,#-8`, `BNEZ R1,Loop`. Slide 16 latencies (`MUL.D` counts as an FP ALU op), integer to branch 1. Cycles per iteration. | An FP-to-FP stall and two loads (the text's loop has neither). | 1 L.D; 2 stall; 3 MUL.D; 4 L.D F4; 5, 6 stall; 7 ADD.D (needs at least $3 + 4 = 7$); 8, 9 stall; 10 S.D; 11 DADDUI R1; 12 DADDUI R2; 13 BNEZ (needs at least $11 + 2 = 13$). 13 cycles: 8 instructions, 5 stalls. |
| `l37a-q-schedule-daxpy` | `l37a-scheduled-loop` (L37-19) | Schedule the DAXPY loop without unrolling; adjust offsets. Cycles? | Scheduling that cannot remove every stall. | 1 L.D F0,0(R1); 2 L.D F4,0(R2); 3 MUL.D; 4 DADDUI R1; 5 DADDUI R2; 6 stall; 7 ADD.D; 8, 9 stall; 10 S.D F0,8(R2); 11 BNEZ. 11 cycles (3 stalls remain: the 3-cycle FP-to-FP and 2-cycle FP-to-store chain is longer than the work available). |
| `l37a-q-unroll-two` | `l37a-unrolled-scheduled` (L37-22) | Unroll the slide's loop twice; give the straightforward and the scheduled versions and cycles per element. | k = 2 with two adjusted store offsets. | Straightforward: 1, 3, 6, 7, 9, 12, 13 DADDUI, 15 BNEZ: 15 cycles, 7.5 per element. Scheduled: 1 L.D F0,0(R1); 2 L.D F6,-8(R1); 3 ADD.D F4; 4 ADD.D F8; 5 DADDUI R1,R1,#-16; 6 S.D F4,16(R1); 7 S.D F8,8(R1); 8 BNEZ: 8 cycles, 4 per element. |
| `l37a-q-loop-pair` | `l37a-n-mod-k` (L37-21) | n = 1003, k = 4. Trip counts of the two loops; total cycles using 7 cycles per original iteration and 14 per unrolled iteration; compare with 1003 scheduled iterations. | Applies n mod k with timing. | $1003 \bmod 4 = 3$; $1003 \div 4 = 250$. $3 \times 7 + 250 \times 14 = 21 + 3500 = 3521$ cycles, $3521 / 1003 = 3.51$ per element; against $1003 \times 7 = 7021$. |
| `l37a-q-latency-change` | `l37a-unrolled-scheduled` (L37-22) | Load to FP op 2 and FP op to store 3 (others as slide 16). Cycles of the original loop and of the 4-times unrolled scheduled loop. | Longer latencies hidden by unrolling. | Original: 1 L.D, 2, 3 stall, 4 ADD.D, 5 to 7 stall, 8 S.D, 9 DADDUI, 10 stall, 11 BNEZ: 11. Unrolled scheduled (slide 22's order): ADD.D F4 at 5 needs $1 + 3 = 4$; S.D F4 at 9 needs $5 + 4 = 9$; S.D F16 at 13 needs $8 + 4 = 12$: still 14 cycles, 3.5 per element. |
| `l37a-q-unroll-eight` | `l37a-unrolling-limits` (L37-24) | Unroll 8 times and schedule (8 loads, 8 adds, stores, one DSUBUI, BNEZ). Cycles per element; FP registers needed if the deck uses only even registers F0 to F30. | Diminishing returns and register pressure in numbers. | 26 instructions, no stall (loads 1 to 8, adds 9 to 16, 7 stores 17 to 23, DSUBUI 24, last store 25, BNEZ 26): 26 cycles, $26 / 8 = 3.25$ per element. Registers: $8 \times 2 + 1 = 17$ (F2 holds s) against 16 even registers: one short. |
| `l37a-q-hoist-load` | `l37a-exception-behaviour` (L37-12) | Conceptual: the compiler moves the next iteration's `L.D F0,0(R1)` above `BNEZ` in the scheduled loop. When can that raise a new exception? | Exception behaviour in the loop itself (text's case is slide 12's `LW`). | On the last iteration R1 becomes 0 and the branch falls through; the hoisted load then reads address 0, below the lowest element (8): a possible memory protection exception the original never raised. On every other iteration the address is a real element. |
| `l37a-q-move-violates` | `l37a-control-dependence` (L37-15) | Slide 14's code with `skip: OR R7,R4,R9` (OR now reads R4). R5 = 10, R6 = 4, R4 = 1 before, R9 = 2, R12 = 0. Value of R7 with and without moving `DSUBU` above `BEQZ`. | A move that breaks data flow, with numbers. | R12 = 0, branch taken. Original: R4 stays 1, R7 = 1 OR 2 = 3. Moved: R4 = $10 - 4 = 6$, R7 = 6 OR 2 = $110_2$ OR $010_2 = 110_2 = 6$. Different, so the move is illegal here. |
| `l37a-q-cpi-of-loops` | `l37a-unrolled-scheduled` (L37-22) | Express each loop version's CPI as ideal CPI 1 plus data stall cycles per instruction (slide 3). | Ties slide 3's sum to the loop results. | 9 cycles / 5 instr = 1.8 = 1 + 0.8; 7 / 5 = 1.4 = 1 + 0.4; 27 / 14 = 1.93 = 1 + 0.93; 14 / 14 = 1.0 = 1 + 0. |

## Diagrams (8)

`l37a-pipeline-cpi` (s3), `l37a-basic-blocks` (s5, notes'), `l37a-dependence-graph` (s7 to s10), `l37a-control-dependence` (s14), `l37a-loop-schedules` (s18, s19), `l37a-unrolled-schedules` (s20, s22), `l37a-unroll-loop-pair` (s21), `l37a-cycles-per-element` (s18 to s22 results). Hues, said once: grey = stall, blue = loop overhead, green = element work.

## Quick Revision `l37a-rev-dependences-unrolling`

- Card 1 "Dependences" (table): true ==RAW==, anti ==WAR==, output ==WAW==; renaming removes ==anti and output==; keep ==exception behaviour== and ==data flow==.
- Card 2 "The add-a-scalar loop": ==9==, ==7==, ==6.75==, ==3.5== cycles per element; required stalls load to FP ==1==, FP to store ==2==, FP to FP ==3==.
- Card 3 "Unrolling": two loops: ==n mod k== then ==n / k==; limits: ==overhead gain shrinks==, ==code size==, ==register pressure==.

## Terms to curate (about 18)

instruction level parallelism (ILP); basic block; loop-level parallelism; true dependence (data dependence); RAW hazard; name dependence; anti-dependence; WAR hazard; output dependence; WAW hazard; register renaming; exception behaviour; data flow; control dependence; required stall cycles (latency, slides 16 to 22); loop unrolling; register pressure.
Do not curate (part11 does): data hazard, forwarding, stall, bubble.

## Links within page B

`l21a-pipelined-hazards`, `l21a-forwarding-unit`, `l21a-hazard-detection-unit`, `l21b-branch-in-id`, `l25-two-bit-predictor`, `l30a-memory-hierarchy`, `l37b-instruction-level-parallelism-i`.

## Slide issues to report (not in the brief)

- L37-10: "If anti-dependence caused a hazard ... WAW": should be output dependence.
- L37-18: the integer-to-branch stall of 1 is not in slide 16's table (which lists integer to integer 0); it is slide 18's own assumption (the widget's `intbr` default 1).
- L37-17 writes `S.D 0(R1),F4`, L37-18 `S.D F4, 0(R1)`: operand order differs.
- L37-20: "(Assumes R1 is multiple of 4)" means the element count is a multiple of 4.
