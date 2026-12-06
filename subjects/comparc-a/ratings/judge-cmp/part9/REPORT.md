# Judge report: part9 (L18 Pipelined Architecture, slides 1 to 32), version A against version B

Scored with `RUBRIC.md` v3.3 against `EXPLANATION_SPEC.md` v3, the student's model explanation (four screenshots), `ASSIGNMENT.md` and all 32 slide images with `SLIDES.md`.

## 0. What was done

- Read: the model README and its four screenshots, the rubric, the standard (all 813 lines), the judge brief, the assignment, the slide text, every slide image L18-1 to L18-32, and both candidates in full (A 1009 lines, B 991 lines).
- Rendered all 28 drawings with `qlmanage` into `render/A/` and `render/B/` and read every figure note beside its own drawing (section 5).
- Recomputed every number both versions state with a script (section 1.3). No arithmetic result is wrong in either version. One count in A is wrong (A line 407).
- Ran the path check, claim check and repeat scan for every teaching section, the redo test on two examples per version, and the ten-sentence delete test on the largest section of each version (Pipeline Hazards). For the other sections the thin spots and repeats are listed, without a ten-sentence sample.
- Each version has five teaching `##` sections and one Quick Revision. The chapter opener (slides 1 and 2) is read with the first teaching section.
- Result in one line: **no section of either version passes; B scores higher in all five teaching sections; A's hazards section is capped at 5.0 for a wrong count.**

## 1. Findings that hold for both versions

### 1.1 Source points (judge's list) and how each version covers them

"explained" = present with a reason, instance, consequence or contrast. "restated" = present in slide words with nothing added. "token absent" = the idea is taught but the slide's own words cannot be found.

| Slide | Source point | A | B |
| :- | :- | :- | :- |
| 2 | Agenda: pipelined architecture, instructions overlapped, datapath design, hazards, control design | explained (as a roadmap, agenda not named) | explained ("The agenda slide lists four topics") |
| 3 | "Start work ASAP!! Do not waste time!" | token absent, idea present | token absent, idea present |
| 3 | Not pipelined timeline, 6 PM to 2 AM | explained | explained |
| 3 | 30 min each task: wash, dry, fold, store | explained | explained |
| 3 | "separate tasks use separate hardware and so can be overlapped" | explained | explained, quoted |
| 3 | Pipelined timeline (ends 9:30 PM) | explained, computed | explained, computed |
| 4 | Three `lw`, single cycle 8 ns each | explained | explained |
| 4 | 2 ns memory and ALU, 1 ns register; clocks 8 ns and 2 ns | explained | explained |
| 4 | Pipelined drawing: 2 ns shifts, 1 ns "Reg" boxes in half slots | explained | explained |
| 4 | Box labels "Instruction fetch", "Reg", "ALU", "Data access" | mapped only in the figure note ("labelled R") | mapped in the text, line 43 |
| 4 | "Multiple instructions are overlapped in execution" | explained | explained |
| 5 | Latency not reduced, throughput increased | explained | explained, quoted |
| 5 | Rate limited by longest stage | explained | explained, quoted |
| 5 | Potential speedup = number of stages | explained | explained |
| 5 | Unbalanced stage lengths reduce speedup | explained | explained, quoted |
| 6 | Four MIPS properties, each with its "so" bullet | explained ("similar for fetch and decode" only half said) | explained |
| 6 | Formats R, I, J with fields | explained, widths summed | explained, widths summed, fields named |
| 7 | Three hazard definitions | explained | explained |
| 7 | "we first briefly examine these potential hazards individually" | explained in the opener | explained, line 235 |
| 8 | Definition; one memory, one read port; four `lw`; "Hazard if single memory" | explained ("read port" not explained) | explained |
| 8 | "MIPS was designed to be pipelined: structural hazards are easy to avoid!" | explained | explained, quoted |
| 9 | Definition; Solution 1 stall; bubble; 4 ns and 2 ns; "computed in ID stage with added hardware (later...)" | explained, conflict named | explained, conflict named |
| 10 | Predict; "branch-not-taken"; success panel; failure panel with five bubbles and `or`; "undo (=flush) lw" | explained | explained |
| 11 | Delayed branch; compiler's job; "MIPS does this"; "(delayed branch slot)"; drawing | explained | explained, quoted |
| 12 | Definition; "Forward data if possible" | explained, hedge kept | explained, hedge kept |
| 12 | Notation: shade = use, left = write, right = read; the five boxes of `add` | explained, all five boxes in a table | rule explained, only WB and ID told; IF, EX, MEM boxes not told |
| 12 | Red line (back in time), green line (in time) | explained | explained |
| 13 | "Forwarding may not be enough"; "R-type instruction following a load"; load-use data hazard; "Without a stall it is impossible" | explained; "R-type" token absent | explained, all tokens |
| 14 | "With a one-stage stall, forwarding can get the data to the sub instruction in time"; bubbles | explained | explained, quoted |
| 15 | "(Software Solution)"; code; "Data hazard"; "Reordered code"; "Interchanged" | explained; "Software Solution" token absent | explained, all tokens; reordered code only inside a sentence |
| 16 | "We now move to actually building a pipelined datapath" | explained | explained |
| 16 | Five steps with their names | restated as a list in slide words (lines 666 to 670) | explained in the first section, referred to here by stage name |
| 16 | Single cycle: all 5 steps in one cycle, dedicated hardware | explained, with multicycle contrast | explained, with multicycle contrast |
| 16, 19 | "What happens if we break the execution into multiple cycles, but keep the extra hardware?" | answered, question not quoted | explained, quoted |
| 17 | Datapath with control cut by blue lines into IF, ID, EX, MEM, WB | explained | explained, as a table of units per stage |
| 17 | Red circle on the PCSrc multiplexer, arrow to IF | explained | explained |
| 17 | Control signal names (RegWrite, RegDst, ALUOp, MemRead, MemWrite) | named only for ALUSrc, MemtoReg, PCSrc; left to the second half | the same |
| 18 | Block form; short labels | explained, label table | explained, fuller label table |
| 18 | Stage names under the drawing ("Execute/ Address Calc.") | token absent | explained |
| 19 | "We may be able to start executing a new instruction at each clock cycle" | explained as "Aims for 1 new instruction every cycle" | explained, quoted with "may" |
| 19 | "we shall need extra registers to hold data between cycles" | explained | explained |
| 20 | Four registers, "wide enough to hold data coming in", 64, 128, 97, 64 bits | explained, derived | explained, derived, with why each field is needed |
| 21 | Red right-to-left paths; "Only data flowing right to left may cause hazard..., why?" | explained (own sentences drop "may") | explained, hedge kept |
| 22 to 26 | Load, one stage per slide, with shading; "Wrong register number" | explained, one step per slide, which half is shaded told per step | explained, one step per slide, shading rule told once |
| 27 | Corrected datapath for load (wire through the three registers) | explained | explained |
| 28 to 30 | Store in EX, MEM, WB | explained | explained |
| 31 | "Write register number comes from another later instruction!" | explained | explained, quoted |
| 32 | "also passed through ID/EX, EX/MEM and MEM/WB registers, which are now wider by 5 bits"; 64, 133, 102, 69 | explained, derived | explained, quoted, derived |

No source point is missing in either version, so the 6.0 cap for a missing point is not applied anywhere.

**The conflict (branch decided in ID on slides 9 to 11, in MEM on the datapath of slides 17 to 32).** Both versions follow ID for slides 9 to 11 and MEM for the datapath, and both name the other one.

