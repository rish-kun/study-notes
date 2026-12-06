# Outline: part17, L37 slides 25 to 59 (prefix `l37b-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9, and the `tomasulo` notes under section 9). Topics: t60, t61, and the drawbacks part of t62. Fixed ids to create exactly: `l37b-tomasulo-organization` (slides 31 to 33), `l37b-three-stages` (slide 34). Part18 (same wave) links to both and walks the loop example; part19 adds the reorder buffer.

Known from part16 (link its fixed ids, do not reteach): dependences, RAW, WAR, WAW, register renaming as an idea (`l37a-data-dependences`), loop unrolling (`l37a-loop-unrolling`); from part11: forwarding (`l21a-forwarding-unit`), stalls (`l21a-hazard-detection-unit`).

Names (brief section 5): the example tables use the older spellings `LD`, `MULTD`, `SUBD`, `DIVD`, `ADDD` while slide 35 lists `L.D`, `MUL.D`, `SUB.D`, `DIV.D`, `ADD.D`: say once that both name the same operations. "Latency" from slide 36 on means the **execution latency** (cycles an operation takes to execute), not part16's required stall cycles: say so once at slide 36. Value notation: the slides write `M(A1)` (the word loaded by Load1), `R(F4)` (register F4's value), `(M-M)` and `M*F4` (results); define these before the first table.

Read every table slide (37 to 57) from the image; the text file runs the columns together.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Instruction Level Parallelism I: Dynamic Scheduling and Tomasulo's Algorithm | `l37b-instruction-level-parallelism-i` | 25 | t60 |
| `##` Why Dynamic Scheduling | `l37b-why-dynamic` | 26 | t60 |
| `###` Static against Dynamic Scheduling | `l37b-static-vs-dynamic` | 26 (heading), 27 (lone) | t60 |
| `###` Letting Instructions Pass a Stall | `l37b-pass-the-stall` | 28 | t60 |
| `###` Splitting ID into Issue and Read Operands | `l37b-issue-read-operands` | 29 | t60 |
| `##` Tomasulo's Algorithm | `l37b-tomasulo` | 30 | t60 |
| `###` Where It Came From | `l37b-tomasulo-origin` | 30 | t60 |
| `###` The Tomasulo Organisation | `l37b-tomasulo-organization` (fixed) | 31 (heading), 32, 33 (lone each) | t60 |
| `###` The Three Stages | `l37b-three-stages` (fixed) | 34 | t61 |
| `##` The Six-Instruction Example | `l37b-example` | 35 | t61 |
| `###` The Listing and the Latencies | `l37b-example-setup` | 35 (heading), 36, 37 (lone each) | t61 |
| `###` Cycles 1 to 6: Issue | `l37b-example-issue` | 38 (heading), range `L37-39..43` alone before the trace table | t61 |
| `###` Cycles 7 to 16: The Quick Instructions Finish | `l37b-example-quick` | 44 (heading), range `L37-45..53` alone before its table | t61 |
| `###` Cycles 17 to 57: The Divide | `l37b-example-divide` | 54 (heading), 55, 56, 57 (lone each) | t61 |
| `###` What the Example Shows | `l37b-example-lessons` | 57 (lone, same slide as above: one heading marker is enough; use `{slides:L37-57}` on the heading) | t61 |
| `##` Tomasulo in Summary | `l37b-summary` | 58 | t60, t62 |
| `###` Tags and the CDB as Forwarding | `l37b-tags` | 58 | t60 |
| `###` Drawbacks | `l37b-drawbacks` | 59 | t62 |
| `##` Quick Revision: Tomasulo's Algorithm | `l37b-rev-tomasulo` | none | |

- Slide 54 ("skip a couple of cycles") is mapped, not skipped: one sentence says that in cycles 17 to 54 only DIVD's remaining time counts down.
- Slide 57 appears on two headings at most (S8 allows 3).

## Section plans

### `#` l37b-instruction-level-parallelism-i (slide 25, title only)

- Opening (C1): part16's compiler scheduling works only when the compiler knows the latencies and the dependences; a cache miss of unknown length still stalls everything behind it. Can the hardware reorder instructions while the program runs?

### `##` l37b-why-dynamic, `###` l37b-static-vs-dynamic (slides 26, 27)

