# Outline: part11, L21 slides 1 to 34 (prefix `l21a-`)

Writer: read `outlines/READABILITY.md`, this outline, then the brief (sections 3, 4, 4a, 5, 6, 8, 9). Topics: t41, t42, t43. Part12 (L21 slides 35 to 49, already written) starts with control hazards and links to `l21a-pipelined-hazards`, `l21a-forwarding-unit` and `l21a-hazard-detection-unit`: those three ids must exist exactly. Part12 curates control hazard, predict branch-not-taken, flush, PCSrc, IF.Flush: do not teach branches here.

Saved drawings: `drafts/part11-wip-quota.tex` holds 12 TikZ diagrams from the interrupted Neon writer, with the ids used below. Reuse them after checking each against its slide; several captions state results (for example "adding 2 cycles"): either place the figure after the working or rewrite the caption so it says what the figure is for (brief 4a item 6).

Page A cannot be linked. Restate in words where needed: the five stages IF, ID, EX, MEM, WB; the four pipeline registers IF/ID, ID/EX, EX/MEM, MEM/WB, each holding the values its instruction needs later; control signals made in ID and carried in the EX, M and WB fields of the pipeline registers; RegWrite, MemRead, RegDst; the register file writes in the first half of a cycle and reads in the second half (Lecture 18), so a value written in cycle 5 can be read in cycle 5; Lecture 18 named the three hazards and showed forwarding and the load-use stall on one pair of instructions.

## Heading tree, slide map and topics

