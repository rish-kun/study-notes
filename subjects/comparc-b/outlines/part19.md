# Outline: part19, L42 slides 1 to 27 (prefix `l42-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 7, 8, 9, and the `tomasulo` notes under section 9). Topics: t63, t64, t65, t66. Fixed id to create exactly: `l42-reorder-buffer` (slides 6 to 8). Part18 links to it.

Known from this page (link, do not reteach): dynamic branch prediction (`l25-two-bit-predictor`, `l25-correlating-predictors`), the Tomasulo organisation and three stages (`l37b-tomasulo-organization`, `l37b-three-stages`), renaming across iterations (`l37c-register-renaming`), precise interrupts and their link to speculation (`l37c-precise-interrupts`). Part18 curates "speculation", "in-order commit", "precise interrupt": use them, do not curate them again.

Brief section 7: the reorder buffer slides (11 to 18) give no cycle numbers. Describe each as a snapshot in order ("the third snapshot"). Any cycle number you add comes from the widget's rules or your own working: label it an addition and state the latencies assumed. The deck carries a CS G524 title slide; treat it as course content (brief section 3).

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Instruction Level Parallelism II: Speculation and Multiple Issue | `l42-instruction-level-parallelism-ii` | 1 (heading), 2 (lone before the outline paragraph) | t63 |
| `##` Hardware Speculation | `l42-speculation` | 3 (heading), 4 (lone) | t63 |
| `##` Adding Speculation to Tomasulo | `l42-speculative-tomasulo` | 5 | t63 |
| `##` The Reorder Buffer | `l42-reorder-buffer` (fixed) | 6 | t63 |
| `###` Why a Reorder Buffer | `l42-why-rob` | 6 | t63 |
| `###` The Four Fields of an Entry | `l42-rob-entry` | 7 | t63 |
| `###` How the Reorder Buffer Works | `l42-rob-operation` | 8 | t63 |
| `##` The Four Steps of Speculative Tomasulo | `l42-four-steps` | 9 | t64 |
| `##` The Speculative Example | `l42-speculative-example` | 10 | t64 |
| `###` The Listing | `l42-example-listing` | 10 | t64 |
| `###` Snapshots One to Eight | `l42-rob-snapshots` | 11 (heading), range `L42-12..18` alone before the snapshot table | t64 |
| `##` Recovery, Memory Hazards and Exceptions | `l42-recovery` | 19 | t64, t65 |
| `###` Recovering from a Mispredicted Branch | `l42-mispredict-recovery` | 19 | t64 |
| `###` Memory Hazards under Speculation | `l42-memory-hazards` | 20 | t65 |
| `###` Exceptions under Speculation | `l42-exceptions` | 21 | t65 |
| `##` Multiple Issue: Getting CPI below 1 | `l42-multiple-issue` | 22 | t66 |
| `###` Four Ways to Issue More per Cycle | `l42-issue-flavours` | 22 (heading), 23 (lone) | t66 |
| `###` A Dual-Issue MIPS Pipeline | `l42-dual-issue-pipeline` | 24 | t66 |
| `###` Scheduling for Static Dual Issue | `l42-static-scheduling` | 25 (heading), 26 (lone) | t66 |
| `##` Quick Revision: Speculation and Multiple Issue | `l42-rev-speculation` | none | |

- Skips: L42-27 (notes.json already).

## Section plans

### `#` l42-instruction-level-parallelism-ii (slides 1, 2)

- Question for the reader: Tomasulo lets instructions run out of order, but it still waits at every branch and cannot undo work; how do modern processors run past branches safely, and how do they issue more than one instruction per cycle?
- Lone `{slides:L42-2}`: the deck's outline in words. Slide issue to state here: the outline lists eight topics; the deck's slides cover speculation, the speculative Tomasulo example, memory aliases (memory hazards, slide 20), exceptions, and multiple issue including VLIW; "increasing instruction bandwidth", "register renaming vs. reorder buffer" and "value prediction" have no slides in this deck, so these notes do not cover them.

### `##` l42-speculation (slides 3, 4)