- A, line 243: "The basic pipelined datapath built later in this chapter ([Slide 17](#slide:L18-17)) still decides branches in MEM." A, line 749: "The branch target updates `PC` only when the branch reaches `MEM`, after younger instructions have already entered `IF`, `ID`, and `EX`."
- B, line 277: "The datapath that slides 17 to 32 build has no such hardware: on it, the branch decision is made in MEM". B, line 742: "A `beq` fetched in cycle 1 is in MEM in cycle 4, so its decision reaches the PC only after the instructions of cycles 2, 3 and 4 have been fetched."
- Neither writes the number "3 cycles" for the MEM case. Both imply it (three instructions). Listed as a thin spot for both, no cap.

### 1.2 Path check (both versions carry the same eight questions)

**Branches and exits.**

| Id | Branch or exit | Fired by the text | Fired by a question |
| :- | :- | :- | :- |
| T1 | Pipeline time and speedup (no branch) | Slide 4 example, 1003 loads | Question 1 (same path) |
| C1 | Stall on a branch | Slide 9 | Question 3 (a) |
| C2 | Predict not taken, guess right | Slide 10 top | Question 3 (b), 10th iteration |
| C3 | Predict not taken, guess wrong, flush | Slide 10 bottom | Question 3 (b), 9 iterations |
| C4 | Delayed branch, slot filled | Slide 11 | Question 3 (c) |
| C5 | Delayed branch, slot filled with `nop` | named only | not fired |
| D1 | ALU result used by the next instruction: forward | Slide 12 | Questions 4 and 5 |
| D2 | Loaded value used by the next instruction: one stall | Slides 13, 14, 15 | Questions 4 and 5 |
| D3 | Loaded value used two or more instructions later: none | Slide 15 (line 4) | Question 5 |
| D4 | Reordering is legal | Slide 15 | Question 5 (a load moved past a store) |
| D5 | Reordering is not legal | not fired | not fired |
| S1 | One memory: clash of IF and MEM | Slide 8 | Question 2 (a) to (c) |
| S2 | One memory, no data access: no clash | not in the text | Question 2 (d) |
| W1 | Register width = sum of fields | Slide 20 | Question 7 (Check) |
| W2 | Width + 5 | Slide 32 | Question 7 (Check) |
| R1 | Stage trace: a value used later | Load, slides 22 to 26 | Question 7 |
| R2 | Stage trace: a value carried and never used | Store WB, slide 30 | Question 7 |
| R3 | Write register taken from the wrong instruction | Slides 26, 31 | Question 8 |

**Paths.**

| Block | Path or argument | New against the rows above |
| :- | :- | :- |
| Slide 4 example and the 1003 loads | T1 | first row |
| Question 1 (unequal stages, 250 to 150 ps) | T1 again: sum, maximum, latency, time for N, balanced redesign | **nothing new**: other numbers, same steps in the same order |
| Question 2 (`addm`), conceptual | why a memory operand needs the ALU after MEM | the text gives only the conclusion in one clause; the chain is new |
| Question 3 (one memory, four loads) | S1, S1, S1, then S2 | stall counting with a priority rule; S2 |
| Question 4 (loop of 10 iterations) | C1 x 10; C3 x 9 + C2; C4 | counts over many branches |
| Question 5 (four-instruction chain) | D2, D1, D1 | a stall followed by two forwards, full stage table |
| Question 6 (seven instructions) | D2, D1, D2, D1, then D4 | two stalls, a load moved past a store |
| Question 7 (store register contents) | R1, R2, W1, W2 | unused values, a branch target that nobody uses |
| Question 8 (victim register) | R3 | the wrong register named by number |

- **Replay:** Question 1 follows the worked path with other numbers in both versions. This is the anchor at 7 of criterion C ("a question follows the same path as a worked example with other numbers"). The numbers differ, so the hard limit on C and F for a replay with the same numbers is not triggered.
- **Never fired with numbers:** C5 (`nop` in the slot) and D5 (a reordering that is not allowed), in both versions. Neither sits in a steps card, so no limit, but both are listed as thin spots.
- The section "Building the Pipelined Datapath" has no question in either version, although it teaches a procedure (the register widths).

### 1.3 Recomputation (script, every number of both versions)

| Quantity | Recomputed | A | B |
| :- | :- | :- | :- |
| Laundry: one after another | 4 x 4 x 30 = 480 min = 8 h | right | right |
| Laundry: pipelined | 120 + 3 x 30 = 210 min; 7 slots x 30 = 210 | right | right |
| Single-cycle clock | 2 + 1 + 2 + 2 + 1 = 8 ns | right | right |
| Pipeline clock | max = 2 ns | right | right |
| Three loads | 24 ns and 10 + 2 x 2 = 14 ns | right | right |
| Speedup for three loads | 24 / 14 = 1.714 | 1.71, written with "about" | 1.71, "to two decimals" |
| Balanced stages | 8 / 5 = 1.6 ns; limit 5 | right | right |
| 1003 loads | 8024 ns; 10 + 2004 = 2014 ns; 3.984 | 3.98, "about" | 3.98, written with "=" |
| Question 1 | 1000 ps; 250 ps; 1250 ps; 4000 and 2000, 2.00; 1 000 000 and 251 000, 3.984; 200 ps, 5 | right | right; "= 3.98" with "="; the "4" in the Answer is never computed |
| B pitfall | 24 / 5 = 4.8 ns | not used | right |
| Formats | 32, 32, 32 bits | right | right |
| `addm` | 100 + 8 = 108; 3 + 5 = 8; second EX in cycle 5 clashes with the instruction fetched in cycle 3 | right | right |
| Slide 15 | 5 + 3 + 1 = 9 cycles; 8 cycles | right | right |
| Question 3 (one memory) | fetches in cycles 1, 2, 3, 7; WB in 11; 8 with two memories | right | right |
| Question 4 (loop) | 51 instructions; 55; 65; 64; 55 | right, cross-check 61, 65, 60, 64, 51, 55 right | right |
| Question 5 (chain) | 9 cycles; stage table simulated | right | right |
| Question 6 (seven) | 13, 11, saves 2 | right | right |
| Widths | 64, 128, 97, 64; then 64, 133, 102, 69 | right | right |
| Load trace | 0x0040 0004; 1020; 55 | right | right |
| Store trace | 1024 | right | right |
| Question 7 | 0x0040 000C; 420; 80 = 0x50; 0x0040 005C; Zero 0 | right | right |
| Question 8 | cycle 5; `and`; `rt` = `$s2` = 18; `$t0` = 8 | right | right |

**Numbers that failed:** one count, A line 407 (section 2.3). No other number fails in A, none in B.

**Checks by the fail test.** Good in both: Slide 4 read off the axis (start plus length); widths against the slide's printed values; Question 8 by reading the five stages backward. Weak in both: Question 1 "slot count" is the formula regrouped. Better in A: Question 4 (the fetch cycle of the trailing `add` counted iteration by iteration, a real second route). Better in B: Question 1 part (a) (idle parts removed from 1250 ps give 1000 ps), Question 3 part (a) (tied to the 6 to 8 ns slot of slide 8), the load trace (B has a check, A has none).

## 2. Version A