| Heading | Id | Slides | Topics |
| :- | :- | :- | :- |
| `#` Pipelined Hazards: Data Hazards, Forwarding and Stalls | `l21a-pipelined-hazards` | 1 (heading), 2 and 3 (one lone marker `{slides:L21-2,L21-3}` before the opening's second paragraph) | t41 |
| `##` Data Hazards in the Pipeline | `l21a-data-hazards` | 4 | t41 |
| `###` Finding the Dependences on Slide 4 | `l21a-dependences` | 4 | t41 |
| `###` The Software Solution: Reorder or Insert nops | `l21a-software-solution` | 5 | t41 |
| `###` The Hardware Solution: Forwarding | `l21a-forwarding-idea` | 6 (heading), 7 (lone) | t41 |
| `##` The Forwarding Unit | `l21a-forwarding-unit` (fixed id) | 8 | t42 |
| `###` The Four Hazard Conditions | `l21a-hazard-conditions` | 8 | t42 |
| `###` Forwarding Paths and the ALU Input Multiplexors | `l21a-forwarding-muxes` | 9 (heading), 10 and 11 (lone each) | t42 |
| `###` The Forwarding Rules: EX Hazard and MEM Hazard | `l21a-forwarding-rules` | 12 (heading), 13 (lone) | t42 |
| `###` The Datapath with the Forwarding Unit | `l21a-forwarding-datapath` | 14 | t42 |
| `##` Forwarding, Clock by Clock | `l21a-forwarding-trace` | 15 (heading), range `L21-16..19` alone before the trace table | t42 |
| `##` Load-Use Hazards and the Hazard Detection Unit | `l21a-hazard-detection-unit` (fixed id) | 20 | t43 |
| `###` Why Forwarding Cannot Fix a Load-Use Hazard | `l21a-load-use` | 20 (heading), 21 (lone) | t43 |
| `###` The Stall Condition | `l21a-stall-condition` | 22 | t43 |
| `###` How the Hardware Stalls | `l21a-stall-mechanics` | 23 (heading), 24 (lone) | t43 |
| `##` Stalling, Clock by Clock | `l21a-stalling-trace` | 25 | t43 |
| `###` The Bubble on the Pipeline Diagram | `l21a-bubble-diagram` | 25 (heading), 26 and 27 (lone each) | t43 |
| `###` The Stalling Example, Clock 2 to Clock 7 | `l21a-stalling-example` | 28 (heading), range `L21-29..34` alone before the trace table | t43 |
| `##` Quick Revision: Data Hazards, Forwarding and Stalls | `l21a-rev-data-hazards` | none | |

- No skips (L21-49 is part12's). Slide 21 repeats slide 7 ("as before"): map it with slide 7's content too, by writing slide 7's lone marker as `{slides:L21-7,L21-21}`, and again in `l21a-load-use` where its MemRead field is used (2 places, within S8).
- Question markers: a lone marker before each question block names the slide of the method (listed per question).

## Section plans

### `#` l21a-pipelined-hazards (slides 1 to 3)

- Question for the reader: Lecture 18 showed that hazards exist; how does the hardware actually find and fix data hazards?
- Opening (C1): restate in two sentences what a data hazard is (an instruction needs a value an earlier instruction has not written yet) and that the datapath and control built so far ignore hazards (slide 3).
- Lone `{slides:L21-2,L21-3}` paragraph: this half covers detecting hazards, forwarding, and stalls (slide 2 agenda); control hazards follow in the second half (link `l21b-pipelined-hazards`).

### `##` l21a-data-hazards, `###` l21a-dependences (slide 4)

- Question: in a real sequence, which dependences are actually a problem?
- Define **dependence** (an instruction reads a register that an earlier instruction writes) before **data hazard** (a dependence that the pipeline would get wrong: the reader reads before the writer has written).
- Given: the slide's sequence in a code block: `sub $2, $1, $3`, `and $12, $2, $5`, `or $13, $6, $2`, `add $14, $2, $2`, `sw $15, 100($2)`. `$2` is 10 before `sub` and -20 after (slide). Table of the slide's "Value of register `$2`" row: CC1 to CC4 10; CC5 10/-20; CC6 to CC9 -20.
- Working (one line per reader, with the cycle it reads `$2` in ID and the value it gets):
  1. `and`: reads in CC3, gets 10: wrong (hazard).
  2. `or`: reads in CC4, gets 10: wrong (hazard).
  3. `add`: reads in CC5; `sub` writes in the first half of CC5 and the read is in the second half, so it gets -20: right.
  4. `sw`: reads in CC6, gets -20: right.
  - Collected: 4 dependences on `$2`, 2 hazards (`and`, `or`).
  - Check: on the slide's diagram, the arrows to `and` and `or` point backward in time and the arrows to `add` and `sw` point forward or straight down.
- Diagram `l21a-data-hazards-l21-4`: the multiple clock cycle diagram, IM, Reg, ALU, DM, Reg boxes, backward arrows red, forward arrows green, the `$2` value row on top. Redraws slide 4.
- Rule that comes out (C6, once): without help, a reader is safe only when it is at least 3 instructions after the writer.

### `###` l21a-software-solution (slide 5)

- Question: can the compiler make sure no hazard is ever met?
- Ideas: move independent instructions between the writer and the reader; if none exist, insert **nop** (no operation). Slide: MIPS `nop` is the 32 bit word of all zeros, which is `sll $0, $0, 0`.
- Small case on the slide: two `nop`s after `sub` move `and` to the 4th position: it reads `$2` in CC5, safe by the half-cycle rule. `or` moves to the 5th: safe.
- Cost line: 7 instructions take $7 + 4 = 11$ cycles against $5 + 4 = 9$ cycles for the original 5 (state the count rule from Lecture 18 in words: the first instruction needs 5 cycles, each later one adds 1).
- Slide's other version: `lw $10, 40($3)` and `slt $5, $6, $7` in place of the nops. Warning to state right after it: `slt $5, $6, $7` writes `$5`, which the next instruction `and $12, $2, $5` reads. So `slt` is not independent of `and`: it changes the value `and` uses (unless the program really computes `$5` that way) and it creates a new hazard of its own, one instruction before its reader. A correct filler writes no register that the following instructions read; `lw $10, 40($3)` is fine.
- Slide's last point, kept at its strength: such solutions "may not always be possible", and nops slow the machine.
- Diagram `l21a-software-nops`: the nop version on a multiple clock cycle diagram. Redraws slide 5 (its left listing is code only).

### `###` l21a-forwarding-idea (slides 6, 7)

- Question: the value exists inside the pipeline before it reaches the register file; why not use it there?
- Slide 6: use the intermediate data; two steps: detect the hazard, then forward the data.
- Lone `{slides:L21-7,L21-21}`: restate the pipelined datapath with control ("as before"): control made in ID, stored in the EX, M, WB fields of ID/EX, the M and WB fields moving on to EX/MEM, WB to MEM/WB. Name the fields the coming rules use: RegWrite (WB field), MemRead (M field), the register numbers Rs, Rt, Rd and RegDst's choice.
- Takeaway for `##`: a data hazard is a dependence of distance 1 or 2; the compiler can space instructions out, or the hardware can forward.

### `##` l21a-forwarding-unit, `###` l21a-hazard-conditions (slide 8)

- Question: how does hardware notice, in one cycle, that the instruction in EX needs a value still in the pipeline?
- Define the notation first: `ID/EX.RegisterRs` means the Rs register number stored in ID/EX (the source of the instruction now in EX); `EX/MEM.RegisterRd` the destination number of the instruction one ahead; `MEM/WB.RegisterRd` of the instruction two ahead. Say once that for a load the destination is Rt, chosen by RegDst, and the field is still called RegisterRd here (slide's naming).
- The four conditions as a table (condition, compares, meaning): 1a EX/MEM.RegisterRd = ID/EX.RegisterRs; 1b EX/MEM.RegisterRd = ID/EX.RegisterRt; 2a MEM/WB.RegisterRd = ID/EX.RegisterRs; 2b MEM/WB.RegisterRd = ID/EX.RegisterRt.
- Instance on slide 4 (slide's own): `and` in EX, `sub` in MEM: EX/MEM.RegisterRd = ID/EX.RegisterRs = 2, condition 1a. Then add the second: `or` in EX, `sub` in WB: MEM/WB.RegisterRd = ID/EX.RegisterRt = 2, condition 2b (the slide names only 1a; label the 2b line as the notes' own check).
- Two extra tests (slide 8, second bullet). Wording fix to state: the slide says "the later instruction"; it means the instruction ahead in the pipeline (earlier in program order, in a later stage). Test 1: it must write a register (RegWrite = 1), else no forwarding even if numbers match. Test 2: its destination must not be `$0`, which always reads 0.
- Diagram `l21a-hazard-conditions`: the three pipeline registers with the four compare lines labelled 1a to 2b and the RegWrite and non-zero guards. Redraws slide 8 as a picture (slide is text).

### `###` l21a-forwarding-muxes (slides 9, 10, 11)

- Question: once a hazard is detected, where does the right value come from?
- Slide 9 plan: ALU inputs may come from ID/EX, EX/MEM or MEM/WB; multiplexors choose. Slide 9 value rows: EX/MEM holds -20 in CC4, MEM/WB holds -20 in CC5 (table). So `and` (EX in CC4) takes it from EX/MEM, `or` (EX in CC5) from MEM/WB: the dependences now go forward in time.
- Diagram `l21a-forwarding-paths`: slide 9's diagram with the two forward arrows. Redraws slide 9 (slide 6's idea).
- Lone `{slides:L21-10}`: the hardware: two 3-input multiplexors in front of the ALU, controlled by ForwardA (upper input, Rs) and ForwardB (lower input, Rt), and the **forwarding unit** that drives them.
- Lone `{slides:L21-11}`: the control table as a Markdown table (mux control, source, explanation), six rows exactly as the slide: 00 ID/EX register file; 10 EX/MEM prior ALU result; 01 MEM/WB data memory or an earlier ALU result; same for ForwardB. Explain the slide's footnote: whether MEM/WB gives memory data or an ALU result depends on the MemtoReg multiplexor in WB.
- Diagram `l21a-forwarding-ex-muxes`: EX stage before and after forwarding (slide 10), each mux input labelled with its code 00, 10, 01, so the drawing also carries slide 11's table. Do not draw a separate table figure (the Markdown table is its one home).
- Widget: `:::widget pipeline-diagram preset=l21-4`. Try-line idea: read ForwardA and ForwardB in CC4 and CC5, then set `forward` to 0 and count the stalls.

### `###` l21a-forwarding-rules (slides 12, 13)

- Question: what exact logic sets ForwardA and ForwardB?
- Code block of the EX hazard rule (slide 12), with `!=` for the slide's not-equal sign (the text file loses it; say the slide writes ≠). Line table (label, what it tests, why it is there, what goes wrong without it): RegWrite (an instruction that writes nothing, such as `sw` or a bubble, has no value to give); Rd ≠ 0 (`$0` is always 0); Rd = Rs (the match); result ForwardA = 10; mirror for Rt and ForwardB, said once.
- Lone `{slides:L21-13}`: the MEM hazard rule. Same three tests plus one: EX/MEM.RegisterRd ≠ ID/EX.RegisterRs, "not already a match with the earlier pipeline register". Define **double data hazard** (both EX/MEM and MEM/WB hold a new value of the same register).
- Small case (slide's own sequence, notes' values): `add $1, $1, $2`, `add $1, $1, $3`, `add $1, $1, $4` with `$1` = 1, `$2` = 2, `$3` = 3, `$4` = 4. First add: $1 + 2 = 3$. Second: $3 + 3 = 6$. Third must use 6 (in EX/MEM), not 3 (in MEM/WB): $6 + 4 = 10$; with the wrong pick $3 + 4 = 7$. So the newer value, from EX/MEM, wins.
- Pitfall here: "MEM/WB is older so it is safer" and "a match is enough": the case above and the RegWrite test.
- Required note (label as an addition, two or three sentences, no worked numbers: question `l21a-q-printed-mem-rule` works the case): the slide's extra test compares register numbers only. If the instruction in EX/MEM writes no register (a bubble, a `sw`) but its number field happens to equal the source, the test blocks a MEM forward that is needed. Later textbook editions write the test as "not (EX/MEM.RegWrite and EX/MEM.RegisterRd ≠ 0 and EX/MEM.RegisterRd = ID/EX.RegisterRs)". These notes follow the slide's rule in every slide example (none of them hits the gap) and use the fuller test only where the question says so. Report it in the conflicts table: it can change an exam answer for a load followed by an instruction that reads the loaded register twice.

### `###` l21a-forwarding-datapath (slide 14)

- Question: where do the forwarding unit's inputs come from?
- The slide's picture: forwarding unit in EX; inputs ID/EX.RegisterRs and ID/EX.RegisterRt (the slide labels the fields as they enter from IF/ID: IF/ID.RegisterRs, IF/ID.RegisterRt), EX/MEM.RegisterRd, MEM/WB.RegisterRd, and the two RegWrite bits; outputs ForwardA, ForwardB.
- Two slide notes, kept: it is called the forwarding unit, not the hazard detection unit, because once the data is forwarded there is no hazard; so far forwarding handles R-type instructions only (the ALUSrc multiplexor and branch hardware are left out of the drawing).
- Diagram `l21a-datapath-forwarding`: slide 14 redrawn. Place before the trace.
- Takeaway for `##`: the forwarding unit compares three register numbers every cycle; the newest matching value wins; `$0` and non-writing instructions never forward.

### `##` l21a-forwarding-trace (slides 15 to 19)

- Question: how do the rules play out, clock by clock?
- Given: slide 15's sequence in a code block: `sub $2, $1, $3`, `and $4, $2, $5`, `or $4, $4, $2`, `add $9, $4, $2`. A table of the register fields of each instruction (Rs, Rt, Rd): sub 1, 3, 2; and 2, 5, 4; or 4, 2, 4; add 4, 2, 9. Slides label earlier unknown instructions "before<1>", "before<2>": say they write no register used here.
- Method: at each clock, test the EX rule then the MEM rule for the instruction in EX.
- Trace (two narrated rows, then the table; one row per clock; columns: clock and slide, in EX, in MEM, in WB, ForwardA, ForwardB, Why):
  - Clock 3 (slide 16): `sub` in EX; `before<1>`, `before<2>` ahead. ForwardA 00, ForwardB 00: no match for 1 or 3.
  - Clock 4 (slide 17): `and` in EX, `sub` in MEM. ForwardA 10 (1a: EX/MEM.RegisterRd 2 = Rs 2); ForwardB 00 (Rt 5 matches nothing).
  - Clock 5 (slide 18): `or` in EX, `and` in MEM, `sub` in WB. ForwardA 10 (1a: 4 = 4); ForwardB 01 (2b: MEM/WB.RegisterRd 2 = Rt 2, and EX/MEM.RegisterRd 4 ≠ 2). Both forwarding paths at once.
  - Clock 6 (slide 19): `add` in EX, `or` in MEM, `and` in WB. ForwardA 10 (1a: `or`'s 4); the MEM path from `and` (also 4) is blocked by the double data hazard test (slide's red cross); ForwardB 00: `$2` was written by `sub` in clock 5 and read by `add` in ID in the second half of clock 5.
  - Check: the colour arrows on slides 17 to 19 (green and red in clock 5, blue in clock 6) point at the same multiplexor inputs as the table.
- Diagram `l21a-forwarding-trace`: four compact panels, clocks 3 to 6, mux selections marked. Place after the table.
- Widget: `:::widget pipeline-diagram preset=l21-15 cc=5`. Try-line idea: step to cc 6 and find the forward that the double hazard rule blocks.
- Takeaway: in this example forwarding removes every stall; the next case is one where it cannot.

### `##` l21a-hazard-detection-unit, `###` l21a-load-use (slides 20, 21)

- Question: what if the value comes from a load?
- Given: slide 20's sequence: `lw $2, 20($1)`, `and $4, $2, $5`, `or $8, $2, $6`, `add $9, $4, $2`, `slt $1, $6, $7` (the slide writes "Slt"; it is `slt`). Note in place: slides 28 to 34 use a different third instruction, `or $4, $4, $2`.
- Small case: `lw` has the word only at the end of MEM (CC4). `and` needs it at the start of its EX (CC4). A wire cannot carry a value back to the start of the same cycle: forwarding fails. `or` needs it at CC5: MEM/WB forwards it (no stall). Define **load-use data hazard** for page B.
- Diagram `l21a-load-use-hazard`: slide 20's diagram with the backward arrow to `and` in red. Redraws slide 20.
- Lone `{slides:L21-21}`: the same datapath as slide 7; the field to notice now is MemRead in ID/EX's M field: it tells, during the cycle a load is in EX, that a load is there.
- Widget: `:::widget pipeline-diagram preset=l21-20`. Try-line idea: find the cycle in which `and` repeats ID.

### `###` l21a-stall-condition (slide 22)

- Question: how does hardware know, early enough, that a stall is needed?
- Code block of the condition (slide 22). Line table: ID/EX.MemRead (the instruction in EX is a load); ID/EX.RegisterRt (a load's destination is Rt); compared with IF/ID.RegisterRs and IF/ID.RegisterRt (the sources of the instruction now in ID). Why ID: the test must stop the reader before it reaches EX.
- Instance: slide 20 in CC3: `lw` in EX (MemRead 1, Rt 2), `and` in ID (Rs 2, Rt 5): 2 = 2, stall.
- Note (claims check): the condition compares Rt even for instructions that do not read Rt (for example `addi`, whose Rt is its destination), so it may stall when no stall is needed. That is safe, only slower. Question l21a-q-false-stall drills it; state the fact here in one sentence only.

### `###` l21a-stall-mechanics (slides 23, 24)

- Question: what does the hardware do during the stall cycle?
- Slide 23: one stall cycle is enough, because after it the load's value is in MEM/WB and the forwarding unit can deliver it.
- Steps (a table, one row per action; what it does; why; what goes wrong without it): IF/IDWrite = 0 (IF/ID keeps the instruction in ID, so it is decoded again); PCWrite = 0 (the PC keeps the address, so the instruction in IF is fetched again; without it that instruction is lost); EX, M and WB control fields of ID/EX set to 0 (the instruction that moves into EX does nothing: a **bubble**, an instruction with all control zero, behaves like a nop).
- Slide note: you cannot make the bubble by zeroing the instruction bits, because the instruction has already been decoded and its control signals made.
- Define **hazard detection unit**, **PCWrite**, **IF/IDWrite** (slide spellings).
- Lone `{slides:L21-24}`: the datapath with both units: the hazard detection unit in ID, inputs ID/EX.MemRead, ID/EX.RegisterRt, IF/ID.RegisterRs, IF/ID.RegisterRt; outputs PCWrite, IF/IDWrite and the select of a multiplexor that feeds 0 into the control fields.
- Diagram `l21a-hazard-detection-datapath`: slide 24 redrawn.
- Takeaway for `##`: a load followed at once by a reader costs exactly one bubble; the hazard detection unit makes it, the forwarding unit then delivers the value.

### `##` l21a-stalling-trace, `###` l21a-bubble-diagram (slides 25, 26, 27)

- Question: what does the stall look like on the pipeline diagram?
- Slide 25 (Given: the slide 20 sequence): the multiple clock cycle diagram CC1 to CC10. `and` decodes in CC3 and again in CC4; `or` is fetched in CC3 and again in CC4; a bubble passes through EX, MEM, WB in CC4 to CC6.
- Count: 5 instructions, $5 + 4 = 9$ cycles without the stall; with one bubble $9 + 1 = 10$, matching the slide's CC10.
- Lone `{slides:L21-26}`: slide 26 draws "and becomes nop" as its own row, with the real `and` starting one row lower as if fetched again.
- Lone `{slides:L21-27}`: slide 27, "or, more accurately": `and` stays in ID (stalled in ID) and `or` stays in IF (stalled in IF). Explain why 27 is the right picture: PCWrite and IF/IDWrite are 0, so nothing is fetched again; the same instructions simply wait.
- Diagram `l21a-stall-bubble-views`: slides 26 and 27 side by side (simple view, accurate view).

### `###` l21a-stalling-example (slides 28 to 34)

- Given: slide 28's sequence: `lw $2, 20($1)`, `and $4, $2, $5`, `or $4, $4, $2`, `add $9, $4, $2`, `slt $1, $6, $7`. Fields table (Rs, Rt, Rd): lw 1, 2, (dest 2 by Rt); and 2, 5, 4; or 4, 2, 4; add 4, 2, 9; slt 6, 7, 1.
- Method: each clock, first the hazard detection test (instruction in ID against a load in EX), then the forwarding rules (instruction in EX).
- Trace table (columns: clock and slide, IF, ID, EX, MEM, WB, stall? with PCWrite and IF/IDWrite, ForwardA, ForwardB, Why). Two narrated rows, then:
  - Clock 2 (slide 29): IF `and`, ID `lw`. No load in EX: no stall.
  - Clock 3 (slide 30): IF `or`, ID `and`, EX `lw`. Stall: ID/EX.MemRead 1 and ID/EX.RegisterRt 2 = IF/ID.RegisterRs 2; PCWrite 0, IF/IDWrite 0, zeros into ID/EX control (slide shows 00 entering the WB field while `lw` holds 11). ForwardA/B for `lw`: 00.
  - Clock 4 (slide 31): IF `or` (again), ID `and` (again), EX bubble, MEM `lw`. No stall: the bubble's MemRead is 0. Forwarding: the bubble does nothing.
  - Clock 5 (slide 32): IF `add`, ID `or`, EX `and`, MEM bubble, WB `lw`. ForwardA 01 (2a: MEM/WB.RegisterRd 2 = Rs 2; the bubble in EX/MEM has RegWrite 0); ForwardB 00. `lw` writes `$2` in this clock.
  - Clock 6 (slide 33): IF `slt`, ID `add`, EX `or`, MEM `and`, WB bubble. ForwardA 10 (1a: 4 = 4); ForwardB 00: `or` read `$2` in ID in clock 5, after `lw`'s write in the first half.
  - Clock 7 (slide 34): ID `slt`, EX `add`, MEM `or`, WB `and`. ForwardA 10 (1a: `or`'s 4; `and`'s 4 in MEM/WB is blocked by the double hazard test); ForwardB 00.
  - Collected: one stall (clock 3), forwards in clocks 5, 6, 7; the sequence ends in CC10 (as slide 25).
  - Check: the slide's own marks: the 00 control entering ID/EX in clock 3, the word "bubble" in the stage labels of slides 31 to 33, and the multiplexor arrows.
- Diagram `l21a-stalling-trace`: six compact panels or one state table drawing, clocks 2 to 7. Place after the table.
- Widget: `:::widget pipeline-diagram preset=l21-28 cc=3`. Try-line idea: step from cc 3 to cc 5 and watch the bubble move while `and` waits.
- Pitfall after the example: "the stalled instruction is fetched again" (no: slide 27); "a load always needs a stall" (no: `or $8, $2, $6` on slide 20 needed none); "the bubble forwards its value" (no: RegWrite 0).
- Questions here (placed after this subsection): see the table.

## Questions of the writer's own (10)

| Id | Placed after (marker) | What it asks | New path | Verified answer |
| :- | :- | :- | :- | :- |
| `l21a-q-find-hazards` | `l21a-forwarding-idea` (L21-4) | `lw $8, 0($4)`, `add $9, $8, $5`, `sub $10, $4, $9`, `or $11, $8, $10`, `sw $11, 4($9)`. (a) Every dependence and its distance. (b) Which are hazards without forwarding. (c) Total cycles without forwarding (half-cycle register file) and with forwarding and the hazard detection unit. | A chain of hazards, a store reading as data and as base, two distance-3 dependences; counts both ways. | (a) `$8` lw to add (1), `$9` add to sub (1), `$8` lw to or (3), `$10` sub to or (1), `$11` or to sw (1, as data), `$9` add to sw (3, as base). (b) the four of distance 1. (c) without forwarding each needs 2 stalls: $5 + 4 + 8 = 17$ cycles; with forwarding only lw to add stalls: $5 + 4 + 1 = 10$. |
| `l21a-q-nops-reorder` | `l21a-software-solution` (L21-5) | No forwarding, half-cycle register file. `lw $1, 0($5)`, `add $2, $1, $6`, `sub $3, $2, $7`, `lw $4, 4($5)`, `or $8, $5, $6`. (a) Fewest nops without reordering. (b) Reorder, then fewest nops. (c) Cycles for (a), (b), and the original with forwarding. | Reordering with leftover nops (slide shows one or the other). | (a) 2 + 2 = 4 nops, 9 instructions, 13 cycles. (b) `lw $1`, `lw $4`, `or $8`, `add $2`, nop, nop, `sub $3`: 2 nops, 11 cycles (the chain needs `sub` at position at least $1 + 3 + 3 = 7$). (c) with forwarding: 1 load-use stall, $5 + 4 + 1 = 10$. |
| `l21a-q-forward-both` | `l21a-forwarding-trace` (L21-12) | `add $3, $1, $2`, `add $4, $3, $3`, `and $5, $4, $3`; `$1` = 12, `$2` = 3. ForwardA, ForwardB and the operand values in the clock each later instruction is in EX; final `$5`. | Both inputs forwarded from EX/MEM at once (1a and 1b), then A from EX/MEM with B from MEM/WB. | CC4 (`add $4` in EX): A 10, B 10, both 15, result 30. CC5 (`and` in EX): A 10 (30), B 01 (15). $30 = 11110_2$, $15 = 01111_2$, AND $= 01110_2 = 14$. |
| `l21a-q-zero-register` | `l21a-forwarding-trace` (L21-12) | `add $0, $1, $2` then `sub $3, $0, $4`; `$1` = 5, `$2` = 6, `$4` = 9. Value of `$3` with the `!= 0` test, and if it were missing. | Fires the `$0` guard (no worked example does). | With the test: `$0` reads 0, $0 - 9 = -9$. Without: 11 forwarded, $11 - 9 = 2$. Common wrong answer: "`add $0` is illegal": it is legal; the write is ignored. |
| `l21a-q-bubble-regwrite` | `l21a-stalling-example` (L21-12) | `lw $2, 0($1)`, `and $4, $2, $4`; word loaded 10, `$4` = 12 before. Give ForwardA and ForwardB when `and` is in EX after the stall; what would go wrong without the RegWrite test? | Fires the RegWrite guard on a bubble (the bubble's register field is 4 = `and`'s Rt). | `and` in EX in CC5: EX/MEM holds the bubble (RegWrite 0, field 4); MEM/WB holds `lw` (field 2). A 01 (10), B 00 (12). $1010_2$ AND $1100_2 = 1000_2 = 8$. Without the test B would be 10 and take the bubble's ALU output, a meaningless value. |
| `l21a-q-double-hazard-load` | `l21a-forwarding-trace` (L21-13) | `lw $4, 0($1)` (word 100), `add $4, $5, $6` (`$5` = 7, `$6` = 8), `sub $7, $4, $5`. Which value reaches `sub`, and what if the MEM rule had no "not already a match" test? Is there a stall? | Double hazard between a load (MEM/WB) and an ALU op (EX/MEM); the text's case is three adds. | No stall: `add` does not read `$4`. In `sub`'s EX: EX/MEM has 15, MEM/WB has 100; ForwardA 10: $15 - 7 = 8$. Without the test MEM would also fire; if it won, $100 - 7 = 93$. |
| `l21a-q-two-load-stalls` | `l21a-stalling-example` (L21-22) | `lw $2, 0($1)`, `lw $3, 4($2)`, `add $4, $3, $2`, `sw $4, 8($3)`, forwarding on. (a) In which clocks does the unit stall, and what are PCWrite and IF/IDWrite in clocks 3 to 6? (b) Total cycles. | A load whose base is the previous load's result; two stalls in a row. | (a) stall in clock 3 (`lw $3` in ID, `lw $2` in EX, Rt 2 = Rs 2) and clock 5 (`add` in ID, `lw $3` in EX, 3 = 3). PCWrite and IF/IDWrite: 0 in clocks 3 and 5, 1 in clocks 4 and 6. (b) $4 + 4 + 2 = 10$. |
| `l21a-q-printed-mem-rule` | `l21a-stalling-example` (L21-28) | `lw $2, 0($1)`, `add $3, $2, $2`, `sub $4, $3, $2`. Assume the zeroed RegDst of the bubble selects Rt, so the bubble's register field is `add`'s Rt = 2. (a) ForwardA and ForwardB when `add` is in EX, by the rules exactly as slides 12 and 13 print them. (b) The same with the fuller MEM test of the note in `l21a-forwarding-rules`. (c) Which is right, and why? (d) ForwardA and ForwardB when `sub` is in EX. | Both operands from MEM/WB after a stall (2a and 2b at once), and the gap in the printed MEM test. | (a) CC5: EX test fails (bubble RegWrite 0); MEM test fails because EX/MEM.RegisterRd 2 is not "≠" Rs 2 (or Rt 2): A 00, B 00. (b) A 01, B 01. (c) (b): `add` read `$2` in ID in clock 4, before `lw` writes it in clock 5, so 00 gives the old `$2`. (d) CC6: A 10 (`add`'s `$3`); B 00 (`sub` read `$2` in clock 5, after the write). |
| `l21a-q-pcwrite-stuck` | `l21a-stalling-example` (L21-23) | Conceptual: a faulty unit sets IF/IDWrite to 0 but leaves PCWrite at 1 in the stall of slide 28's sequence. Which instruction is lost and what does `$4` end up as? | Consequence of breaking one stall action (text gives what each action does). | In clock 3 IF holds `or`; with PCWrite 1, clock 4 fetches `add` while IF/ID still holds `and`, so `or` is never decoded. `add $9, $4, $2` then uses `and`'s `$4`, and `$4` ends as `and`'s result, not `or`'s. |
| `l21a-q-false-stall` | `l21a-stalling-example` (L21-22) | Conceptual: `lw $2, 0($1)` then `addi $2, $3, 5`. Does the unit stall? Is the stall needed? Cycles for the two. | Fires the condition on a field that is not a source. | Yes: IF/ID.RegisterRt = 2 = ID/EX.RegisterRt. Not needed: `addi` reads only `$3` and writes `$2`. Cycles $2 + 4 + 1 = 7$ instead of 6; the result is still right (writes happen in order). |

Path tables (hand-in): branches F1 no match (00), F2 EX/MEM match (10), F3 MEM/WB match (01), F4 both match, EX wins, F5 `$0` guard, F6 RegWrite guard, H1 load in EX matches ID: stall, H2 load in EX, no match, H3 no load in EX. Worked: slide 4 (F2, F3), forwarding trace (F1, F2, F2+F3, F2+F4), stalling trace (H3, H1, F3, F2, F2+F4). Questions add F2 on both inputs, F3 on both inputs (with the printed-rule gap), F4 with a load, F5, F6, H1 twice in a row, H1 on a non-source field, and the broken PCWrite case.

## Diagrams (11)

`l21a-data-hazards-l21-4` (s4), `l21a-software-nops` (s5), `l21a-hazard-conditions` (s8), `l21a-forwarding-paths` (s9, s6), `l21a-forwarding-ex-muxes` (s10, carries s11's codes), `l21a-datapath-forwarding` (s14), `l21a-forwarding-trace` (s15 to s19), `l21a-load-use-hazard` (s20), `l21a-hazard-detection-datapath` (s24), `l21a-stall-bubble-views` (s25 to s27), `l21a-stalling-trace` (s28 to s34). The wip file's `l21a-forward-mux-control` is dropped (its table is the Markdown table of slide 11). Hues, said once: red = backward dependence or blocked path, green = forward path from EX/MEM, blue = second forward path, grey = bubble.

## Quick Revision `l21a-rev-data-hazards`

- Card 1 "When is a dependence a hazard": distance 1 and 2 are hazards without forwarding; distance ==3== is safe (half-cycle register file); a nop is ==`sll $0, $0, 0`==; link `l21a-dependences`, `l21a-software-solution`.
- Card 2 "Forwarding unit" (table): ForwardA/B ==00== register file, ==10== EX/MEM, ==01== MEM/WB; guards ==RegWrite==, ==Rd ≠ 0==; double hazard: ==EX/MEM== wins; links `l21a-forwarding-muxes`, `l21a-forwarding-rules`.
- Card 3 "Stall": condition ==ID/EX.MemRead== and ID/EX.RegisterRt equals IF/ID.RegisterRs or Rt; actions PCWrite ==0==, IF/IDWrite ==0==, ID/EX control ==zeroed==; cost ==1== cycle; links `l21a-stall-condition`, `l21a-stall-mechanics`.

## Terms to curate (about 15)

data hazard; dependence (data dependence); nop (no operation); forwarding (bypassing); forwarding unit; ForwardA; ForwardB; EX hazard; MEM hazard; double data hazard; load-use data hazard; hazard detection unit; stall (pipeline stall); bubble; PCWrite; IF/IDWrite.
Do not curate (part12 does): control hazard, predict branch-not-taken, flush, PCSrc, IF.Flush. Hide rows: "Clock 2" to "Clock 7" if bolded, "Given", step labels.

## Links within page B

`l21b-pipelined-hazards` (the second half). No other cross-part ids are needed.

## Slide issues to report (not in the brief)

- L21-5: the rearranged listing puts `slt $5, $6, $7` right before `and $12, $2, $5`, which reads `$5`: not independent, and a new hazard.
- L21-8: "later instruction" means the one ahead in the pipeline (earlier in program order).
- L21-13: the "not already a match" test omits EX/MEM.RegWrite (later textbook editions add it). Concrete failure: `lw $2, 0($1)` then `add $3, $2, $2`: after the stall the bubble's register field is 2, so the printed rule gives ForwardA = ForwardB = 00 and `add` uses the old `$2`. A conflict that can change an exam answer.
- L21-12, L21-13: the not-equal sign is lost in `src/L21.txt`; read the image.
- L21-20 and L21-28 use different third instructions (`or $8, $2, $6` against `or $4, $4, $2`); slides capitalise `slt` as "Slt".
- L21-22: the stall test also fires when Rt is a destination (for example `addi`): a safe, unneeded stall.