- Question: what does it mean to run "as if the guess were right"?
- Slide 3: hardware speculation overcomes control dependence (link `l37a-instruction-level-parallelism-i` for control dependence): fetch, issue and execute instructions as if branch predictions were always correct. Contrast (slide): dynamic scheduling alone only fetches and issues past a branch; it does not execute them. The model is data flow execution: an operation runs as soon as its operands are ready.
- Small case: `BNEZ F2,Exit` waits for a 40-cycle divide (the example below); without speculation, the instructions after it wait about 40 cycles; with speculation they execute now and are undone if the guess was wrong.
- Lone `{slides:L42-4}`: the three components (table: component, what it does, where these notes taught it): dynamic branch prediction (chooses which instructions to execute: link `l25-two-bit-predictor`); speculation (executes before control dependences are resolved, with the ability to undo a wrong sequence); dynamic scheduling (schedules combinations of basic blocks: link `l37b-tomasulo-organization`).
- Diagram `l42-speculation-components`: the three components feeding one another. Brief must-exist.

### `##` l42-speculative-tomasulo (slide 5)

- Question: what must change in Tomasulo so that wrong guesses can be undone?
- Ideas in order: separate execution from finishing; define **instruction commit** (the step in which a no-longer-speculative instruction updates the register file or memory); results that are done but not committed need a home: the **reorder buffer** (ROB), which also passes results between speculated instructions. Link to part18: commit in order is the technique slide 86 named (`l37c-precise-interrupts`).

### `##` l42-reorder-buffer, `###` l42-why-rob (slide 6)

- Contrast (table, Tomasulo against speculative Tomasulo): when the register file is written (at write result, against at commit); who supplies operands between completion and commit (the register file, against the ROB); what extends the architectural registers (stations, against stations and the ROB).
- Slide wording kept: the register file is updated only when we know definitively that the instruction should execute.

### `###` l42-rob-entry (slide 7)