### 2.1 A: The Pipelining Idea (opener, slides 1 to 5)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A. Idea first | 9 | Problem, laundry case in numbers, then the processor. "Suppose you have four loads of laundry, labelled A, B, C, and D." Slip: "Notice one surprise in step 4" stands after **Answer.** and the widget. | Move the surprise before **Check.** |
| B. Worked numbers | 8 | All labels present. But Given has three rows and step 1 adds five: "Add all five unit delays along the `lw` path: $2 + 1 + 2 + 2 + 1$", so the reader maps addends to units alone. Step 4 holds two results (10 ns and 14 ns). Question check "Slot count for $N = 4$: $5 + 3 = 8$ slots" is the step's formula regrouped. | A five-row Given (stage, unit, delay); split step 4 |
| C. Reasons, new questions | 7 | Steps carry reasons ("because one shared clock advances every stage together"). The only question reruns the worked path with other numbers: "Balanced stage delay: $1000\text{ ps} / 5$" against the text's "each stage would take $8\text{ ns} / 5 = 1.6\text{ ns}$". | Change the question's path |
| D. Source points | 8 | All points present. "[Slide 5] states the first rule: pipelining does not reduce the latency of a single task; it increases the throughput of the entire workload." is the slide's wording first, the instance follows. Slide 4's box labels are mapped only in the figure note. | Plain words first; map "Reg" and "Data access" in the text |
| E. Language | 7 (limit) | Terms before their definition in four places of this section: "running without stalls" (line 103), "and there are no stalls" (line 109), "Ignore pipeline register overhead and stalls" (line 116). Stall is defined at line 217, pipeline register at line 709. "ps" is never spelled out; "the 4 fill cycles" is not explained. | Say "with nothing held up" and "ignore the delay of the registers between stages" |
| F. Economy | 8 (limit) | Two repeats: "single-instruction latency rose from $8\text{ ns}$ to $10\text{ ns}$" (line 93) six lines after "a single `lw` takes $8\text{ ns}$ ... yet it takes $5 \times 2 = 10\text{ ns}$" (line 87); "To carry away from this section: the slowest stage sets the pipeline clock cycle time" says line 95 again. | Keep one of each |
| G. Figures | 9 | Both notes match their drawings and give something to find: "Find `lw $3, 300($0)` in the bottom panel: it starts at 4 ns and ends at 14 ns". The keyidea stands before the figure it speaks of. | Nothing needed for 9 |

- **Claims.** "Overlapping works here only because separate tasks use separate hardware": holds (slide 3). "Pipelining does not make one task finish faster": holds (row A, both panels). "That limit holds only when all 5 stages have equal delay, there are many instructions, and there are no stalls": holds. "the clock period cannot change from stage to stage": holds. Opener, line 3: "The [multicycle datapath] shortens the clock period by sharing one memory and one ALU across multiple cycles": the cause is wrong (the clock is shorter because each cycle does one step); it speaks of an earlier lecture, so it is a wording stop, no cap.
- **Cold-read stops.** Line 45 (five stages in one sentence with five brackets); lines 103, 109, 116 (stalls); line 116 (ps, pipeline register overhead); line 159 (fill cycles).
- **Thin spots.** Why the two 1 ns steps sit in different halves of their slots is drawn but never said.
- **Score.** Before limits: (9 + 8 + 7 + 8 + 7 + 8 + 9) / 7 = **8.0**. Limits: E at most 7 (already 7), F at most 8 (already 8). No cap. After: **8.0**.
- **Verdict: not a pass.** Blocked by C (7), E (7) and the total.

### 2.2 A: Why MIPS Is Easy to Pipeline (slide 6)

Criterion B (no numerical example) and criterion G (no figure) do not apply and are left out of the average.

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 8 | The problem is one sentence: "Pipelining works smoothly only when every instruction fits neatly into the same small sequence of stages." What goes wrong without the four properties comes last and in one clause. | Open with the contrast case |
| C | 9 | Each row has a "Why it helps the pipeline" cell. The conceptual solution has a chain with numbers and a "Common wrong answer". | Nothing needed for 9 |
| D | 8 | All four points and the formats are present with an instance. "Each data word sits at one aligned memory address" explains "aligned" with the same word. "So fetch and decode stages are similar" is told for fetch only. | Say what aligned means (address divisible by 4) |
| E | 8 | `op`, `rs`, `rt`, `rd`, `shamt`, `funct` get no reminder beyond "Source fields `rs` and `rt`". Table cells run to 30 words. | One sentence on what the fields are |
| F | 9 | One stray sentence: "MIPS was designed from the start to be pipelined." It is slide 8's point, told again at line 237. | Cut here |

- **Claims.** "the next address is always `PC + 4` during fetch": holds for the fetch stage. "`add` never touches data memory": holds. All four table rows hold against slide 6.
- **Path.** The question asks for a chain the text has only named ("would need extra or repeated stages"): accepted as new.
- **Score.** (8 + 9 + 8 + 8 + 9) / 5 = **8.4**. No limit, no cap. After: **8.4**.
- **Verdict: not a pass** (total below 9.0).

### 2.3 A: Pipeline Hazards (slides 7 to 15)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Every subsection opens on the problem: "Programs constantly pass results from one instruction to the next." Forwarding is named only after the timing trace. | Nothing needed for 9 |
| B | 8 | The reorder example has every label. Step 1 packs three findings into one step. Question 5's Given ("Four instructions (`lw`, `add`, `sub`, `sw`) on a 5-stage pipeline with forwarding.") lacks the timing rules its working uses. Question 3's check "adding 3 stalls to the ideal 8 cycles gives $8 + 3 = 11$" reruns part (c). | One finding per line in step 1; rules into Given |
| C | 9 | Reasons at each step: "Moving `add` there is legal for two reasons." Four questions, each on a new path. The `nop` exit is named and never run. | Run the `nop` case once in numbers |
| D | 9 | Strongest telling of slide 12 in either version: a table of all five boxes ("`MEM` / Does not access data memory / Unshaded"). Tokens "R-type" (slide 13) and "Software Solution" (slide 15) are absent. | Add the two tokens |
| E | 8 | Technical words with no plain meaning: "whenever the consumer sits right after the load" (line 392); "classify each pair as load-use or ALU-producer" (line 562); "ALU-to-ALU dependences" (line 353). "read port" is not explained. | Use "the instruction that uses the value" |
| F | 8 (limit) | Two repeats. "Do not assume prediction adds overhead when the guess is right: a right guess never flushes anything, so it costs 0 cycles." says the table row above it again. "To carry away from this section: structural hazards are prevented by separate hardware, and control hazards cost at most 1 cycle here." says lines 237 and 314 again. | Cut both |
| G | 9 | Eight notes, all true to their drawings (section 5). The drawings keep the slide's box labels and half-slot positions. Small mismatches: the reorder drawing shows the held instruction as a late IF (CC 5) while Question 5's table writes "3, 4"; line 219 claims colour meanings for "all" drawings that the later drawings do not keep. | One convention for a held instruction |