- Question: what does a static pipeline do when forwarding cannot help, and what can dynamic scheduling do instead?
- Slide 26's flowchart told as steps: a data hazard? if no, normal processing; if yes, can it be bypassed (forwarded)? if yes, forward; if no, stall the instruction (and everything behind it). Dynamic scheduling attacks that stall. Then a comparison table (brief must-exist: "as a table"): approach, who reorders, when, what happens on a hazard forwarding cannot fix: static (compiler, before running, the pipeline stalls in order); dynamic (hardware, while running, later independent instructions go ahead).
- Slide's goal line: as many instructions as possible executing in parallel while respecting dependences.
- Diagram `l37b-static-vs-dynamic-flow`: slide 26's flowchart redrawn with the stall box highlighted.
- Lone `{slides:L37-27}`: define **dynamic scheduling** (hardware rearranges execution to reduce stalls while keeping data flow and exception behaviour, the two properties part16 set out: link `l37a-instruction-level-parallelism-i`). Advantages as a list with because each: handles dependences unknown at compile time and tolerates unpredictable delays such as cache misses (runs other code meanwhile); code compiled for one pipeline runs well on another; simpler compiler; hardware speculation builds on it (part19: link `l42-instruction-level-parallelism-ii`).

### `###` l37b-pass-the-stall (slide 28)

- Given: `DIVD F0,F2,F4`, `ADDD F10,F0,F8`, `SUBD F12,F8,F14`.
- Small case: `ADDD` needs F0 from the long divide, so it must wait; `SUBD` needs only F8 and F14, so nothing stops it except the in-order pipeline. Key idea: let instructions behind a stall go ahead.
- Define **in-order issue** (instructions still pass the issue stage in program order), **out-of-order execution** and **out-of-order completion** (SUBD finishes before ADDD). Distinguish when an instruction begins and completes execution; in between it is "in execution".
- Slide's warning, kept: dynamic execution creates WAR and WAW hazards and makes exceptions harder. Small instance of the WAR risk: if a later instruction wrote F8 before `SUBD` read it.
- Diagram `l37b-stall-blocks`: two timelines for the three instructions, in-order (SUBD stuck behind ADDD) and out-of-order (SUBD runs during the divide). Question `l37b-q-pass-the-stall` puts numbers on it; the drawing carries no cycle numbers.

### `###` l37b-issue-read-operands (slide 29)

- Ideas: the 5-stage pipeline checks structural and data hazards in one stage (ID, also called issue). Split it: **issue** (decode, check structural hazards) and **read operands** (wait until no data hazard, then read).
- Diagram `l37b-issue-read-operands`: ID drawn as one box, then as Issue followed by Read operands with a waiting area. Brief must-exist.
- Takeaway for `##`: in-order issue, then each instruction waits only for its own operands.

### `##` l37b-tomasulo, `###` l37b-tomasulo-origin (slide 30)

- Facts with their reasons: designed for the IBM 360/91 (before caches, long memory latency); goal: high performance without special compilers; only 4 FP registers, too few for compiler scheduling, so Tomasulo made more effective registers by renaming in hardware; descendants: Alpha 21264, Pentium 4, AMD Opteron, Power 5.

### `###` l37b-tomasulo-organization (slides 31 to 33)

