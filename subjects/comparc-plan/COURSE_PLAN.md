# Course plan: CS F342Computer Architecture

Rendered by `intake.ts plan` from `course-plan.json` (plan sha256 `4b07435f6a5a28a1277351237eea923925cd1eea8b1c5b0c31325c42e3d39a73`); edit the JSON, never this file. Approve it before any writing starts. After any later edit of the JSON (an open topic decided, a question added), run `intake.ts plan` again, show this file again, then update each project with `new-project.ts --plan <this plan> --page <id> --sync <project>`.

## 1. Course, exam and decisions

- Folder: `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc`
- Exam target: Comprehensive; scope: whole course, Lec 1 to Lec 43 (all 14 decks)
- When the slides and the instructor notes disagree: the slides always win; the passage names the notes version, and a slip in either is an erratum corrected in place (`slides`).
- Writers at a time: 3; parts run in waves; the Parts column shows the writer and wave each part will get.
- 2026-12-06: Which exam? Whole course
- 2026-12-06: Lec Instruction Level Parallelism-II.pdf (CS G524 title slide)? Course LMS lists it as Lec 42-43, Module 6, after ILP-I: unit L42, placed last
- 2026-12-06: Booklets in lab-exam-prep? Ignore
- 2026-12-06: No handout? Work from the decks in lecture order; topics derived from agendas and slide titles
- 2026-12-06: Lecture numbers Unit ids and labels follow the local file names; LMS numbering (from the course page screenshot) is recorded beside units L14 onward
- 2026-12-06: Approve the plan? Approved
- 2026-12-06: Pages Two pages, split at Lec 20: comparc-a (L1 to L18 decks) and comparc-b (L21 to L42 decks)
- 2026-12-06: Labs? Leave labs out
- 2026-12-06: Output folder Comparc/notes beside lectures/ (published HTML only)
- 2026-12-06: Slides versus instructor notes No instructor notes in the folder; precedence set to slides

## 2. Units

| Unit | Title | Handout lectures | Deck (file, pages) | Instructor notes | Sheets | Weight | Parts (writer, wave) |
| :- | :- | :- | :- | :- | :- | :- | :- |
| L1 | Lectures 1 to 3: Introduction and CPU Performance Measurement |  | lectures/Lec 1-3_Introduction and CPU Performance Measurement.pdf p1 to 46 |  |  | slides 8% | part1 s1 to 46 `l1-` writer 1, wave 1 |
| L4 | Lectures 4 to 6: MIPS Instruction Set |  | lectures/Lec 4-6_MIPS Instruction Set.pdf p1 to 41 |  |  | slides 7% | part2 s1 to 41 `l4-` writer 2, wave 1 |
| L7 | Lectures 7 and 8: Arithmetic for Computers |  | lectures/Lec 7-8 Arithmetic for Computers.pdf p1 to 51 |  |  | slides 8% | part3 s1 to 51 `l7-` writer 3, wave 1 |
| L10 | Lectures 10 and 11: ALU Design |  | lectures/Lec 10-11 ALU Design.pdf p1 to 14 |  |  | slides 2% | part4 s1 to 14 `l10-` writer 1, wave 2 |
| L12 | Lectures 12 and 13: Single Cycle Datapath Implementation |  | lectures/Lec 12-13 Single Cycle Datapath Implementation.pdf p1 to 25 |  |  | slides 4% | part5 s1 to 25 `l12-` writer 2, wave 2 |
| L13 | Lecture 13: Single Cycle Control Unit |  | lectures/Lec 13 Single Cycle Control Unit.pdf p1 to 31 |  |  | slides 5% | part6 s1 to 31 `l13-` writer 3, wave 2 |
| L14 | Lectures 14 and 15: Multicycle Datapath Implementation | LMS Lec 16 and 17 | lectures/Lec 14-15 Multicycle Datapath Implementation.pdf p1 to 35 |  |  | slides 6% | part7 s1 to 35 `l14-` writer 1, wave 3 |
| L16 | Lectures 16 and 17: Multicycle Control | LMS Lec 18 and 19 | lectures/Lec 16-17 Multicycle Control.pdf p1 to 34 |  |  | slides 6% | part8 s1 to 34 `l16-` writer 2, wave 3 |
| L18 | Lectures 18 to 20: Pipelined Architecture | LMS Lec 20 to 23 | lectures/Lec 18-20 Pipelined Architecture.pdf p1 to 62 |  |  | slides 10% | part9 s1 to 32 `l18a-` writer 3, wave 3; part10 s33 to 62 `l18b-` writer 1, wave 4 |
| L21 | Lectures 21 to 25: Pipelined Hazards | LMS Lec 24 to 27 | lectures/Lec 21-25 Pipelined Hazards.pdf p1 to 49 |  |  | slides 8% | part11 s1 to 34 `l21a-` writer 1, wave 1; part12 s35 to 49 `l21b-` writer 2, wave 1 |
| L25 | Lectures 25 to 27: Branch Predictors | LMS Lec 28 to 30 | lectures/Lec-25-27 Branch Predictors.pdf p1 to 43 |  |  | slides 7% | part13 s1 to 43 `l25-` writer 3, wave 1 |
| L30 | Lectures 30 to 36: Memory Hierarchy | LMS Lec 31 to 37 | lectures/Lec-30-36 Memory Hierarchy.pdf p1 to 69 |  |  | slides 11% | part14 s1 to 34 `l30a-` writer 1, wave 2; part15 s35 to 69 `l30b-` writer 2, wave 2 |
| L37 | Lectures 37 to 41: Instruction Level Parallelism I | LMS Lec 38 to 41 | lectures/Lec-37-41 Instruction Level Parallelism.pdf p1 to 88 |  |  | slides 14% | part16 s1 to 24 `l37a-` writer 3, wave 2; part17 s25 to 59 `l37b-` writer 1, wave 3; part18 s60 to 88 `l37c-` writer 2, wave 3 |
| L42 | Lectures 42 and 43: Instruction Level Parallelism II | LMS Lec 42 and 43 | lectures/Lec Instruction Level Parallelism-II.pdf p1 to 27 |  |  | slides 4% | part19 s1 to 27 `l42-` writer 3, wave 3 |