- **Wrong number (cap).** Line 407, step 1 of the reorder example: "`sw $t0, 4($t1)` uses `$t0` two instructions after `lw $t0`, so it causes 0 stalls." In the listing above it, `lw $t0` is line 1 and `sw $t0` is line 4: three instructions after. The section's own step 3 (line 418) uses the same words for a distance of two: "Now `$t0` is used two instructions after `lw $t0`" (line 1 to line 3 of the reordered code). One of the two sentences is false under any one reading of "two instructions after". The conclusion (0 stalls) is right; the count is wrong. Repair: "three instructions after".
- **Other claims.** "it loses 1 clock cycle on every branch, whether the branch is taken or not taken": holds under the ID assumption stated in the paragraph before. "a right guess never flushes anything": holds (table). "each branch costs at most 1 cycle here": holds, "here" limits it. "A load causes a load-use stall only when the **immediately following** instruction uses the loaded register": holds with forwarding, which the box assumes. "the loaded value is already ready when the reader reaches `EX`": true but shown with no numbers (thin spot). Line 219, "In all hazard and datapath diagrams from here on ... blue marks an active hardware unit": not kept by the drawings (the pipeline register bars are blue outlines, green prints widths); a wording stop about the notes' own figures, no cap.
- **Redo test (reorder example).** Original inputs, using only the section: check each instruction after a `lw`; lines 2 and 3 share `$t2`; one stall; $5 + 3 + 1 = 9$. Succeeded. Changed inputs (`lw $t0, 0($t1)`; `sw $t0, 4($t1)`; `lw $t2, 4($t1)`; `sw $t2, 0($t1)`): two load-use pairs, so $5 + 3 + 2 = 10$ cycles; the second load reads the address the first store writes, so it may not move up. The section's step 2 ("write to two distinct addresses") was enough to see that. One stop: testing the distance of `$t0`, the phrase of line 407 did not fit the count I got. A second redo, slide 4 with the register time raised to 2 ns: $2 + 2 + 2 + 2 + 2 = 10$ ns, pipeline clock 2 ns, three loads 30 ns against 14 ns. Succeeded.
- **Delete test, ten sentences by position** (lines 207, 225, 257, 279, 303, 332, 353, 369, 407, 423): all ten carry a fact, a reason, a place or a picture tie. None fails. Line 423 gives a reason (a store needs its data in EX) that belongs in the Method, before step 1.
- **Thin spots.** The second pitfall bullet is not shown in numbers; the `nop` exit is not run; the rule that a store needs its data by EX arrives after the Answer.
- **Cold-read stops.** Lines 219, 353, 392, 407, 423, 562.
- **Score.** Before limits: (9 + 8 + 9 + 9 + 8 + 8 + 9) / 7 = **8.6**. Limit: F at most 8 (already 8). **Cap: wrong number, 5.0.** After: **5.0**.
- **Verdict: not a pass.** Capped. Without the cap it would still miss 9.0.

### 2.4 A: Building the Pipelined Datapath (slides 16 to 21)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | The need for registers is shown on a case before the term: "When instruction 1 moves from `IF` into `ID` on cycle 2, `IF` fetches instruction 2 and overwrites the outputs of Instruction Memory and the `PC + 4` adder." | Nothing needed for 9 |
| B | 9 | Widths: Given, Find, Method, one sum per cell, Check against the slide. "$32 + 1 + 32 + 32 = \mathbf{97}$". | An Answer line would make it 10 |
| C | 8 | The table lists each register's fields but not why a later stage needs them. The section has no question. | A "needed by" column; one question |
| D | 8 | "1. `IF`: Instruction Fetch and PC Increment." and the four lines after it are slide 16 copied with nothing added. Slide 19's "We may be able to start executing a new instruction at each clock cycle" becomes "Aims for 1 new instruction every cycle" with no quote. "Execute/ Address Calc." is absent. | One clause per step; quote slide 19 |
| E | 8 | "internal hardware latches" and "Each functional unit" are not everyday words and are not explained. "has already passed through `ID` one, two, or three cycles earlier" is vague: it is right only if you count from the end of the WB cycle. | Give the cycles (ID in cycle 3, WB in cycle 5) |
| F | 8 (limit) | One repeat: "To carry away from this section: pipeline registers isolate the five stages so five instructions advance side by side." says line 709 again. The five-step list is the stage list of line 45 a second time. | Cut the carry-away line |
| G | 9 | Both notes match. "Count the four wires entering the left side of EX/MEM to confirm its 97-bit width." The text on slide 21's red wires points to the slide; the drawing beside it (pipeline registers) does not colour them. | Colour the two wires in that drawing |

- **Claims.** "So left-to-right data never interferes with an older or younger instruction": holds by the argument given, and for the datapath of slide 20 it needs the condition "once the write register number is carried too" (the bug of the next section is a left-side wire used by a WB instruction); same weakness in B; wording stop, no cap. "Bottom right-to-left wire ...: causes **data hazards**": the slide says "may cause hazard"; the sentence can be read as "is the cause of", so it is a wording stop, no cap. "one, two, or three cycles earlier": two readings, one true (counted from the first cycle in which the new value can be read), listed for repair, no cap.
- **Score.** (9 + 9 + 8 + 8 + 8 + 8 + 9) / 7 = **8.4**. Limit: F at most 8 (already 8). No cap. After: **8.4**.
- **Verdict: not a pass** (total below 9.0).

### 2.5 A: Load and Store, Stage by Stage (slides 22 to 32)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | The bug is met as a question before it is named: "Whose register number is actually arriving on that wire during cycle 5?" | Nothing needed for 9 |
| B | 8 | The load trace collects its result ("should have written **`55`** into register **`$s0`**") but has no **Check.** The store trace has neither a collected line nor a check. In Question 7 one bullet does two operations: "shift `20` left by 2 bits ($20 \times 4 = 80 = \text{0x50}$) and add to `PC + 4`". | A check for the load; one operation per line |
| C | 9 | Steps say why: "because `MEM` needs both". Two questions on new paths (unused values; the victim register). | Nothing needed for 9 |
| D | 9 | One step per slide with its link, and which half of which register is shaded in each: "`IF/ID` is read from its right half." All points of slides 26, 27, 31 and 32 present. | Quote slide 31's sentence |
| E | 8 | "compute the effective address"; "are latched into the left half"; "combinational units like the ALU" (figure note): three technical words with no plain meaning. | Plain words |
| F | 8 (limit) | One repeat: "Every instruction class performs the exact same work in `IF` and `ID`" (line 787), then "A store (`sw`) executes the exact same `IF` and `ID` stages as `lw`" (line 813). | Keep the second as a reference of one clause |
| G | 8 | Three notes match their drawings. The load drawing prints IM and DM, which neither text nor note explains; its shading inside the register bars is too faint to see without zooming; the note uses "combinational". | Explain IM, DM; darken the shading |

- **Claims.** "The bug appears only because pipelining overwrites `IF/ID` on every clock cycle": holds. "Every instruction that does write a register (`lw` and all R-type instructions) needs the pipelined destination register path": holds for the instructions of this lecture. Keyidea "Every value an instruction needs in a later stage ... must travel with that instruction": holds. "holds the instruction fetched in cycle 4, which is currently in `ID`": holds.
- **Score.** (9 + 8 + 9 + 9 + 8 + 8 + 8) / 7 = **8.4**. Limit: F at most 8. No cap. After: **8.4**.
- **Verdict: not a pass** (total below 9.0).

### 2.6 A: Quick Revision

**Recap line.** Recall: every cloze is a fact the chapter taught (clocks, 10 ns latency, 24 and 14 ns, speedup limit 4, the four hazard rows, the three new widths, the 5-bit number); nothing new. Correctness: every value right (8 ns, 2 ns, 10 ns, 24 ns, 14 ns, 1.71, 4, "$1$ / $0$ or $1$ / $0$", 133, 102, 69). Links: each lands on the section that teaches it (the control row points at the delayed-branch subsection, which holds the comparison table). **Verdict: pass.**

### 2.7 A: table

| Section | Score after caps | Lowest criterion | Caps | Result |
| :- | :-: | :- | :- | :- |
| The Pipelining Idea | 8.0 | C 7, E 7 | none (limits on E and F) | not a pass |
| Why MIPS Is Easy to Pipeline | 8.4 | A, D, E at 8 | none | not a pass |
| Pipeline Hazards | 5.0 (8.6 before) | B, E, F at 8 | wrong number, line 407 | not a pass |
| Building the Pipelined Datapath | 8.4 | C, D, E, F at 8 | none | not a pass |
| Load and Store, Stage by Stage | 8.4 | B, E, F, G at 8 | none | not a pass |
| Quick Revision | recap: pass | | | pass |

## 3. Version B

