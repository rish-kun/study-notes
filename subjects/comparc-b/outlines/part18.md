# Outline: part18, L37 slides 60 to 88 (prefix `l37c-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9). Topic: t62. Fixed ids to create exactly: `l37c-register-renaming` (slide 82, "why Tomasulo overlaps loop iterations"), `l37c-precise-interrupts` (slides 84 to 86). Part19 links to both.

Part17 (same wave, you cannot read it) teaches: dynamic scheduling, the Tomasulo organisation and station fields (`l37b-tomasulo-organization`), the three stages and the CDB (`l37b-three-stages`), and the six-instruction example. Link those two fixed ids; restate in a clause only what a step needs (for example: "Qj names the station that will produce the first operand").

No widget in this part (brief section 9: no preset for the loop example).

Brief warning (section 7): the second load issues in cycle 6 but completes in cycle 10 (slide 71) instead of cycle 7, as a 1-cycle hit would give, and the slides give no reason. Walk the slides as drawn, say what the stated latencies would give, and note the difference where it shows. Do not suggest a cause.

Read every table slide (61 to 81) from the image.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Instruction Level Parallelism I: The Tomasulo Loop and Precise Interrupts | `l37c-instruction-level-parallelism-i` | 60 | t62 |
| `##` The Loop Example | `l37c-loop-example` | 60 | t62 |
| `###` The Loop and Its Assumptions | `l37c-loop-setup` | 60 (heading), 61 (lone) | t62 |
| `###` Cycles 1 to 8: Two Iterations Issue | `l37c-loop-issue` | 62 (heading), range `L37-63..69` alone before the trace table | t62 |
| `###` Cycles 9 to 11: The Loads Return | `l37c-loads-return` | 70 (heading), 71, 72 (lone each) | t62 |
| `###` Cycles 12 to 16: Stalls at Issue and the Multiplies | `l37c-loop-multiplies` | 73 (heading), range `L37-74..77` alone before its table | t62 |
| `###` Cycles 17 to 20: The Stores and the Next Iteration | `l37c-loop-stores` | 78 (heading), range `L37-79..81` alone before its table | t62 |
| `##` Why Tomasulo Overlaps Loop Iterations | `l37c-register-renaming` (fixed) | 82 (heading), 83 (lone) | t62 |
| `##` Precise Interrupts | `l37c-precise-interrupts` (fixed) | 84 | t62 |
| `###` The Trouble with Out-of-Order Completion | `l37c-ooo-completion` | 84 | t62 |
| `###` The Four Conditions | `l37c-four-conditions` | 85 | t62 |
| `###` Precise Interrupts and Speculation | `l37c-speculation-link` | 86 | t62 |
| `##` Tomasulo in Summary | `l37c-summary` | 87 | t62 |
| `##` Quick Revision: The Tomasulo Loop and Precise Interrupts | `l37c-rev-tomasulo-loop` | none | |

- Skips: L37-88 (notes.json already).

## Section plans

### `#` l37c-instruction-level-parallelism-i (slide 60)

- Question for the reader: part16 unrolled a loop by hand, renaming registers in the code; can Tomasulo's hardware overlap iterations of the plain loop on its own?
- Opening: one sentence each: the six-instruction example of part17 (link `l37b-instruction-level-parallelism-i`) had no loop; here the same machine runs a loop, and then we ask what happens when an instruction raises an exception.

### `##` l37c-loop-example, `###` l37c-loop-setup (slides 60, 61)