## 3. Topics

| Topic | Text | Module | Lectures | Units | Status |
| :- | :- | :- | :- | :- | :- |
| t01 | Technology trends: Moore's law, feature size, transistor cost, uniprocessor performance (derived) |  | Lectures 1 to 3 | L1 | in |
| t02 | Five components of a computer, the instruction set as the hardware software interface, what computer architecture is (derived) |  | Lectures 1 to 3 | L1 | in |
| t03 | Defining performance: execution time, relative performance, clock cycle and the first performance equation (derived) |  | Lectures 1 to 3 | L1 | in |
| t04 | CPI, instruction count and the second performance equation; MIPS rate and its pitfalls (derived) |  | Lectures 1 to 3 | L1 | in |
| t05 | Benchmarks: SPEC CPU, CINT and CFP components, reporting results (derived) |  | Lectures 1 to 3 | L1 | in |
| t06 | Amdahl's law and its examples (derived) |  | Lectures 1 to 3 | L1 | in |
| t07 | MIPS arithmetic instructions, registers versus memory, the MIPS register set (derived) |  | Lectures 4 to 6 | L4 | in |
| t08 | Memory organization (byte addressing, words, alignment) and load and store instructions (derived) |  | Lectures 4 to 6 | L4 | in |
| t09 | Instruction encoding: R type and I type formats (derived) |  | Lectures 4 to 6 | L4 | in |
| t10 | Conditional branches and jumps: beq, bne, j, branch and jump address calculation (derived) |  | Lectures 4 to 6 | L4 | in |
| t11 | Constants and immediate operands, lui for large constants, logical and shift instructions, slt (derived) |  | Lectures 4 to 6 | L4 | in |
| t12 | Procedure call instructions (jal, jr, jalr), MIPS addressing modes, SPIM (derived) |  | Lectures 4 to 6 | L4 | in |
| t13 | Unsigned and two's complement integers, sign extension, addition, subtraction and overflow (derived) |  | Lectures 7 and 8 | L7 | in |
| t14 | Multiplication: shift add multiplier hardware and MIPS mult (derived) |  | Lectures 7 and 8 | L7 | in |
| t15 | Division hardware and MIPS div (derived) |  | Lectures 7 and 8 | L7 | in |
| t16 | IEEE 754 floating point: format, single and double precision range and precision, denormalized numbers, encoding of special values (derived) |  | Lectures 7 and 8 | L7 | in |
| t17 | Floating point addition and multiplication algorithms and hardware (derived) |  | Lectures 7 and 8 | L7 | in |
| t18 | MIPS floating point registers and instructions (derived) |  | Lectures 7 and 8 | L7 | in |
| t19 | Accurate arithmetic: guard, round and sticky bits, IEEE rounding modes (derived) |  | Lectures 7 and 8 | L7 | in |
| t20 | One bit logic unit with a multiplexor and the full adder (derived) |  | Lectures 10 and 11 | L10 | in |
| t21 | Building a 32 bit ALU: ripple carry, subtraction, slt support, equality test and zero detection (derived) |  | Lectures 10 and 11 | L10 | in |
| t22 | Processor implementation styles, combinational and state elements, the register file (derived) |  | Lectures 12 and 13 | L12 | in |
| t23 | Datapath pieces for instruction fetch, R type, load and store, and branch instructions (derived) |  | Lectures 12 and 13 | L12 | in |
| t24 | The complete single cycle datapath and the execution of add, lw, sw and beq (derived) |  | Lectures 12 and 13 | L12 | in |
| t25 | ALU control unit: ALUOp, funct field and ALU control bits (derived) |  | Lecture 13 | L13 | in |
| t26 | Main control unit: control signals, their truth table, the datapath executing j (derived) |  | Lecture 13 | L13 | in |
| t27 | Single cycle design problems: fixed versus variable clock period (derived) |  | Lecture 13 | L13 | in |
| t28 | The multicycle approach and datapath: shared memory, one ALU, internal registers (derived) |  | Lectures 14 and 15 | L14 | in |
| t29 | The five execution steps (fetch, decode and register fetch, execute, memory, write back) for each instruction class (derived) |  | Lectures 14 and 15 | L14 | in |
| t30 | Control signals asserted in each multicycle step (derived) |  | Lectures 14 and 15 | L14 | in |
| t31 | Finite state machine control for memory reference, R type, branch and jump instructions (derived) |  | Lectures 16 and 17 | L16 | in |
| t32 | CPI of a multicycle CPU for an instruction mix (derived) |  | Lectures 16 and 17 | L16 | in |
| t33 | Implementing the FSM: logic equations, next state truth tables, ROM versus PLA (derived) |  | Lectures 16 and 17 | L16 | in |
| t34 | Microprogrammed control: microinstructions, the microprogram, address select logic, trade offs (derived) |  | Lectures 16 and 17 | L16 | in |
| t35 | Exception handling in the multicycle control FSM (derived) |  | Lectures 16 and 17 | L16 | in |
| t36 | Pipelining concept, pipelined versus single cycle execution, MIPS designed for pipelining (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 18 to 20 | L18 | in |
| t37 | Pipeline hazards: structural, control and data; reordering code to avoid stalls (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 18 to 20 | L18 | in |
| t38 | The pipelined datapath with pipeline registers, stage by stage for load and store, the write register bug and its fix (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 18 to 20 | L18 | in |
| t39 | Single clock cycle and multiple clock cycle pipeline diagrams (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 18 to 20 | L18 | in |
| t40 | Pipeline control: control signals carried in pipeline registers, pipelined execution trace (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 18 to 20 | L18 | in |
| t41 | Data hazards: software solution versus hardware forwarding (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 21 to 25 | L21 | in |
| t42 | Hazard detection conditions, the forwarding unit and its multiplexor control (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 21 to 25 | L21 | in |
| t43 | Load use hazards: hazard detection unit, stalls and bubbles (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 21 to 25 | L21 | in |
| t44 | Control hazards: predict not taken, flushing, moving the branch decision to ID (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 21 to 25 | L21 | in |
| t45 | Data hazards for branches and the branch performance comparison (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 21 to 25 | L21 | in |
| t46 | Delayed branch technique and static branch prediction (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 25 to 27 | L25 | in |
| t47 | Dynamic prediction: one bit, two bit and n bit predictors (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 25 to 27 | L25 | in |
| t48 | Correlating (m,n) predictors and branch history table size (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 25 to 27 | L25 | in |
| t49 | Tournament predictors (Alpha 21264) and prediction accuracy (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 25 to 27 | L25 | in |
| t50 | Branch target buffer (derived) | Module 4: MIPS Pipeline Architecture Design and Branch Prediction Techniques | Lectures 25 to 27 | L25 | in |
| t51 | Memory hierarchy, locality, SRAM review (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t52 | Cache design parameters and direct mapped caches: mapping, address subdivision, worked mapping examples (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t53 | Cache hits and misses, read and write policies, block size and miss rate (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t54 | Measuring and improving cache performance: memory stall cycles and effective CPI (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t55 | Fully associative and set associative mapping, associativity examples, replacement policy (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t56 | Multilevel caches, local versus global miss rates (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t57 | Sources of misses (3Cs) and techniques: victim cache, hardware prefetching, miss penalty reduction, non blocking caches, way prediction, inclusive versus exclusive caches (derived) | Module 5: Memory Hierarchy in Computing Systems | Lectures 30 to 36 | L30 | in |
| t58 | Instruction level parallelism and loop level parallelism; data, name (anti and output) and control dependences and the hazards they cause (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 37 to 41 | L37 | in |
| t59 | Compiler techniques: scheduling an FP loop, loop unrolling and its limits (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 37 to 41 | L37 | in |
| t60 | Dynamic scheduling: motivation and the Tomasulo organization (reservation stations, common data bus) (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 37 to 41 | L37 | in |
| t61 | Tomasulo's three stages and the cycle by cycle example (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 37 to 41 | L37 | in |
| t62 | Tomasulo loop example, drawbacks, and precise interrupts (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 37 to 41 | L37 | in |
| t63 | Hardware speculation and the reorder buffer (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 42 and 43 | L42 | in |
| t64 | Speculative Tomasulo: four steps and worked example (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 42 and 43 | L42 | in |
| t65 | Memory hazards and exceptions under speculation (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 42 and 43 | L42 | in |
| t66 | Multiple issue: getting CPI below 1, static dual issue MIPS (derived) | Module 6: Advanced Concepts in Pipelining | Lectures 42 and 43 | L42 | in |

### Practice: every sheet problem and paper question, and the unit that answers it

- none: no sheet problem or paper question is used as a question

## 4. Pages

| Page | Title | File | Units | Slides | Notes pages shown | Estimate |
| :- | :- | :- | :- | -: | -: | :- |
| comparc-a | Computer Architecture Notes: Lectures 1 to 20 | CompArch_Notes_L1_L20.html | L1, L4, L7, L10, L12, L13, L14, L16, L18 | 339 | 0 | 15.3 MB of 25 MB |
| comparc-b | Computer Architecture Notes: Lectures 21 to 43 | CompArch_Notes_L21_L43.html | L21, L25, L30, L37, L42 | 276 | 0 | 13.2 MB of 25 MB |

## 5. Files not used

- lab sheet; user chose to leave the labs out of the lecture notes (2026-12-06): labs/Lab1_Sheet_Final.pdf; labs/Lab_Sheet_2_Final.pdf; labs/Lab_Sheet_3_Final.pdf; labs/Lab4_sheet_aludesign.pdf; labs/Lab5_sheet_registerfile.pdf; labs/Lab_Sheet_6_Single_Cycle_Datapath_Final.pdf
- booklet made earlier; user chose to ignore (2026-12-06): lab-exam-prep/Booklet1_Verilog_for_the_Lab.pdf; lab-exam-prep/Booklet2_MIPS_ISA_ALU_Datapath.pdf; lab-exam-prep/Booklet3_Pipelining_Prediction_Caches.pdf; lab-exam-prep/Booklet4_Past_Papers_and_Mocks_Worked.pdf
- set aside by the inventory (31): lab-exam-prep/practice/lab-2/ADDSUB.v (not a document); lab-exam-prep/practice/lab-2/bcd_gate.v (not a document); lab-exam-prep/practice/lab-2/COMP_4bit.v (not a document); lab-exam-prep/practice/lab-2/COUNTER_4bit.v (not a document); lab-exam-prep/practice/lab-2/decoder.v (not a document); lab-exam-prep/practice/lab-2/FADDER_8bit.v (not a document); lab-exam-prep/practice/lab-2/FADDER.v (not a document); lab-exam-prep/practice/lab-3/DFF_ASYNC.v (not a document); lab-exam-prep/practice/lab-3/DFF_SYNC.v (not a document); lab-exam-prep/practice/lab-3/mealy.v (not a document); lab-exam-prep/practice/lab-3/SERIAL_ADDER.v (not a document); lab-exam-prep/practice/lab-3/SHIFTREG.v (not a document); lab-exam-prep/practice/lab-4/ALU.v (not a document); lab-exam-prep/practice/lab-4/OR_32bit.v (not a document); lab-exam-prep/practice/lab-5/D_FF.v (not a document); lab-exam-prep/practice/lab-5/REG_32bit.v (not a document); lab-exam-prep/practice/lab-5/REGFILE.v (not a document); lab-exam-prep/practice/pyq/23_24.v (not a document); lab-exam-prep/practice/pyq/24_25.v (not a document); lab-exam-prep/practice/pyq/25_26.v (not a document); lab-exam-prep/practice/pyq/pyq (not a document); lab-exam-prep/solutions/lab2022_encrypt.expected.txt (not a document); lab-exam-prep/solutions/lab2022_encrypt.v (not a document); lab-exam-prep/solutions/lab2025_branch_predictor.expected.txt (not a document); lab-exam-prep/solutions/lab2025_branch_predictor.v (not a document); lab-exam-prep/solutions/mockA_direct_mapped_cache.expected.txt (not a document); lab-exam-prep/solutions/mockA_direct_mapped_cache.v (not a document); lab-exam-prep/solutions/mockB_mini_datapath.expected.txt (not a document); lab-exam-prep/solutions/mockB_mini_datapath.v (not a document); lab-exam-prep/solutions/mockC_forwarding_hazard.expected.txt (not a document); and 1 more (inventory.json)

## 6. Textbook chapters that will be read

- none