### 3.1 B: The Pipelining Idea (opener, slides 1 to 5)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Opens on a question the section then answers: "Keep one question in mind through this section: when work overlaps, what exactly gets faster?" Formula after the numbers, pitfall after the cases. | Nothing needed for 9 |
| B | 8 | Five-row Given names the unit of every stage; one result per step. But "Speedup: $8024 / 2014 = 3.98$." and "$1\,000\,000 / 251\,000 = \mathbf{3.98}$" put a rounded value behind "=", and the Answer's "the speedup limit rises from 4 to **5**" uses a 4 that the solution never computes. | "about 3.98"; add $1000 / 250 = 4$ |
| C | 7 | Steps give reasons: "The load sets the clock because it is the instruction that uses all five units." The only question reruns the worked path with other numbers (same question as A). | Change the question's path |
| D | 9 | Slide tokens mapped in the text: "Slide 4 labels the boxes by the hardware they use instead: "Instruction fetch", "Reg", "ALU", "Data access" and "Reg"." Every point of slide 5 has an instance in numbers. | Quote the slogan of slide 3 |
| E | 9 | Everything defined at first use: "(1 ps is 0.001 ns)"; "The speedup is the old time divided by the new time". Short sentences, friendly turns ("Think of it like this:"). | Nothing needed for 9 |
| F | 8 (limit) | Two repeats: "one `lw` takes 8 ns on the single-cycle processor and 10 ns on the pipeline" (line 92) after "one load on its own takes longer in it: 10 ns against 8 ns" (line 74); the closing "The slowest stage sets the clock, and the number of stages sets only the best case for the speedup." says lines 94 and 96 again. | Keep one of each |
| G | 9 | Notes give a real thing to find: "Find the column where all four colours are in use at the same time: from 7:30 pm to 8 pm, A is being stored while D is being washed." The widget line does not give its result away. | Nothing needed for 9 |

- **Claims.** "Pipelining does not make one load faster": holds. "Once all four machines are busy, one load finishes every 30 minutes": holds (8:00, 8:30, 9:00, 9:30). "throughput grew by $8 / 2 = 4$ times": holds once every stage is full, and the sentence says so. "That needs equal stages and a long program": holds. "it stays below 4 because the first load still needs its full 10 ns": holds.
- **Redo test (slide 4 example).** Original inputs: followed step by step; 8 ns, 2 ns, 24 ns, 14 ns. Changed input, register time 2 ns: $2 + 2 + 2 + 2 + 2 = 10$ ns single cycle, pipeline clock still 2 ns, three loads 30 ns against 14 ns. Succeeded from the section alone.
- **Cold-read stops.** Lines 102 and 160 ("= 3.98"); line 176 (the 4).
- **Score.** (9 + 8 + 7 + 9 + 9 + 8 + 9) / 7 = **8.4**. Limit: F at most 8. No cap. After: **8.4**.
- **Verdict: not a pass.** Blocked by C (7) and the total.

### 3.2 B: Why MIPS Is Easy to Pipeline (slide 6)

Criteria B and G do not apply (no numerical example, no figure) and are left out.

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 8 | Opens plainly ("A pipeline works best when every instruction goes through the same stages in the same order.") but the case without the four features is one closing clause. | Open with the contrast case |
| C | 9 | The solution adds what the text does not have: "Using EX twice clashes with other instructions. Say `addm` is fetched in cycle 1. Its second EX falls in cycle 5." and the way MIPS does the same work with `lw` then `add`. | Nothing needed for 9 |
| D | 9 | Each point in plain words with the slide's "so" and an instance: "A word starts at an address divisible by 4, so it sits inside one memory word." "16 bit address or constant" adds "or constant" to the slide without saying so. | Mark the addition |
| E | 9 | Field names explained before the table uses them: "`rs` and `rt` are the numbers of the registers an instruction reads, and `rd` is the register an R-type instruction writes." | Nothing needed for 9 |
| F | 8 (limit) | One repeat: "These four features let every MIPS instruction pass through the same five stages in the same order." is the opening sentence again. | Cut |

- **Claims.** "IF does the same work for every instruction": holds. "These four features let every MIPS instruction pass through the same five stages": holds for the instruction set as the slides treat it. Solution step 5 (clash in cycle 5): recomputed, right.
- **Score.** (8 + 9 + 9 + 9 + 8) / 5 = **8.6**. Limit: F at most 8. No cap. After: **8.6**.
- **Verdict: not a pass** (total below 9.0).

### 3.3 B: Pipeline Hazards (slides 7 to 15)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | Problem first in every part: "The laundry never had to wait, but instructions sometimes do." Slip: in the forwarding part the slide's definition ("**instruction needs data from the result of a previous instruction still executing in pipeline**") comes before the case. | Move the quote after the trace |
| B | 9 | One result per step: "4. **Cycles, original order.** Four instructions and one stall: $4 + 4 + 1 = \mathbf{9}$ cycles." Two check lines, each by another route. Solutions carry their own rules in Given and narrate the first two rows. | An Answer line for the flow example |
| C | 9 | Reasons the other version does not give: "A flush is safe here because the flushed `lw` has only been fetched. It writes nothing until its MEM and WB stages". Four questions on new paths. The `nop` exit is given a cost ("a `nop` in the slot costs 1") but never run. | Run the `nop` case once |
| D | 9 | Slide tokens and hedges kept: "The slide's example uses an R-type instruction; slide 15 shows the same hazard with a store." Gap: slide 12's top drawing is told for two boxes only (WB of `add`, ID of `sub`); the fully shaded EX, the unshaded MEM and the half-shaded IF are not told. | One sentence per box |
| E | 9 | Plain and exact: "one read port, which means the memory can deliver one word per cycle"; "cycle $c$ ends at $2c$ ns" ties cycles to the slide's nanoseconds once. One stop: "because the datapath picks it up there" (line 407). | Say "the value must be in the store's ID/EX register by then" |
| F | 8 (limit) | One repeat: the closing box "The hazards of this lecture in one line each" says lines 259 and 333 again ("A branch costs at most one cycle when it is decided in ID."). | Keep only what the flow has not said in that form |
| G | 9 | Eight notes, all true to their drawings, each with a thing to find: "Count the cycles in each panel: `sub` leaves WB in cycle 6 at the top and in cycle 7 at the bottom." Mismatches: the forwarding drawing leaves the IF boxes unshaded although the text's rule is "a box is shaded when its unit is in use"; line 239 claims its three conventions for "every figure of this chapter". | Shade IF; write "every timing figure" |

- **Claims.** "every branch costs one extra cycle, whether it is taken or not": holds under the ID assumption stated two sentences earlier. "Then IF and MEM never compete": holds. "a branch costs at most one cycle with any of the three": holds (table). "It can go forward in time or straight down, never back in time": holds. "A stall is needed only when the value comes out of MEM and the very next instruction needs it in EX": holds with forwarding, the subject of the box. "Line 4 uses `$t0` three instructions after line 1 loads it": holds. "Three conventions hold in every figure of this chapter": not kept by the datapath drawings (no time axis) and the load drawing (time runs downward); a wording stop about the notes' own figures, no cap. Line 621 ("Now test every use of a loaded register") then lists the uses of `$t2` and `$t4` and leaves out the two uses of `$t1`: listed for repair.
- **Redo test (reorder example).** Original inputs: the two Method rules give the hazard at lines 2 and 3 and $4 + 4 + 1 = 9$. Succeeded. Changed inputs (the same four instructions in the order load, store, load, store, as in 2.3): the second Method rule ("a store whose data register was loaded by the instruction just before it is a load-use hazard too") gives two stalls, $4 + 4 + 2 = 10$; step 2's test ("write different addresses ... neither writes a register") shows the second load may not pass the first store, because it reads the address that store writes. Succeeded with no stop.
- **Delete test, ten sentences by position** (lines 225, 247, 267, 293, 311, 333, 349, 371, 403, 409): all ten carry a fact, a reason, a place or a checkpoint. None fails.
- **Thin spots.** The `nop` exit is not run; slide 12's boxes; the reordered code is given only inside a sentence (line 411), so the reader cannot lay it beside the slide's listing.
- **Cold-read stops.** Lines 239, 407, 411.
- **Score.** (9 + 9 + 9 + 9 + 9 + 8 + 9) / 7 = **8.9**. Limit: F at most 8. No cap. After: **8.9**.
- **Verdict: not a pass.** No criterion is below 8; the total misses 9.0 by 0.1.