- Slide 31 ideas in teaching order: control and buffers sit with the functional units; the buffers are **reservation stations** (they hold an instruction and its operands until it can run). Register names in issued instructions are replaced by values or by the names of the stations that will produce them: hardware **register renaming** (link `l37a-data-dependences` for the idea); it removes WAR and WAW hazards; there are more stations than registers. Results go to the stations over the **common data bus** (CDB), which broadcasts to every unit; an instruction executes only when its operands are there, which avoids RAW hazards. Loads and stores have buffers like stations.
- Lone `{slides:L37-32}`: the organisation: FP op queue, FP registers, load buffers Load1 to Load6 (from memory), store buffers (three drawn, to memory), reservation stations Add1 to Add3 (FP adders) and Mult1, Mult2 (FP multipliers), the CDB feeding the registers, the stations and the store buffers.
- Diagram `l37b-tomasulo-organization`: slide 32 redrawn.
- Lone `{slides:L37-33}`: fields of a station (table: field, meaning, instance from cycle 6 of the example): Op (operation: SUBD); Vj, Vk (source values: M(A1), M(A2)); Qj, Qk (stations that will produce a source; 0 or blank means ready: Add2's Qj = Add1 at cycle 6); Busy; A (address, for loads and stores; for loads the slide says Vk holds the offset); store buffers have a V field (value to store) and a Qi (the station producing it). **Register result status**: for each register, the station that will write it; blank if none.
- Diagram `l37b-reservation-station-entry`: one entry with every field labelled and filled with Add2 at cycle 6 (from slide 43). Place after the cycle 6 table, or fill it with neutral field names here and give the cycle 6 values later (choose one; never results before the trace).

### `###` l37b-three-stages (slide 34)

- Steps card (slide's three stages, each with its condition): 1 **Issue**: take the next instruction from the FP op queue; if a matching station is free (no structural hazard), issue it and send operands (values, or station names: renaming). 2 **Execute**: when both operands are ready, execute; if not, watch the CDB. 3 **Write result**: put the result on the CDB to every waiting unit; mark the station free.
- CDB details: a normal bus carries data and a destination ("go to"); the CDB carries data and its source ("come from"): 64 bits of data and 4 bits naming the source unit; a waiting station takes the data if the source matches the one it waits for.
- Diagram `l37b-three-stages-flow`: Issue, Execute, Write result as a flow with the CDB broadcast. Brief must-exist.
- Timing rules the example follows (state them once, before the trace, as read from the slides; the widget uses the same): an instruction whose operands are ready when it issues starts executing in its issue cycle and completes after its latency (issue cycle + latency); one waiting for a result starts in the cycle that result is written and completes latency cycles later; it writes in the cycle after it completes; one result per cycle on the CDB, oldest first; a station frees in its write cycle and can take a new instruction from the next cycle; an instruction issuing in a cycle sees values written in that same cycle.

### `##` l37b-example, `###` l37b-example-setup (slides 35 to 37)

- Given: the six instructions (code block, slide 35's spelling): `L.D F6,34(R2)`, `L.D F2,45(R3)`, `MUL.D F0,F2,F4`, `SUB.D F8,F2,F6`, `DIV.D F10,F0,F6`, `ADD.D F6,F8,F2`.
- Slide inconsistency to state here: slide 35 lists `SUB.D F8, F2, F6` (F2 − F6) but every table writes `SUBD F8 F6 F2` (j = F6, k = F2, so F6 − F2), and the result shows as `(M-M)` = M(A1) − M(A2). These notes follow the tables.
- Lone `{slides:L37-36}`: execution latencies: load 2, add/sub 2, multiply 10, divide 40 clock cycles (slide 35 says the same for +, −, ×, ÷). Here "latency" means execution latency.
- Lone `{slides:L37-37}`: the three tables at cycle 0, all empty: instruction status (Issue, Exec Comp, Write Result), the stations (Time, Name, Busy, Op, Vj, Vk, Qj, Qk) with load buffers (Busy, Address), and the register result status. Define the Time column (cycles left to execute) and the value notation (M(A1), R(F4), (M-M), M*F4).
- Note: the tables show three load buffers (Load1 to Load3) where slide 32 drew six.
- Widget: `:::widget tomasulo preset=l37-37`. Try-line idea: step one cycle at a time and predict, before each step, which station changes.

### `###` l37b-example-issue (slides 38 to 43)

- Method: the timing rules above.
- Trace table, one row per cycle (columns: cycle and slide, issued (to which station, with Vj/Vk/Qj/Qk), completes, writes on the CDB, register result status changes, why). Narrate cycles 1 and 2:
  - Cycle 1 (slide 38): LD F6 issues to Load1 (address 34 + R2); F6 → Load1.
  - Cycle 2 (slide 39): LD F2 issues to Load2 (45 + R3); F2 → Load2.
  - Cycle 3 (slide 40): MULTD issues to Mult1: Vk = R(F4), Qj = Load2; F0 → Mult1. LD1 completes ($1 + 2 = 3$). Slide's note: register names are removed ("renamed") in the stations.
  - Cycle 4 (slide 41): LD1 writes M(A1): F6 = M(A1). SUBD issues to Add1: Vj = M(A1) (written this cycle), Qk = Load2; F8 → Add1. LD2 completes ($2 + 2 = 4$).
  - Cycle 5 (slide 42): LD2 writes M(A2): F2 = M(A2); Mult1 and Add1 receive it. DIVD issues to Mult2: Qj = Mult1, Vk = M(A1); F10 → Mult2. Times: Add1 2, Mult1 10.
  - Cycle 6 (slide 43): ADDD issues to Add2: Qj = Add1, Vk = M(A2); F6 → Add2. Times Add1 1, Mult1 9.
- After cycle 6, the slide's question "Issue ADDD here despite name dependency on F6?": yes. DIVD already holds F6's value M(A1) in its Vk (taken at its issue in cycle 5), so ADDD may rename F6 to Add2 now. This is the WAR hazard removed by renaming (brief must-exist diagram).
- Diagram `l37b-snapshot-cycle6`: the three tables at cycle 6 with arrows from Qj entries to the stations they name. Place after the cycle 6 row.
- Diagram `l37b-war-renaming`: F6 over time: Load1 writes M(A1) in cycle 4; DIVD copies it into Vk in cycle 5; ADDD renames F6 to Add2 in cycle 6 and writes in cycle 11; DIVD still uses its copy in cycles 17 to 56.

### `###` l37b-example-quick (slides 44 to 53)

- Continue the trace table:
  - Cycle 7 (slide 44): SUBD completes (started 5, $5 + 2 = 7$). Mult1 8.
  - Cycle 8 (slide 45): SUBD writes (M-M): F8 = (M-M); Add2 gets Vj; Add1 frees. Add2 Time 2 (operand arrived, starts now). Mult1 7.
  - Cycle 9 (slide 46): Add2 1, Mult1 6.
  - Cycle 10 (slide 47): ADDD completes ($8 + 2 = 10$). Mult1 5.
  - Cycle 11 (slide 48): ADDD writes (M-M+M(A2)): F6. Slide: "all quick instructions complete in this cycle". Mult1 4.
  - Cycles 12 to 14 (slides 49 to 51): only Mult1's time: 3, 2, 1.
  - Cycle 15 (slide 52): MULTD completes ($5 + 10 = 15$).
  - Cycle 16 (slide 53): MULTD writes M*F4: F0; Mult2 gets Vj; Mult1 frees; Mult2 Time 40. Slide: "just waiting for Mult2 (DIVD) to complete".
- Diagram `l37b-example-timeline`: one bar per instruction: issue, waiting, executing, write, cycles 1 to 16, then a break, then 55 to 57. Place at the end of `l37b-example-divide`, after the final table.

### `###` l37b-example-divide (slides 54 to 57)

- Slide 54: cycles 17 to 54 skipped; only Mult2's time counts down.
- Lone `{slides:L37-55}`: cycle 55: Mult2 time 1. Lone `{slides:L37-56}`: cycle 56: DIVD completes ($16 + 40 = 56$); slide asks "what is waiting for it?": nothing (no later instruction reads F10).
- Lone `{slides:L37-57}`: cycle 57: DIVD writes; F10 gets its result.
- Final instruction status (collected, one Markdown table): LD 1, 3, 4; LD 2, 4, 5; MULTD 3, 15, 16; SUBD 4, 7, 8; DIVD 5, 56, 57; ADDD 6, 10, 11.
- Errata in place (brief section 9 note plus one more): slide 57 still shows Mult2 busy with DIVD, but DIVD has written its result, so by the stated rule Mult2 is free (the widget frees it); slide 57's Clock box says 56 although its title says cycle 57.
- Check: recompute each completion by the rule (ready cycle + latency): MULTD $5 + 10 = 15$, SUBD $5 + 2 = 7$, DIVD $16 + 40 = 56$, ADDD $8 + 2 = 10$; and check that no two writes share a cycle (4, 5, 8, 11, 16, 57: all different, so the CDB never had to choose).
- Widget: at the end of this subsection, inline `#try:tomasulo?preset=l37-37&step=end` with the try-line saying the widget frees Mult2 at the end, unlike slide 57.

### `###` l37b-example-lessons (slide 57)

- Slide's closing line: in-order issue (1 to 6), out-of-order execution and out-of-order completion (SUBD and ADDD finish before MULTD and DIVD). Point at the final table's columns to show each claim.
- Pitfall after the example: "a station waits for a register" (no: for a station, named in Qj or Qk); "ADDD must wait for DIVD to read F6" (no: DIVD copied the value at issue); "results go to the register file first, then to waiting stations" (no: the CDB delivers both in the same cycle).

### `##` l37b-summary, `###` l37b-tags (slide 58)

- Ideas: the hazard-detection data are tags attached to the stations, the register file and the load/store buffers. A **tag** is a name from an extended set of virtual registers (one per station or buffer); it says which unit will produce a needed value. The CDB plus the stations' snooping is the forwarding and bypassing of the static pipeline (link `l21a-forwarding-unit`).
- Small numeric point (labelled as the notes' reasoning): with the slide 32 organisation there are $6 + 3 + 3 + 2 = 14$ stations and buffers; 4 tag bits give $2^4 = 16$ names, one of which (0) means "ready" (slide 33), leaving 15: enough. (Question `l37b-q-tag-bits` extends it.)

### `###` l37b-drawbacks (slide 59)

- List with because: complex hardware and control; the CDB limits performance (each CDB reaches many units, so high capacitance and wiring density; only one unit can complete per cycle; several CDBs need more logic in every station for the parallel tag compares); hard to extend to wide superscalar machines; hard to support precise interrupts (part18 explains: link `l37c-precise-interrupts`).
- Takeaway for `##`: Tomasulo renames registers with station tags and forwards over the CDB; its price is hardware and one result per cycle.

## Questions of the writer's own (8)

Use the timing rules of `l37b-three-stages` (they match the widget). Default latencies: load 2, add 2, multiply 10, divide 40; stations Add1 to Add3, Mult1, Mult2.

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l37b-q-pass-the-stall` | `l37b-example-lessons` (L37-28) | Slide 28's `DIVD F0,F2,F4`, `ADDD F10,F0,F8`, `SUBD F12,F8,F14` on Tomasulo (all source registers ready). Issue, complete, write for each. | Puts numbers on slide 28's argument. | DIVD 1, 41, 42; ADDD 2, waits for 42, completes $42 + 2 = 44$, writes 45; SUBD 3, $3 + 2 = 5$, writes 6. SUBD finishes 39 cycles before ADDD. |
| `l37b-q-mul-five` | `l37b-example-lessons` (L37-57) | The six-instruction example with multiply latency 5. (a) Issue, complete, write of each. (b) The three tables at cycle 11. (c) Why does one instruction write a cycle late? | Two results ready for the CDB in one cycle (never happens in the slide run). | (a) LD 1, 3, 4; LD 2, 4, 5; MULTD 3, $5 + 5 = 10$, 11; SUBD 4, 7, 8; DIVD 5, $11 + 40 = 51$, 52; ADDD 6, 10, **12**. (b) cycle 11: Add2 busy ADDD, Vj (M-M), Vk M(A2), finished, waiting for the bus; Mult1 free (wrote this cycle); Mult2 DIVD, Vj M*F4, Vk M(A1), Time 40; F0 = M*F4, F2 = M(A2), F6 Add2, F8 (M-M), F10 Mult2. (c) MULTD and ADDD both completed in cycle 10; the CDB takes one result per cycle, oldest first (MULTD). |
| `l37b-q-fewer-stations` | `l37b-example-lessons` (L37-34) | (a) Only one multiply station. (b) Only one add station (two multiply stations). Issue, complete, write of the later instructions, and the finishing cycle. | Structural stall at issue; in-order issue blocks the next instruction. | (a) DIVD waits for Mult1 (written 16): issues 17, completes $17 + 40 = 57$, writes 58; ADDD issues 18 (behind DIVD), completes 20, writes 21; done at 58. (b) ADDD waits for Add1 (SUBD writes 8): issues 9, operands ready, completes 11, writes 12; done at 57. |
| `l37b-q-waw-listing` | `l37b-example-lessons` (L37-33) | `L.D F2,0(R1)`, `MUL.D F4,F2,F0`, `ADD.D F6,F4,F2`, `SUB.D F4,F6,F8`. (a) The stations and register result status at cycle 4. (b) Issue, complete, write of each. (c) When MUL.D writes F4's value, does register F4 take it? | A WAW whose older write comes last (register status already renamed). | (a) Load1 free (wrote 4); Mult1 MUL.D, Vj M(A1), Vk R(F0), Time 10; Add1 ADD.D, Qj Mult1, Vk M(A1); Add2 SUB.D, Qj Add1, Vk R(F8); F2 = M(A1), F4 Add2, F6 Add1. (b) L.D 1, 3, 4; MUL.D 2, 14, 15; ADD.D 3, 17, 18; SUB.D 4, 20, 21. (c) No: F4's status names Add2, so only Add1 takes Mult1's value; F4 ends with SUB.D's result. |
| `l37b-q-qj-qk` | `l37b-example-issue` (L37-43) | In the slide example at cycle 5, before ADDD issues: list each busy station's Qj and Qk and the register result status, and say which tag each waits for. | Reads a cycle the text narrates only by its changes. | Add1 SUBD: Vj M(A1), Vk M(A2) (arrived 5), no Q; Mult1 MULTD: Vj M(A2), Vk R(F4), no Q; Mult2 DIVD: Qj Mult1, Vk M(A1). Status: F0 Mult1, F2 M(A2), F6 M(A1), F8 Add1, F10 Mult2. Only DIVD waits (for Mult1). |
| `l37b-q-war-without-renaming` | `l37b-example-lessons` (L37-31) | Conceptual: a machine without renaming reads operands when execution starts. In the slide example, what value of F6 would DIVD use, and why is it wrong? | The WAR hazard that renaming prevents, with cycle numbers. | DIVD starts executing in cycle 17; ADDD wrote F6 in cycle 11, so DIVD would read (M-M+M(A2)) instead of M(A1). Tomasulo copied M(A1) into DIVD's Vk at issue (cycle 5), so ADDD's later write cannot reach it. |
| `l37b-q-tag-bits` | `l37b-tags` (L37-58) | Slide 32's organisation (6 load, 3 store buffers; 3 add, 2 multiply stations), tag 0 meaning "ready". How many tag bits are needed? With 3 more add stations? | Tag width from the unit count. | $6 + 3 + 3 + 2 = 14$ units; 4 bits give 16 names, 15 besides 0: enough. With 3 more: 17 units; 15 is too few, so 5 bits ($2^5 - 1 = 31$). |
| `l37b-q-cdb-limit` | `l37b-drawbacks` (L37-59) | Four independent `ADD.D` instructions with all operands ready, three add stations, latency 2. Issue, complete, write of each. What limits the rate? | Station count and one CDB write per cycle. | ADD1 1, 3, 4; ADD2 2, 4, 5; ADD3 3, 5, 6; ADD4 must wait for a free station: Add1 frees in 4, so it issues 5, completes 7, writes 8. Here the stations limit it; the CDB writes once per cycle (4, 5, 6, 8) and never had two results at once. |

## Diagrams (10)

`l37b-static-vs-dynamic-flow` (s26), `l37b-stall-blocks` (s28), `l37b-issue-read-operands` (s29), `l37b-tomasulo-organization` (s32), `l37b-reservation-station-entry` (s33), `l37b-three-stages-flow` (s34), `l37b-snapshot-cycle6` (s43), `l37b-war-renaming` (s41 to s57), `l37b-example-timeline` (s38 to s57). That is 9; add `l37b-snapshot-cycle16` (s53: the tables when only DIVD remains) for 10. Hues, said once: blue = waiting on a tag, green = value ready, amber = executing, red = the CDB write of this cycle.

## Quick Revision `l37b-rev-tomasulo`

- Card 1 "Station fields": Vj, Vk ==values==; Qj, Qk ==stations producing them== (0 = ready); register result status: ==which station will write each register==.
- Card 2 "Three stages": ==Issue== (needs a free station), ==Execute== (needs both operands), ==Write result== (CDB, frees the station); CDB = data + ==source tag==.
- Card 3 "The example" (table): issue, complete, write ==1, 3, 4==; ==2, 4, 5==; ==3, 15, 16==; ==4, 7, 8==; ==5, 56, 57==; ==6, 10, 11==.
- Card 4 "Drawbacks": ==one result per cycle on the CDB==, complex hardware, hard to make ==precise interrupts==.

## Terms to curate (about 18)

dynamic scheduling; static scheduling; in-order issue; out-of-order execution; out-of-order completion; issue (stage); read operands; Tomasulo's algorithm; reservation station; load buffer; store buffer; register result status; common data bus (CDB); tag; execution latency (latency on L37-36); write result. Do not curate: register renaming (part16), dependences and hazards (part16), forwarding (part11).

## Links within page B

Only fixed or registry ids may be linked across parts. Used here: `l37a-instruction-level-parallelism-i`, `l37a-data-dependences`, `l37a-loop-unrolling`, `l21a-forwarding-unit`, `l21a-hazard-detection-unit`, `l37c-precise-interrupts`, `l42-instruction-level-parallelism-ii`. Part18 links back to `l37b-tomasulo-organization` and `l37b-three-stages`.

## Slide issues to report (not in the brief)

- L37-35 lists `SUB.D F8, F2, F6`; the tables (L37-37 to 57) use `SUBD F8 F6 F2`.
- L37-57: besides Mult2 shown busy (brief), its Clock box reads 56 under the title "Cycle 57".
- The tables show Load1 to Load3; L37-32 draws Load1 to Load6.
- L37-33: "for loads, the Vk field is used to hold the offset", while the tables put the address in the load buffer's Address column.