- Given (slide 60, code block in the slide's spelling): `Loop: LD F0 0 R1`, `MULTD F4 F0 F2`, `SD F4 0 R1`, `SUBI R1 R1 #8`, `BNEZ R1 Loop`. Say what it does: multiply each array element by the scalar in F2, from the address in R1 downwards in steps of 8 bytes. Brief: these old spellings (`LD`, `MULTD`, `SD`, `SUBI`) name the same operations as part16's `L.D`, `MUL.D`, `S.D`, `DSUBUI`.
- Assumptions (slide 60, a table): multiply 4 clocks; 1st load 8 clocks (L1 cache miss); 2nd load 1 clock (hit); stores 3 clocks; show 2 iterations. Define in one clause each: cache miss and hit (link `l30a-memory-hierarchy`).
- Lone `{slides:L37-61}`: the table layout at cycle 0 (name each part as the slide labels it): the instruction status now has an ITER column (iteration count) and two iterations of LD, MULTD, SD; three store buffers were added (Store1 to Store3, with Busy, Addr and Fu, the station whose result each will store); a "Code" panel shows the loop; the register result status row now starts with R1's value (80), used for addresses and the loop count. The integer instructions `SUBI` and `BNEZ` do not appear in the instruction status table; the slides only note when they are dispatched.
- Timing rules: the same as part17 (link `l37b-three-stages`; restate the two used most: an instruction starts executing when its last operand arrives and completes after its latency; a station frees in its write cycle and takes a new instruction from the next cycle). Stores: the store completes 3 cycles after its data arrives and finishes ("writes") in the next cycle.
- Diagram `l37c-loop-listing`: the loop body twice, side by side (iteration 1 and iteration 2), each instruction labelled with the station or buffer it gets (Load1, Mult1, Store1; Load2, Mult2, Store2) and the address it uses (80, 72). Brief must-exist. It shows renaming without results, so it may sit here.

### `###` l37c-loop-issue (slides 62 to 69)

- Method: one instruction issues per cycle in program order, including `SUBI` and `BNEZ`.
- Trace table (columns: cycle and slide, issues, to which unit with Vj/Vk/Qj/Qk or address, register result status after, R1, why). Narrate cycles 1 and 2:
  - Cycle 1 (slide 62): iteration 1 LD issues to Load1, address 80 ($0 + 80$); F0 → Load1. The load starts its 8-cycle miss.
  - Cycle 2 (slide 63): MULTD issues to Mult1: Vk = R(F2), Qj = Load1; F4 → Mult1.
  - Cycle 3 (slide 64): SD issues to Store1: address 80, Fu = Mult1 (waits for Mult1).
  - Cycle 4 (slide 65): `SUBI` dispatched (slide note): R1 becomes $80 - 8 = 72$.
  - Cycle 5 (slide 66): `BNEZ` dispatched (slide note): R1 = 72 ≠ 0, so the loop continues (the slides fetch iteration 2 at once: the branch is treated as taken; say that the slides assume this).
  - Cycle 6 (slide 67): iteration 2 LD issues to Load2, address 72; F0 → Load2.
  - Cycle 7 (slide 68): MULTD issues to Mult2: Vk = R(F2), Qj = Load2; F4 → Mult2.
  - Cycle 8 (slide 69): SD issues to Store2: address 72, Fu = Mult2.
  - Collected at cycle 8: both iterations are in flight; F0 and F4 each have two "versions": the register result status shows only the newest (Load2, Mult2), while Mult1 and Store1 still name the older producers (Load1, Mult1).
  - Check: every station or buffer named in a Qj or Fu entry is busy with an older instruction; nothing waits on a register name.
- Diagram `l37c-loop-snapshot-cycle8`: the tables at cycle 8 with arrows from each waiting entry to the unit it names. Place after the collected line.

### `###` l37c-loads-return (slides 70 to 72)

- Continue the table:
  - Cycle 9 (slide 70): iteration 1 LD completes ($1 + 8 = 9$). `SUBI` dispatched again: R1 becomes $72 - 8 = 64$.
  - Cycle 10 (lone `{slides:L37-71}`): iteration 1 LD writes M[80]; Mult1 gets Vj = M[80] and starts (Time 4). `BNEZ` dispatched. Iteration 2 LD shows Exec Comp 10.
  - Note right here (brief section 7): the slides state that the 2nd load hits and takes 1 clock. Issued in cycle 6, it would complete in cycle $6 + 1 = 7$ and write in cycle 8. Slide 71 shows it completing in cycle 10 (and writing in 11). The slides give no reason; these notes follow the slides' numbers from here on.
  - Cycle 11 (lone `{slides:L37-72}`): iteration 2 LD writes M[72]; Mult2 gets Vj = M[72] (Time 4). Iteration 3's LD issues to Load3, address 64 (Load1, Load2 are free again but the lowest free one is taken in order of naming: the slides use Load3; say what the slide shows). Mult1 Time 3.
- Diagram `l37c-loop-snapshot-cycle10`: the tables at cycle 10, the Exec Comp entry 10 of iteration 2's LD marked, with the note "stated latency gives 7" as a separate label.

### `###` l37c-loop-multiplies (slides 73 to 77)

- Continue:
  - Cycle 12 (slide 73): the slide asks "Why not issue third multiply?": both multiply stations are busy (Mult1 until it writes in 15, Mult2 until 16). Iteration 3's MULTD waits at issue: a structural stall (link `l37b-tomasulo-organization`).
  - Cycle 13 (slide 74): "Why not issue third store?": issue is in order, and the third store is behind the stalled multiply.
  - Cycle 14 (slide 75): iteration 1 MULTD completes ($10 + 4 = 14$). "Mult1 completing. Who is waiting?": Store1 (Fu = Mult1).
  - Cycle 15 (slide 76): Mult1 writes; Store1 gets the value `[80]*F2`. Iteration 2 MULTD completes ($11 + 4 = 15$). "Mult2 completing. Who is waiting?": Store2.
  - Cycle 16 (slide 77): Mult2 writes; Store2 gets `[72]*F2`. Iteration 3's MULTD issues to Mult1 (freed in 15); F4 → Mult1.
- Name note: the slides write loaded values as `M[80]` here and `M(A1)` in part17's example: both mean "the word read from memory".

### `###` l37c-loop-stores (slides 78 to 81)

- Continue:
  - Cycle 17 (slide 78): iteration 3's SD issues to Store3, address 64, Fu = Mult1.
  - Cycle 18 (slide 79): iteration 1 SD completes ($15 + 3 = 18$).
  - Cycle 19 (lone, slide 80): iteration 1 SD finishes (writes memory); Store1 frees. Iteration 2 SD completes ($16 + 3 = 19$). R1 = 56 (`SUBI` of iteration 3, dispatched in cycle 18).
  - Cycle 20 (lone, slide 81): iteration 2 SD finishes. Iteration 4's LD issues to Load1, address 56. Slide: once again, in-order issue, out-of-order execution and out-of-order completion.
- Collected (final instruction status for the two iterations, one Markdown table): iteration 1: LD 1, 9, 10; MULTD 2, 14, 15; SD 3, 18, 19. Iteration 2: LD 6, 10, 11; MULTD 7, 15, 16; SD 8, 19, 20. Integer instructions: SUBI 4, BNEZ 5, SUBI 9, BNEZ 10, SUBI 18, BNEZ 19. Iteration 3: LD 11, MULTD 16, SD 17. Iteration 4: LD 20.
- Check: each completion = arrival of the last operand + latency: MULTD 1 $10 + 4 = 14$; MULTD 2 $11 + 4 = 15$; SD 1 $15 + 3 = 18$; SD 2 $16 + 3 = 19$. And the stated-latency version, as a labelled comparison (no cause given): iteration 2 LD 6, 7, 8; MULTD 7, 12, 13; SD 8, 16, 17: iteration 2 would finish 3 cycles earlier.
- Diagram `l37c-loop-timeline`: one bar per instruction across cycles 1 to 20 (issue, waiting, executing, write), the two iterations overlapping, and the stalled issue of iteration 3's MULTD from cycle 12 to 16. Place after the collected table.
- Pitfall: "iteration 2 must wait for iteration 1 because both write F0 and F4" (no: renaming, next section); "the third MULTD waits for a register" (no: for a free station).

### `##` l37c-register-renaming (slides 82, 83)

- Question (slide 82): why can Tomasulo overlap iterations of a loop?
- Answers with the loop's own evidence:
  - Register renaming: each iteration writes a different physical destination (iteration 1's F0 is Load1, iteration 2's F0 is Load2; F4 is Mult1 then Mult2): dynamic loop unrolling (compare part16's hand renaming F0/F4, F6/F8, ...: link `l37a-loop-unrolling`).
  - Reservation stations buffer old register values: Mult1 holds M[80] while F0 is already renamed to Load2, so the WAR stall never happens.
  - Another view: Tomasulo builds the data flow graph on the fly.
- Diagram `l37c-renaming-iterations`: two columns (iteration 1, iteration 2), the architectural names F0, F4 on the left, arrows to Load1, Mult1 and Load2, Mult2. Brief must-exist.
- Lone `{slides:L37-83}`: two major advantages (slide 83), each with its because: (1) distributed hazard detection: stations and the CDB; when several instructions wait for one result and each has its other operand, one CDB broadcast releases all of them at once; with a central register file they would have to read when register buses were free. (2) no stalls for WAW and WAR: renaming with the stations and copying operands into the stations as soon as they are available.
- Takeaway: renaming turns a loop's repeated register names into separate tags, so iterations overlap without code changes.

### `##` l37c-precise-interrupts, `###` l37c-ooo-completion (slide 84)

- Question: when an instruction raises an exception, what state must the machine be in?
- Slide 84: Tomasulo has in-order issue, out-of-order execution and out-of-order completion. The out-of-order completion must be "fixed" to find a precise point in the instruction stream.
- Small case from part17's example (say the numbers; link `l37b-instruction-level-parallelism-i`): ADDD (6th) wrote F6 in cycle 11, long before DIVD (5th) completed in cycle 56. If DIVD raised an exception in cycle 56, a later instruction would already have changed a register. Keep the full analysis for question `l37c-q-precise-check`; here state only this fact.

### `###` l37c-four-conditions (slide 85)

- Define **precise interrupt** (precise exception) by the slide's four guarantees, as a numbered list with one plain gloss each: (1) every instruction before the faulting one (in program order) has completed and updated the architectural state; (2) the faulting instruction has not changed the state, and we know which it is; (3) no later instruction has executed or changed the state; (4) execution can restart from the faulting instruction after the handler. Define **architectural state** (the registers and memory the program can see) before the list.
- Slide's last line: this gives the illusion of sequential execution, though the CPU runs instructions out of order inside.

### `###` l37c-speculation-link (slide 86)

- Define **speculation** (acting on a guess, such as a branch prediction, before knowing it is right: link `l25-two-bit-predictor`). If the guess is wrong, the machine must back up and restart at the point of the wrong guess. Slide: this is exactly the same problem as precise exceptions.
- The common technique: **in-order completion**, or **commit**: results are made visible in program order only. Part19 builds it with the reorder buffer (link `l42-reorder-buffer`).
- Diagram `l37c-inorder-commit`: three stages drawn as lanes: issue (in order), execute and complete (out of order, arrows crossing), commit (in order). Brief must-exist. No cycle numbers (question `l37c-q-commit-order` adds them).

### `##` l37c-summary (slide 87)

- Slide 87 as a short list with because: reservation stations give implicit renaming to a larger register set and buffer source operands, so registers are not a bottleneck, WAR and WAW hazards are avoided, and the hardware unrolls loops; not limited to basic blocks (link `l37a-instruction-level-parallelism-i`); helps with cache misses (no stall on an L1 data cache miss); lasting contributions: dynamic scheduling and register renaming; descendants: Pentium III, PowerPC 604, MIPS R10000, HP-PA 8000, Alpha 21264.
- Diagram `l37c-tomasulo-summary`: a one-glance summary: stations around the units, the CDB, the tags replacing register names, with the three things it buys labelled (renaming, operand buffering, broadcast). Brief must-exist.

## Questions of the writer's own (6)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l37c-q-stated-latency-cycle12` | `l37c-loop-stores` (L37-70) | Rerun the loop with the stated 1-cycle hit for iteration 2's LD (and for iteration 3's LD). Give the instruction status and the station, buffer and register tables at cycle 12. | The timeline the stated latencies give (the slides never show it). | Iteration 1 as the slides: LD 1, 9, 10; MULTD 2, executing, Time $14 - 12 = 2$; SD 3, waiting for Mult1. Iteration 2: LD 6, 7, 8; MULTD 7, completes 12 (Time 0), writes 13; SD 8 waiting for Mult2. Iteration 3: LD issued 11 to Load3 (address 64), completes 12. Stations: Mult1 MULTD Vj M[80] Vk R(F2); Mult2 MULTD Vj M[72] Vk R(F2). Store1 80 Fu Mult1; Store2 72 Fu Mult2. Register status F0 Load3, F4 Mult2; R1 64. Iteration 3's MULTD still cannot issue (both multiply stations busy). |
| `l37c-q-third-mult-station` | `l37c-loop-stores` (L37-73) | Same slide timings, but a third multiply station Mult3; iteration 3's LD hits (1 cycle). When do iteration 3's MULTD and SD issue, complete and finish, and when does iteration 4's LD issue? | Removes the structural stall of cycles 12 to 15. | MULTD 3 issues 12 to Mult3 (Qj Load3); LD 3 completes 12, writes 13; MULTD 3 completes $13 + 4 = 17$, writes 18. SD 3 issues 13 (Store3), completes $18 + 3 = 21$, finishes 22. SUBI 14, BNEZ 15, iteration 4 LD issues 16 (against 20 on the slides). No two CDB writes collide (10, 11, 13, 15, 16, 18). |
| `l37c-q-without-renaming` | `l37c-register-renaming` (L37-82) | Conceptual: on a machine that keeps the architectural names F0 and F4 (no renaming), which dependences between iteration 1 and iteration 2 would stop iteration 2's LD and MULTD from starting early? How did part16 avoid them in software? | The name dependences renaming removes, listed for this loop. | Iteration 2 LD writes F0: WAW with iteration 1 LD, WAR with iteration 1 MULTD (reads F0). Iteration 2 MULTD writes F4: WAW with iteration 1 MULTD, WAR with iteration 1 SD (reads F4). Part16 used new registers per copy (F6/F8, F10/F12, F14/F16). |
| `l37c-q-precise-check` | `l37c-four-conditions` (L37-85) | Part17's example: DIVD (5th) raises an exception when it completes in cycle 56. Check each of the four conditions. | Applies the conditions to a timeline (the text lists them). | (1) Instructions 1 to 4 wrote in cycles 4, 5, 16, 8: met. (2) DIVD has not written F10: met. (3) ADDD (6th, later) wrote F6 in cycle 11: violated. (4) Restart at DIVD would run ADDD again over an F6 it already overwrote; it works here only because ADDD does not read F6; with `ADD.D F6,F6,F2` it would be wrong. So the state is not precise. |
| `l37c-q-loop-fault` | `l37c-four-conditions` (L37-85) | In the loop example, iteration 2's LD (address 72) faults when it completes in cycle 10. Using the slide 71 state, is the state precise? | Precise-state check on the loop with its register R1. | No. Earlier instructions not complete: iteration 1 MULTD (completes 14) and SD (18). A later instruction has changed state: iteration 2's SUBI (dispatched in cycle 9) already set R1 to 64. Conditions 1 and 3 fail. |
| `l37c-q-commit-order` | `l37c-speculation-link` (L37-86) | Add in-order commit to part17's example: an instruction commits one cycle after it writes at the earliest, only after every earlier one has committed, one per cycle. Commit cycle of each. | In-order commit timing (addition, labelled). | 1: write 4, commit 5. 2: write 5, commit 6. 3: write 16, commit 17. 4: write 8, waits, commit 18. 5: write 57, commit 58. 6: write 11, waits, commit 59. ADDD's F6 now becomes visible only in cycle 59, after DIVD. |

## Diagrams (8)

`l37c-loop-listing` (s60), `l37c-loop-snapshot-cycle8` (s69), `l37c-loop-snapshot-cycle10` (s71), `l37c-loop-timeline` (s62 to s81), `l37c-renaming-iterations` (s82), `l37c-inorder-commit` (s84 to s86), `l37c-tomasulo-summary` (s87); add `l37c-loop-snapshot-cycle16` (s77: third MULTD issued into Mult1) for 8. Hues, said once: violet = iteration 1, green = iteration 2 (as the slides colour them: magenta and green), blue = waiting on a tag, red = the stall at issue.

## Quick Revision `l37c-rev-tomasulo-loop`

- Card 1 "The loop" (table): iteration 1 LD ==1, 9, 10==, MULTD ==2, 14, 15==, SD ==3, 18, 19==; iteration 2 LD ==6, 10, 11== (stated latency gives ==7, 8==), MULTD ==7, 15, 16==, SD ==8, 19, 20==; third MULTD waits for ==a free multiply station== until cycle ==16==.
- Card 2 "Why iterations overlap": ==renaming== (each iteration's F0, F4 get their own tags) and stations ==buffer old values== (no WAR stall).
- Card 3 "Precise interrupts": the four conditions (earlier ==done==, faulting ==unchanged==, later ==no effect==, ==restartable==); fix: ==in-order commit==, shared with ==speculation==.

## Terms to curate (about 10; brief asks 15 to 25 but most terms of this lecture belong to part16 and part17)

dynamic loop unrolling; iteration count (ITER); precise interrupt (precise exception); architectural state; speculation; in-order commit (commit; in-order completion); cache miss latency (only if used as a term); data flow graph. Hide rows: "Cycle 8", "Cycle 10" if bolded. Do not curate part17's terms (reservation station, CDB, tag, register result status) or part16's (register renaming).

## Links within page B

`l37b-instruction-level-parallelism-i`, `l37b-tomasulo-organization`, `l37b-three-stages`, `l37a-loop-unrolling`, `l37a-instruction-level-parallelism-i`, `l30a-memory-hierarchy`, `l25-two-bit-predictor`, `l42-reorder-buffer`.

## Slide issues to report (not in the brief)

- L37-66: `BNEZ` is dispatched in cycle 5 and iteration 2's LD issues in cycle 6 with no branch resolution shown: the slides treat the branch as predicted taken; say so.
- L37-72: iteration 3's LD goes to Load3 although Load1 is free (it wrote in cycle 10): the slides fill buffers in rotation, not lowest-free; the widget's rule (lowest free) would pick Load1. Follow the slide and say so.
- For the orchestrator only (not for the notes): the slides' 10 / 11 for iteration 2's LD would match a single memory port that serves the second load only after the first miss finishes in cycle 9; the slides do not say this, so the notes give no cause.