### 3.4 B: Building the Pipelined Datapath (slides 16 to 21)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | "When a new instruction starts every cycle, the unit on your left is already working for the next instruction." Then a case (`lw` in ID and EX), then the term. | Nothing needed for 9 |
| B | 9 | Given, a field table, Find, Method, one sum per cell, and a check that says what it would catch: "A dropped field, or one counted twice, would change one of them." | An Answer line |
| C | 9 | Every field has its reason in the column "Why a later stage needs them" ("MEM needs the target and Zero for a branch, the ALU result as an address, read data 2 as store data"). Slide 21 is argued with cycle numbers. The section has no question. | One question (a width on a changed datapath) |
| D | 9 | Hedges kept and explained: "The slide says "may cause hazard": a right-to-left value causes a hazard only when a younger instruction needs it". Slide 17 told as a table of units per stage, with the point that the register file sits in ID but is written in WB. | Place RegDst and ALU control in their stages |
| E | 9 | Every short label of slide 18 defined, with what it does ("`<<2` / shift left by 2, which multiplies the offset by 4"). One loose phrase: "the instruction memory is now reading the next instruction" (in cycle 3 it reads the one after that). | "a later instruction" |
| F | 8 (limit) | One repeat: the closing paragraph "The pipelined datapath is the single-cycle datapath cut into five stages, with a pipeline register at each cut. Only the two paths that run right to left can bring a value to the wrong instruction." says lines 697 and 737 again. | Cut |
| G | 9 | Notes true to the drawings. The five-stage note names "the multiplexer PCSrc" where the drawing prints "M". | Label the multiplexer |

- **Claims.** "Such a value always travels with its own instruction, so it always meets the right one" and "Only the two paths that run right to left can bring a value to the wrong instruction": the slide's own claim; on the datapath of slide 20 it needs the condition "once the write register number is carried too" (the next section shows a left-side wire feeding a WB write). Same weakness as A; wording stop, no cap. "it read the old `$s0` two cycles too early": holds (ID in cycle 3, WB in cycle 5). "only after the instructions of cycles 2, 3 and 4 have been fetched": holds.
- **Score.** (9 + 9 + 9 + 9 + 9 + 8 + 9) / 7 = **8.9**. Limit: F at most 8. No cap. After: **8.9**.
- **Verdict: not a pass.** No criterion below 8; the total misses 9.0 by 0.1.

### 3.5 B: Load and Store, Stage by Stage (slides 22 to 32)

| Criterion | Score | Reason, with evidence | Smallest change |
| :- | :-: | :- | :- |
| A | 9 | The bug grows out of the trace: "Step 5 wrote 55 into "the register whose number is on the write register input". [Slide 26] asks where that number comes from, and the answer shows a bug." | Nothing needed for 9 |
| B | 9 | Load trace with Given, Find, steps, collected result and a check that could fail: "Each value a stage uses was written into the pipeline register on its left one cycle earlier." Question 7 computes the ALU result, the offset and the target on three lines. | A Method line for the load trace |
| C | 9 | Reasons with numbers: "that instruction was fetched $4 - 1 = 3$ cycles later: it is the third instruction after the load, now in ID." Two questions on new paths. | Nothing needed for 9 |
| D | 9 | Each slide linked with its title; slide wording quoted: "**Destination register number is also passed through ID/EX, EX/MEM and MEM/WB registers, which are now wider by 5 bits**". Which half of which register is shaded is left to the rule and the drawing, not told per slide. | One clause per step on the shaded halves |
| E | 9 | Plain throughout: "So `$s0` should become 55, written in cycle 5." | Nothing needed for 9 |
| F | 8 (limit) | One repeat: "A store shares IF and ID with the load, because those two stages are the same for every instruction." (line 806) after line 782. | Reference of one clause |
| G | 8 | Load and corrected-datapath notes match. In the write-register drawing, panel (b), the green wire runs across the top of the three bars with no arrow into any of them, while the text says the slide draws it "along the bottom" and the note says "through `ID/EX`, `EX/MEM` and `MEM/WB`"; a reader cannot see the number being stored. The rotated bar labels sit on the bars. | Redraw (b) like slide 27 |

- **Claims.** "The same wire was correct on the single-cycle datapath": holds. "every instruction that writes a register needs the fix": holds. Keyidea "A value that a later stage needs must be carried in the pipeline registers together with its instruction": holds. "In cycle 5, the number 16 and the data 55 both come out of `MEM/WB`": holds.
- **Score.** (9 + 9 + 9 + 9 + 9 + 8 + 8) / 7 = **8.7**. Limit: F at most 8. No cap. After: **8.7**.
- **Verdict: not a pass** (total below 9.0).

### 3.6 B: Quick Revision

**Recap line.** Recall: every item is taught in the chapter (clocks, latency, the time formula, throughput, potential speedup, limit 4, six hazard rows, widths, the right-to-left rule, the bug, the fix); nothing new. Correctness: every value right (8 ns, 2 ns, 10 ns, 24 ns, 14 ns, $k \times T + (N - 1) \times T$, 4, the cycle costs, 64, 128, 97, 64, then 133, 102, 69; "three instructions after the load" right). Links: each lands on the teaching section. **Verdict: pass.**

### 3.7 B: table

| Section | Score after caps | Lowest criterion | Caps | Result |
| :- | :-: | :- | :- | :- |
| The Pipelining Idea | 8.4 | C 7 | none (limit on F) | not a pass |
| Why MIPS Is Easy to Pipeline | 8.6 | A 8, F 8 | none (limit on F) | not a pass |
| Pipeline Hazards | 8.9 | F 8 | none (limit on F) | not a pass, by 0.1 |
| Building the Pipelined Datapath | 8.9 | F 8 | none (limit on F) | not a pass, by 0.1 |
| Load and Store, Stage by Stage | 8.7 | F 8, G 8 | none (limit on F) | not a pass |
| Quick Revision | recap: pass | | | pass |

## 4. Repeat scan (main ideas, home, views, repeats)

| Idea | A: home; views; repeats | B: home; views; repeats |
| :- | :- | :- |
| One task is not faster, tasks finish more often | line 19 (shown); keyidea (plain), line 39 (mistake), line 87 (`lw`); **repeat** line 93 | line 19 (shown); keyidea (plain), line 74 (`lw`), pitfall (mistake); **repeat** line 92 |
| Slowest stage sets the clock | line 62; formal line 95; **repeat** line 111 | step 2; formal line 94; **repeat** line 121 |
| Time for N instructions | lines 103 to 109; practice Question 1 (replay) | formula box; practice Question 1 (replay) |
| Four MIPS properties | table; question | table; question; **repeat** line 202 |
| Stall costs one cycle per branch | line 245; table 310 (collection) | line 267; table 329 (collection) |
| Predict: 0 or 1 cycle | line 263; table (collection); **repeat** line 286 | bullets; table (collection) |
| Forwarding | lines 330 to 337; pitfall (mistake); Question 5 | lines 343 to 347; pitfall (mistake); Question 5 |
| Load-use stall | lines 361 to 369; pitfall; reorder example; Questions 5, 6 | lines 367 to 371; pitfall; reorder example; Questions 5, 6 |
| Summary of hazards | **repeat** line 443 | **repeat** lines 434 to 436 |
| Pipeline register | lines 707 to 711; **repeat** line 751 | lines 695 to 697; **repeat** line 744 |
| Right to left paths | lines 744 to 749 | lines 737 to 742 |
| IF and ID are the same for every instruction | step titles; line 787; **repeat** line 813 | line 782; **repeat** line 806 |
| Write register bug and fix | lines 791 to 799; line 829 (reference); keyidea (formal) | lines 786 to 794; line 824 (reference); keyidea (formal) |