- The four fields (table: field, meaning, instance from the example): **instruction type** (branch: no destination; store: a memory address destination; register operation: ALU op or load, a register destination); **destination** (register number, or memory address for a store: `F0` for `LD F0,10(R2)`, none for `BNEZ`, which the slides mark with two hyphens: the writer shows that token once in code, as spec section 7 item 8 allows); **value** (the result until commit: `M[10]` for `LD F4,0(R3)` in the sixth snapshot); **ready** (execution complete, value ready: the slides' "Done?" column, N or Y).
- Diagram `l42-rob-entry`: one entry with the four fields labelled, filled with the `LD F4,0(R3)` entry as slide 16 shows it. Place it after the example's sixth snapshot, or draw it here with field names only (no values) and refer to the snapshot later; never values before they are produced.

### `###` l42-rob-operation (slide 8)

- Ideas: the ROB holds instructions in FIFO order, exactly as issued; completed results go into the ROB and are supplied from there (more registers, like the stations); results are tagged with the ROB entry number instead of the station; instructions commit from the head into the registers; so speculated instructions are easy to undo on a misprediction or an exception.
- Diagram `l42-tomasulo-rob`: the slide 8 and 11 organisation: FP op queue, ROB with head (oldest) and tail (newest), registers, stations with a Dest column holding ROB numbers, the commit path to registers and memory, the CDB. Brief must-exist.
- Takeaway for `##`: the ROB holds every in-flight result in program order and releases them only from the head.

### `##` l42-four-steps (slide 9)

- Steps card (slide's four steps, each with its condition): 1 **Issue** (also "dispatch"): needs a free station and a free ROB slot; send operands and the ROB number of the destination. 2 **Execute**: when both operands are ready (watch the CDB otherwise); this checks RAW. 3 **Write result**: on the CDB to every waiting unit and to the ROB; the station is freed. 4 **Commit** (also "graduation"): when the instruction is at the head and its result is present, update the register (or memory for a store) and remove it from the ROB; a mispredicted branch flushes the ROB.
- Comparison line: the first three steps are part17's (link `l37b-three-stages`); step 4 is new, and step 3 now writes into the ROB, not the register file.
- Diagram `l42-four-steps`: the four steps as a flow, with the flush path from Commit back to the ROB. Brief must-exist.

### `##` l42-speculative-example, `###` l42-example-listing (slide 10)

- Given (code block): `LD F0 10 R2`, `ADDD F10 F4 F0`, `DIVD F2 F10 F6`, `BNEZ F2 Exit`, `LD F4 0 R3`, `ADDD F0 F4 F9`, `SD F4 0 R3`, `...`, `Exit:`. Say what the branch does (to `Exit` when F2 ≠ 0) and that the slides fetch the fall-through path (predicted not taken).
- Slide inconsistency to state: slide 10 writes the second add as `ADDD F0 F4 F9`; every snapshot (slides 14 to 18) and its station show `ADDD F0,F4,F6` (`ROB5, R(F6)`). These notes follow the snapshots (the widget preset `l42-10` also uses F6). Note also that the store appears as `SD` on slide 10 and `ST` in the snapshots: the same store.
- Dependences to point out before the snapshots (one line each): ADDD F10 needs F0 from the first LD; DIVD needs F10; BNEZ needs F2 from DIVD; the second LD, ADDD F0 and SD are after the branch, so they are speculative; ADDD F0 and SD need F4 from the second LD.

### `###` l42-rob-snapshots (slides 11 to 18)

- Method: name each slide a snapshot, first to eighth; the ROB is listed from ROB1 (oldest, the head) up to ROB7 (newest); stations show `Dest` as the ROB number their result goes to.
- Snapshot table (one row per snapshot: slide, what changed, ROB entries after, stations and load buffers after). Narrate the first two:
  1. First snapshot (slide 11): `LD F0,10(R2)` issued: ROB1, destination F0, Done N; load buffer "1 10+R2" (its Dest is ROB1).
  2. Second (slide 12): `ADDD F10,F4,F0` issued: ROB2, F10, N; add station "2 ADDD R(F4), ROB1": F4's value is ready, F0 will come from ROB1.
  3. Third (slide 13): `DIVD F2,F10,F6` issued: ROB3, F2, N; multiply station "3 DIVD ROB2, R(F6)".
  4. Fourth (slide 14): three more issued: `BNEZ F2,<...>` ROB4 (no destination); `LD F4,0(R3)` ROB5 (load buffer "5 0+R3"); `ADDD F0,F4,F6` ROB6 (add station "6 ADDD ROB5, R(F6)"). Point: F0 now has two pending writers, ROB1 and ROB6; renaming by ROB number keeps them apart.
  5. Fifth (slide 15): `ST 0(R3),F4` issued: ROB7 (the destination column is blank; the address is 0 + R3), value field "ROB5" (waits for the second load).
  6. Sixth (slide 16): the second load finishes first: ROB5 value M[10], Done Y; the store's value becomes M[10], Y; station 6 now reads "ADDD M[10], R(F6)"; load buffer 5 is free. The first load (ROB1) is still not done.
  7. Seventh (slide 17): ADDD F0 has executed: ROB6 value `<val2>`, Done column "Ex"; its station is free.
  8. Eighth (slide 18): unchanged, with the question "What about memory hazards???" (answered at slide 20).
  - Collected: after the eighth snapshot nothing has committed: the head, ROB1, is not done, so ROB5, ROB6, ROB7, though ready, must wait.
  - Note on "Ex": the slides do not define it; it stands where Y or N would. Say both readings in one sentence: it may mark "executed", or an exception recorded in the entry, which slide 21 describes for speculated instructions. Either way ROB6 cannot change F0 before it reaches the head.
  - Check: every ROB number named by a station or a value field belongs to an older, not yet done entry (ROB1, ROB2, ROB5 in the snapshots where they are named), and every entry that became Y did so after its source did.
- Note: no cycle numbers. The slides' first load must take longer than the second (it is still not done when the second finishes), but no latency is given.
- Diagram `l42-rob-snapshots`: the eighth snapshot (slide 17/18 state) drawn with head and tail marked and the Done column. Place after the collected line.
- Widget (labelled addition timeline): `:::widget tomasulo preset=l42-10`. Try-line: step through and compare the order of completions with the snapshots; with the widget's stated latencies (load 2, add 2, multiply 10, divide 40, store 1, branch 1) the first load finishes early, unlike the slides. Computed with those rules (for the writer's own check, not for the text unless labelled): issue, complete, write, commit: LD F0 1, 3, 4, 5; ADDD F10 2, 6, 7, 8; DIVD 3, 47, 48, 49; BNEZ 4, 49, 50, 51; LD F4 5, 7, 8, 52; ADDD F0 6, 10, 11, 53; SD 7, 9, 10, 54. Results are named `(ROB3)` and so on in the widget.
- Pitfall: "a ready entry commits at once" (no: only from the head, in order); "ADDD F0 overwrote register F0" (no: its value sits in ROB6 until it commits).

### `##` l42-recovery, `###` l42-mispredict-recovery (slide 19)

- Ideas: on a misprediction, flush every ROB entry after the branch; earlier entries continue; fetch restarts at the correct successor. A slot frees when its instruction commits or is flushed.
- Small case on the example: if DIVD's result makes F2 ≠ 0, `BNEZ` was mispredicted (the slides fetched the fall-through path); ROB5 to ROB7 (second LD, ADDD F0, ST) are flushed; F4, F0 and memory were never changed by them; fetch restarts at `Exit`.
- Diagram `l42-mispredict-flush`: the ROB with ROB5 to ROB7 crossed out and the fetch arrow to `Exit`. Brief must-exist.

### `###` l42-memory-hazards (slide 20)

- Question (slide 18's): can memory be updated out of order by speculated stores?
- Ideas: WAW and WAR through memory disappear, because memory is updated only when a store is at the head of the ROB, so no earlier load or store is still pending. RAW through memory is kept by two restrictions: (1) a load may not start its memory access (the second step of its execution) while any active ROB entry holding a store has a destination address equal to the load's address; (2) loads compute their effective addresses in program order with respect to earlier stores. Together: a load of a location written by an earlier store waits until the store has written.
- Define **memory alias** (two different instructions' addresses that refer to the same location: the deck's outline word) with an instance: `ST 0(R3)` and a later `LD F8,0(R5)` with R3 = R5 = 100.

### `###` l42-exceptions (slide 21)

- Ideas: the same technique serves precise exceptions and speculation: in-order completion and commit (link `l37c-precise-interrupts`). An exception is not recognised until the faulting instruction is ready to commit; a speculated instruction's exception is recorded in its ROB entry. Slide: this is why all new processors use reorder buffers.
- Small case: if `ADDD F0,F4,F6` (ROB6) raised an exception, it is held in ROB6; if the branch turns out mispredicted, ROB6 is flushed and the exception never happens; if not, it is raised when ROB6 reaches the head, after ROB1 to ROB5 have committed: a precise state.
- Takeaway for `##`: the ROB turns every surprise (wrong branch, exception, memory conflict) into "stop at the head, throw away the rest".

### `##` l42-multiple-issue, `###` l42-issue-flavours (slides 22, 23)

- Question: with one instruction issued per cycle, CPI cannot go below 1; how do processors go faster?
- Slide 22 as a table (approach, what it does, slide's examples): vector processing (explicit operations on long vectors; multimedia instructions); superscalar (1 to 8 instructions per cycle, scheduled by the compiler or by hardware: IBM PowerPC, Sun UltraSparc, DEC Alpha, Pentium 4); VLIW (a fixed 4 to 16 operations per wide instruction, scheduled by the compiler: IA-64); parallel processing (Intel Core 2 Duo). Define **IPC** (instructions per clock, $1 / \text{CPI}$): instance CPI 0.5 means IPC 2.
- Lone `{slides:L42-23}`: the three multiple-issue flavours as one comparison table (brief must-exist: "as a table"): statically scheduled superscalar (varying number per cycle, in-order execution, compiler schedules); dynamically scheduled superscalar (varying number, out-of-order execution, hardware schedules); VLIW (fixed number, as one large instruction or a fixed packet with the parallelism marked: Intel/HP Itanium). Slide's first line: CPI ≥ 1 when only one instruction issues per cycle.

### `###` l42-dual-issue-pipeline (slide 24)

- Superscalar MIPS of slide 24: 2 instructions per cycle, 1 FP and 1 of anything else (non-FP); fetch 64 bits per cycle; more register file ports. The pipeline diagram: pairs (integer, FP) entering IF together each cycle.
- Small count (labelled as the notes' own): 6 instructions in pairs take $3 + 4 = 7$ cycles against $6 + 4 = 10$ single-issue; ideal CPI 0.5.
- Diagram `l42-dual-issue-pipeline`: slide 24's pipeline table redrawn. Brief must-exist.

### `###` l42-static-scheduling (slides 25, 26)

- Slide 25: the compiler removes some or all hazards; it reorders instructions into **issue packets**; no dependences inside a packet, some possible between packets; the rules vary between instruction sets, so the compiler must know them; pad with `nop` when needed.
- Lone `{slides:L42-26}`: MIPS with static dual issue: one ALU/branch instruction and one load/store per packet; the datapath adds a second ALU for load/store addresses, a second sign-extend, more register ports (four reads, two writes: addition, labelled, read from the drawing), and the exception address 80000180 into the PC multiplexor.
- Name note: slide 24 pairs "1 FP and 1 anything"; slide 26's datapath pairs one ALU/branch with one load/store. Both are dual issue with different pairing rules; say which one each statement uses.
- Diagram `l42-static-dual-issue`: slide 26 redrawn with the two lanes coloured. Brief must-exist.
- Takeaway for `##`: issuing two per cycle halves the ideal CPI only if the compiler (static) or the hardware (dynamic) finds two independent instructions each cycle.

## Questions of the writer's own (6)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l42-q-rob-next` | `l42-rob-snapshots` (L42-18) | After the eighth snapshot, `LD F0,10(R2)` writes its value, call it M(A1). Give the ROB, the stations and the register file after that event, and after the next commit. | The event the slides never show: the head becoming ready and committing. | After the write: ROB1 value M(A1), Done Y; station 2 becomes "ADDD R(F4), M(A1)", ready to execute; registers unchanged. Next commit: ROB1 is at the head and ready, so register F0 = M(A1) and ROB1 leaves; ROB2 becomes the head. F0's newest pending writer is still ROB6. |
| `l42-q-commit-cases` | `l42-mispredict-recovery` (L42-19) | What does commit do for (a) ROB2 (`ADDD F10`), (b) ROB7 (`ST 0(R3),F4`), (c) ROB4 (`BNEZ`) predicted right and predicted wrong? | One commit per entry type, including the flush. | (a) writes F10 in the register file, frees ROB2. (b) writes M[10] to memory at address 0 + R3, frees ROB7. (c) right: frees ROB4, nothing else. Wrong: flushes ROB5 to ROB7 (no register or memory change from them, ROB6's "Ex" discarded) and restarts fetch at `Exit`. |
| `l42-q-why-in-order` | `l42-exceptions` (L42-21) | Conceptual: in part17's Tomasulo (no ROB), what would ADDD F0 (after the branch) do to register F0 when it writes, and what goes wrong if the branch was mispredicted? Use the eighth snapshot's state. | Why commit must be in order, on the example. | Without a ROB it writes F0 = `<val2>` into the register file at once. If the branch was mispredicted, ADDD F0 should never have run, but F0 is already changed and nothing records the old value; the ROB keeps `<val2>` in ROB6 until the branch is known. |
| `l42-q-memory-alias` | `l42-memory-hazards` (L42-20) | ROB holds an uncommitted `ST 0(R3),F4` with R3 = 100. A later `LD F8,0(R5)` is ready to access memory. May it, if (a) R5 = 100, (b) R5 = 104, (c) the store's address is not computed yet? | Applies both restrictions with addresses. | (a) No: restriction 1 (same address 100); it waits until the store has written. (b) Yes: 104 differs. (c) No: restriction 2: its address must be compared with every earlier store's, which is not known yet. |
| `l42-q-dual-issue` | `l42-static-scheduling` (L42-26) | Static dual issue (one ALU/branch + one load/store per packet), load used no earlier than 2 cycles after it issues, ALU results usable in the next cycle. Schedule `Loop: lw $t0,0($s1)`, `addu $t0,$t0,$s2`, `sw $t0,0($s1)`, `addi $s1,$s1,-4`, `bne $s1,$zero,Loop`. Cycles per iteration and IPC. | Packet scheduling with an offset change. | Cycle 1: nop / `lw $t0,0($s1)`. Cycle 2: `addi $s1,$s1,-4` / nop. Cycle 3: `addu $t0,$t0,$s2` / nop. Cycle 4: `bne $s1,$zero,Loop` / `sw $t0,4($s1)` (offset $0 + 4$, since `$s1` already dropped by 4). 4 cycles for 5 instructions: IPC $5 / 4 = 1.25$, CPI 0.8. |
| `l42-q-vliw-slots` | `l42-issue-flavours` (L42-23) | A loop body has 6 operations, but dependences allow only 2 independent operations per cycle. How many cycles and nop slots on a 4-slot VLIW, and on a 2-wide static superscalar? What does a dynamic superscalar add when a load misses? | Fixed-width packets against varying issue. | VLIW: $6 / 2 = 3$ cycles; $3 \times 4 = 12$ slots, $12 - 6 = 6$ nops in the code. 2-wide superscalar: 3 cycles, no nops in the code (the hardware issues what it can). Dynamic: on a miss it keeps executing independent instructions out of order; the static ones stall. |

## Diagrams (8)

`l42-speculation-components` (s3, s4), `l42-tomasulo-rob` (s5, s8, s11), `l42-rob-entry` (s7), `l42-four-steps` (s9), `l42-rob-snapshots` (s17, s18), `l42-mispredict-flush` (s19), `l42-dual-issue-pipeline` (s24), `l42-static-dual-issue` (s26). The flavours of slides 22 and 23 are a Markdown table (brief: "as a table"). Hues, said once: green = ready (Done Y), amber = executing, red = flushed, blue = the head of the ROB.

## Quick Revision `l42-rev-speculation`

- Card 1 "Speculation": three parts ==dynamic branch prediction==, ==speculation with undo==, ==dynamic scheduling==; new step ==commit==.
- Card 2 "ROB entry": ==instruction type==, ==destination==, ==value==, ==ready==; operands come from the ROB between ==completion== and ==commit==; misprediction: ==flush entries after the branch==.
- Card 3 "Memory and exceptions": memory written only when a store is at the ==head==; a load waits while an earlier store has the ==same address== or an ==unknown address==; exceptions recognised at ==commit==.
- Card 4 "Multiple issue" (table): static superscalar ==varying, in order==; dynamic superscalar ==varying, out of order==; VLIW ==fixed, compiler==; IPC = ==1 / CPI==.

## Terms to curate (about 16)

hardware speculation; instruction commit (commit; graduation); reorder buffer (ROB); destination field; value field; ready field (Done?); dispatch; data flow execution; memory alias; multiple issue; superscalar (statically scheduled; dynamically scheduled); VLIW (very long instruction word); issue packet; IPC (instructions per clock); vector processing. Do not curate: speculation, in-order commit, precise interrupt (part18); reservation station, CDB (part17).

## Links within page B

`l25-two-bit-predictor`, `l25-correlating-predictors`, `l37a-instruction-level-parallelism-i`, `l37b-tomasulo-organization`, `l37b-three-stages`, `l37c-register-renaming`, `l37c-precise-interrupts`.

## Slide issues to report (not in the brief)

- L42-10 writes `ADDD F0 F4 F9`; the snapshots (L42-14 to 18) use `ADDD F0,F4,F6`.
- L42-17 and 18: the Done column shows "Ex" for ROB6 with no definition on the slides.
- L42-2: the outline lists "increasing instruction bandwidth", "register renaming vs. reorder buffer" and "value prediction", which no slide of this deck covers.
- L42-24 pairs 1 FP + 1 other; L42-26's datapath pairs 1 ALU/branch + 1 load/store.
- The snapshots imply the first load is slower than the second (ROB1 not done when ROB5 is), but no latency is stated; the widget's equal load latencies give a different completion order.