A: 7 repeats over five sections (two each in the first and third). B: 6 repeats over five sections (two in the first, one in each other). No section of either version reaches three repeats, so F is limited to 8, never to 7.

## 5. Figure notes read against their own drawings

Renders are in `render/A/` and `render/B/`.

| Drawing | A: note against drawing | B: note against drawing |
| :- | :- | :- |
| laundry | True. Dashed lines at 2 AM and 9:30 PM are there; colours as named. | True. The column 7:30 to 8 pm holds all four colours (A store, B fold, C dry, D wash). |
| single-vs-pipelined | True. `lw $3` runs 4 to 14 ns; dashed 2 ns slots around the 1 ns R boxes. | True. Widths 2, 1, 2, 2, 1; ends at 24 and 14 ns; half-empty slots drawn. |
| structural-memory | True. Red column 6 to 8 ns, double arrow; `lw $2` Data access at 8 to 10 ns as the note says. | True. MEM of row 1 and IF of row 4 red in cycle 4; rows 2 and 3 in EX and ID. |
| control-stall | True. Bubble at 4 to 6 ns, red arrow 2 to 6 ns. Flaw in the drawing: the callout arrow runs over the "Data" and "Reg" labels of the first row. | True. Bubble in cycle 3 under the blue ID box; arrow to IF at 6 ns; 4 ns gap. |
| predict-not-taken | True. Green 2 ns and red 4 ns arrows; five bubbles; `or` fetched at 6 ns. | True. Five bubbles; `or` IF at 6 ns. The lower heading sits close to the `lw` row. |
| delayed-branch | True. Fetches at 0, 2, 4 ns; green arrows; "(no bubble)". | True. Arrow from the end of `beq`'s ID at 4 ns to `lw`'s IF. |
| forwarding | True. Half shading on all boxes as the text's table says; red arrow from WB back to EX; green arrow from EX to EX. "straight down" is slightly slanted, as on the slide. | True for the arrows and WB. The IF boxes are unshaded, which does not follow the text's rule ("shaded when its unit is in use") or the slide. |
| load-use | True. Red arrow 8 ns back to 6 ns; bubble row; green arrow into EX at 8 ns. | True. Same; `sub` leaves WB in cycle 6 (top) and cycle 7 (bottom) as the note says. |
| reorder-code | True. Bubble in CC 5, last WB in CC 9 and CC 8. The held fourth instruction is drawn as a late IF, not as "IF, IF". | True. Two grey "wait" cells in cycle 5; green forwarding arrows; last WB in 9 and 8. |
| five-stages | True. Two red right-to-left paths as described. | True, but the note says "multiplexer PCSrc" and the drawing prints "M". |
| pipeline-registers | True. Four wires into EX/MEM with "Z"; widths in green. | True. Thin Zero line; two grey right-to-left wires around the bars. |
| load-stages | True. Shading right for all five panels, but faint; IM and DM are not explained; the note says "combinational". | True. One row per cycle; register file right half in row 2, left half in row 5. |
| write-register-fix | True. Red circle on the direct wire; green wire with an arrow into each register. | True in words; the green wire in panel (b) only crosses the bars at the top, with no arrow into them. |
| corrected-datapath | True. Green bus along the bottom, widths 64, 133, 102, 69; tap after IF/ID. | True. Green dot right of IF/ID; wire through the three bars, over the top, into WN; the note says the drawing is simplified. |

All 28 notes say what the drawing shows, where to start and one thing to find. A's drawings stay closer to the slides (the slide's box labels, half-slot positions, half shading). B's notes give the better things to find.

## 6. Head to head

### 6.1 Scores

| Section | A | B | Better |
| :- | :-: | :-: | :- |
| The Pipelining Idea (slides 1 to 5) | 8.0 | 8.4 | B |
| Why MIPS Is Easy to Pipeline (slide 6) | 8.4 | 8.6 | B, slightly |
| Pipeline Hazards (slides 7 to 15) | 5.0 (8.6 before the cap) | 8.9 | B |
| Building the Pipelined Datapath (slides 16 to 21) | 8.4 | 8.9 | B |
| Load and Store, Stage by Stage (slides 22 to 32) | 8.4 | 8.7 | B, slightly |
| Quick Revision | pass | pass | tie |

Neither part passes: a part passes only when every teaching section passes, and no teaching section of either version does.

### 6.2 Readability: B wins

1. **B explains a word where A only uses it.** B, line 249: "Suppose instructions and data share one memory with one read port, which means the memory can deliver one word per cycle." A, line 225: "A single memory with one read port cannot serve both reads at once." (read port is never explained).
2. **B uses everyday words where A uses jargon.** B, line 386: "A stall is needed only when the value comes out of MEM and the very next instruction needs it in EX." A, line 392: "A load-use stall wastes 1 cycle whenever the consumer sits right after the load." and A, line 562: "classify each pair as load-use or ALU-producer". A also has "internal hardware latches", "effective address", "combinational units".
3. **B defines before use; A does not in the first section.** B's first question, line 124: "(1 ps is 0.001 ns) ... ignore the delay of the registers between stages". A's, line 116: "Ignore pipeline register overhead and stalls." (both terms are defined 100 and 600 lines later). B also fixes one way to read time for the whole chapter (line 241: "Cycle 1 is 0 to 2 ns, cycle 2 is 2 to 4 ns, and in general cycle $c$ ends at $2c$ ns"), so every later sentence gives the cycle and the nanoseconds together.

A's points in readability: code blocks for the reordered code (B puts it inside a sentence), and cleaner drawings.

### 6.3 Correctness: B wins

1. **A has a wrong count, B has the right one.** A, line 407: "`sw $t0, 4($t1)` uses `$t0` two instructions after `lw $t0`". B, line 409: "Line 4 uses `$t0` three instructions after line 1 loads it".
2. **A is vague where B is exact.** A, line 748: "a younger `sub` reading `$s0` has already passed through `ID` one, two, or three cycles earlier." B, line 742: "A `sub` that reads `$s0` and was fetched in cycle 2 was in ID in cycle 3, so it read the old `$s0` two cycles too early."
3. **A drops a hedge that B keeps.** Slide 21: "may cause hazard". A, line 748: "Bottom right-to-left wire (`WB` to Register File in `ID`): causes **data hazards**." B, line 742: "The slide says "may cause hazard": a right-to-left value causes a hazard only when a younger instruction needs it".

Equal: every computed number in both versions is right (section 1.3), and both handle the ID against MEM conflict correctly.

### 6.4 Coverage: B wins slightly

1. **B keeps the slides' own words findable.** B, line 695: "**we may be able to start executing a new instruction at each clock cycle**". A, line 678: "Aims for 1 new instruction every cycle" with no quote.
2. **B covers small tokens A leaves out.** B, line 367: "The slide's example uses an R-type instruction; slide 15 shows the same hazard with a store." B, line 392: "titled a "Software Solution"". B, line 681: "Instruction Fetch, Instruction Decode, Execute/Address Calc., Memory Access and Write Back". None of the three is in A.
3. **B explains fields A only lists.** B, line 709: "MEM needs the target and Zero for a branch, the ALU result as an address, read data 2 as store data". A's width table gives the fields and the sum only.

Where A covers more: slide 12's notation (A, lines 322 to 328, a row for each of the five boxes, including "`MEM` / Does not access data memory / Unshaded"; B tells two boxes) and the shaded halves of slides 22 to 30, told step by step in A.

### 6.5 Every factual or numerical error found

| Version, line | Sentence | What is wrong | Effect |
| :- | :- | :- | :- |
| A, 407 | "`sw $t0, 4($t1)` uses `$t0` two instructions after `lw $t0`" | It is three instructions after (line 4 against line 1); contradicts line 418 | cap 5.0 on Pipeline Hazards |
| A, 748 | "has already passed through `ID` one, two, or three cycles earlier" | True only counted from the cycle after WB; counted from the WB cycle it is two, one or zero | wording stop, no cap |
| A, 748 to 751 | "causes **data hazards**", "the exact source of data and control hazards" | Slide says "may cause hazard" | wording stop, no cap |
| A, 3 | "shortens the clock period by sharing one memory and one ALU across multiple cycles" | Sharing hardware is not why the clock is shorter | earlier lecture, wording stop |
| A, 711 | "written automatically on every clock edge, just like `IR`, `MDR`, `A`, `B`, and `ALUOut`" | `IR` has a write enable in the multicycle design | earlier lecture, wording stop |
| A, 219 | "In all hazard and datapath diagrams from here on ... blue marks an active hardware unit" | Not kept by the pipeline register and reorder drawings | wording stop |
| B, 102 and 160 | "$8024 / 2014 = 3.98$", "$1\,000\,000 / 251\,000 = \mathbf{3.98}$" | 3.984 rounded, written with "=" | exactness, no cap |
| B, 176 | "the speedup limit rises from 4 to **5**" | The 4 is right but never computed in the solution | number with no source |
| B, 239 | "Three conventions hold in every figure of this chapter." | Not true of the datapath and load drawings | wording stop |
| B, 621 | "Now test every use of a loaded register" | The two uses of `$t1` are not listed | wording stop |
| A and B (A 746, B 737 and 744) | "left-to-right data never interferes", "Only the two paths that run right to left can bring a value to the wrong instruction" | Needs the condition that the write register number is carried; the next section shows the exception | wording stop, both |
| B, 277 | "Lecture 21, on the second page of these notes" | Could not be checked from the folder (the file is "Lec 18-20") | pointer outside the range |

### 6.6 Every slide point missing or unexplained

Missing in both: nothing.

| Slide point | A | B |
| :- | :- | :- |
| Slide 3, "Start work ASAP!! Do not waste time!" | token absent | token absent |
| Slide 12, the IF, EX and MEM boxes of the top drawing | explained | not told box by box |
| Slide 13, "R-type instruction" | token absent | explained |
| Slide 15, "(Software Solution)" | token absent | explained |
| Slide 16, the five step names | restated as a list | explained (in the first section) |
| Slide 17, RegDst multiplexer, ALU control, the control signal names | not placed or explained | not placed or explained |
| Slide 18, "Execute/ Address Calc." | token absent | explained |
| Slide 19, "We may be able to" | paraphrased, no quote | explained |
| Slide 8, "one read port" | used, not explained | explained |
| MEM case of the conflict: a penalty of 3 cycles | implied, number not written | implied, number not written |
| `nop` in the delay slot (an addition both make) | named, not run | named with its cost, not run |

### 6.7 Verdict

**The student learns better from version B, and the difference is clear.** B is ahead in all five teaching sections (by 0.2 to 0.5 before caps, and by 3.9 in the hazards section once A's wrong count is capped). The lead comes from three things the student asked for: B says each thing in plain words and defines every word where it first appears, B ties every time to a cycle and a nanosecond so nothing has to be reread, and B gives a reason at each step (why a flush is safe, why each register field is carried, why the bug writes the third instruction's register). A is not far behind in craft: its drawings are closer to the slides and it tells the half-shading notation more fully. But A has one wrong count in a worked example, uses terms before defining them in the first section, and restates more than it explains in the datapath section. Neither version passes yet. In B, two sections (Pipeline Hazards and Building the Pipelined Datapath) stand at 8.9 with no criterion below 8; the first section is held back by its question.

### 6.8 Top 5 fixes for B

1. **Give Question 1 a new path** (line 123). It reruns slide 4 with other numbers, which holds criterion C at 7 in the first section. For example: give the five stage times and ask which one stage to split in two so that the speedup limit rises most, or ask for the smallest number of instructions at which the speedup passes 3. Also compute $1000 / 250 = 4$ before the Answer uses it, and write "about 3.98" at lines 102 and 160.
2. **Cut the six repeats**, which limit criterion F to 8 in every section: line 92 (the 8 ns and 10 ns of line 74 again), line 121, line 202, the closing box at lines 434 to 436 (keep only what the flow has not said in that form), the paragraph at line 744, and line 806 (make it a reference of one clause). This alone lifts Pipeline Hazards and Building the Pipelined Datapath to 9.0.
3. **Tell slide 12's top drawing box by box** (line 339): IF shaded on the right because the instruction memory is read, EX fully shaded, MEM unshaded because `add` uses no data memory, WB shaded on the left. Shade the IF boxes in the forwarding drawing to match. Give the reordered code of slide 15 as a listing, not inside a sentence (line 411).
4. **Repair two drawings so they match their text.** Write-register drawing, panel (b): run the green wire along the bottom with an arrow into each of `ID/EX`, `EX/MEM` and `MEM/WB`, as slide 27 does and as line 794 says. Five-stage drawing: label the PC multiplexer PCSrc, the name the note uses.
5. **Fire the two unfired exits and add the missing question.** Add a part to Question 4 in which the slot cannot be filled (a `nop` per iteration: 61 instructions, $61 + 4 = 65$ cycles, the same as stalling), add a case in which reordering is not allowed (a load that reads the address the store before it writes), and give Building the Pipelined Datapath one question (for example the widths when the branch target is no longer carried). Then tighten three sentences: line 239 "every timing figure", line 621 name the uses of `$t1` too, line 744 add "once the write register number is carried".

### 6.9 For B: what to cut, what is thin, what is out of order

**Useless prose or repeats that can go without loss.**

- Line 92: "On slide 4, one `lw` takes 8 ns on the single-cycle processor and 10 ns on the pipeline, so its latency even grew." (line 74 has it).
- Line 121: "The slowest stage sets the clock, and the number of stages sets only the best case for the speedup."
- Line 202: "These four features let every MIPS instruction pass through the same five stages in the same order."
- Lines 434 to 436: the box "The hazards of this lecture in one line each".
- Line 744: "The pipelined datapath is the single-cycle datapath cut into five stages, with a pipeline register at each cut."
- Line 806: "because those two stages are the same for every instruction".

**Too thin or skipping a step.**

- Line 323: the `nop` case ("that cycle is lost after all") is stated, not shown.
- Line 277: the MEM datapath's cost of a branch is not given as a number (three cycles).
- Line 339: three of the five boxes of slide 12's drawing.
- Line 837: "**Check.** Slide 32 prints 64, 133, 102 and 69 bits." does not say what mistake it would catch.
- Lines 813 to 815: the store steps do not say which halves the slides shade for `ID/EX` and `EX/MEM`.

**Order, or a term before its definition.**

- Line 337: the slide's definition of a data hazard is quoted before the `add` and `sub` case.
- Line 243: "green a forwarding path" (forwarding is defined at line 347).
- Line 407: the rule "a store needs the value it writes in its EX stage" points forward to slide 28; it is needed here, so one sentence of reason should stand here.
- Line 7: "hazards" in the agenda sentence, 220 lines before the definition (one clause of meaning would do).
