# Slide coverage audit

Generated 2026-12-06 by `node web-app/scripts/slide-audit.ts` from the `{slides:...}` markers in `web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. Rerunning it regenerates every column except Verdict, which is kept per slide.

How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.

Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide's content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.

| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |
|---|---|---|---|---|---|---|---|
| L1-1 | Computer Architecture (CS F342) | 116 | part1.md:1 | 8% | 46% | check |  |
| L1-2 | BITS Pilani | 102 |  |  | 77% | skipped |  |
| L1-3 | Today's Agenda | 128 | part1.md:5 | 50% | 71% | check |  |
| L1-4 | Course Administration | 192 | part1.md:9 | 48% | 76% | check |  |
| L1-5 | Introduction | 224 | part1.md:13 | 36% | 86% | check |  |
| L1-6 | What is Moore's Law? | 309 | part1.md:17, part1.md:63 | 56% | 79% | check |  |
| L1-7 | A Visualization of Moore's Law [.1] | 185 | part1.md:27 | 10% | 67% | check |  |
| L1-8 | Moore's Law Visualization [..2] | 78 | part1.md:31 | 20% | 60% | check |  |
| L1-9 | Uniprocessor Performance (Single Core) | 85 | part1.md:43 | 45% | 73% | check |  |
| L1-10 | Feature Size - Size of a transistor on a chip | 110 | part1.md:55 | 43% | 79% | check |  |
| L1-11 | Average Transistor Cost Per Year | 79 | part1.md:59 | 33% | 75% | check |  |
| L1-12 | Five Components of a Computer | 76 | part1.md:101, part1.md:105 | 40% | 70% | check |  |
| L1-13 | Our Focus will be… | 340 | part1.md:117 | 49% | 80% | check |  |
| L1-14 | The Instruction Set: A Critical Interface | 168 | part1.md:121 | 64% | 86% |  |  |
| L1-15 | What is Computer Architecture? | 124 | part1.md:131, part1.md:147 | 67% | 75% |  |  |
| L1-16 | Course Outline | 252 | part1.md:143 | 54% | 85% | check |  |
| L1-17 | Why Performance? | 458 | part1.md:190 | 31% | 90% | check |  |
| L1-18 | Defining Performance | 105 | part1.md:194 | 25% | 75% | check |  |
| L1-19 | Computer Performance: TIME, TIME, TIME | 362 | part1.md:205, part1.md:346 | 63% | 85% |  |  |
| L1-20 | Execution Time | 423 | part1.md:212 | 56% | 87% | check |  |
| L1-21 | Relative Performance | 231 | part1.md:229 | 48% | 81% | check |  |
| L1-22 | Clock Cycle | 302 | part1.md:262 | 56% | 84% | check |  |
| L1-23 | Performance Equation -I | 351 | part1.md:279 | 61% | 90% |  |  |
| L1-24 | Example | 194 | part1.md:296, part1.md:393 | 52% | 78% | check |  |
| L1-25 | How many cycles are required for a program? | 467 | part1.md:318 | 60% | 84% |  |  |
| L1-26 | Terminology | 365 | part1.md:328 | 56% | 84% | check |  |
| L1-27 | Performance Measure | 294 | part1.md:332 | 60% | 85% |  |  |
| L1-28 | Performance Equation - II | 241 | part1.md:431 | 67% | 88% |  |  |
| L1-29 | CPI Example-1 | 231 | part1.md:489 | 65% | 87% |  |  |
| L1-30 | More on CPI | 135 | part1.md:525, part1.md:739 | 47% | 82% | check |  |
| L1-31 | CPI Example-2 | 339 | part1.md:554 | 62% | 85% |  |  |
| L1-32 | MIPS Rate | 162 | part1.md:610 | 72% | 83% |  |  |
| L1-33 | MIPS Rate Example | 104 | part1.md:654, part1.md:791 | 57% | 79% | check |  |
| L1-34 | CPI Example-2 (Revisit) | 327 | part1.md:703 | 48% | 80% | check |  |
| L1-35 | Performance Summary | 219 | part1.md:726, part1.md:848 | 59% | 82% | check |  |
| L1-36 | Benchmarks | 381 | part1.md:886, part1.md:890 | 76% | 90% |  |  |
| L1-37 | SPEC (Standard Performance Evaluation | 361 | part1.md:894 | 39% | 82% | check |  |
| L1-38 | SPEC History | 555 | part1.md:898 | 62% | 91% |  |  |
| L1-39 | CINT2000 (Integer component of SPEC | 90 | part1.md:909 | 23% | 77% | check |  |
| L1-40 | CFP2000 (Floating point component of | 95 | part1.md:915 | 29% | 79% | check |  |
| L1-41 | SPEC CPU Benchmark | 281 | part1.md:919 | 70% | 91% |  |  |
| L1-42 | SPECfp2000 Execution times for SUN Ultra 5 | 304 | part1.md:940, part1.md:979 | 71% | 88% |  |  |
| L1-43 | Amdahl's Law [.1] | 150 | part1.md:1026, part1.md:1030 | 65% | 82% |  |  |
| L1-44 | Amdahl's Law [..2] | 303 | part1.md:1038, part1.md:1138 | 47% | 65% | check |  |
| L1-45 | Example-2 | 421 | part1.md:1081, part1.md:1180 | 59% | 91% | check |  |
| L1-46 | Thank You! | 60 |  |  | 56% | skipped |  |
| L4-1 | Computer Architecture (CS F342) | 116 | part2.md:1 | 0% | 46% | check |  |
| L4-2 | BITS Pilani | 74 |  |  | 73% | skipped |  |
| L4-3 | Today's Agenda | 154 | part2.md:5 | 44% | 75% | check |  |
| L4-4 | Instructions | 416 | part2.md:9 | 40% | 83% | check |  |
| L4-5 | MIPS Arithmetic | 236 | part2.md:15 | 62% | 88% |  |  |
| L4-6 | MIPS Arithmetic: Example | 393 | part2.md:27 | 70% | 93% |  |  |
| L4-7 | MIPS Arithmetic | 328 | part2.md:63 | 57% | 91% | check |  |
| L4-8 | Registers vs. Memory | 361 | part2.md:69 | 48% | 84% | check |  |
| L4-9 | MIPS Registers | 444 | part2.md:83 | 89% | 95% |  |  |
| L4-10 | Memory Organization [.1] | 358 | part2.md:146, part2.md:150 | 48% | 85% | check |  |
| L4-11 | Memory Organization [..2] | 398 | part2.md:154 | 50% | 78% | check |  |
| L4-12 | Load/Store Instructions | 313 | part2.md:172 | 58% | 90% | check |  |
| L4-13 | MIPS Assembly Example | 281 | part2.md:197 | 68% | 89% |  |  |
| L4-14 | R-Type Instruction in MIPS | 472 | part2.md:295 | 77% | 91% |  |  |
| L4-15 | R-Type Instruction Encoding | 262 | part2.md:324 | 78% | 89% |  |  |
| L4-16 | I-Type Instruction in MIPS | 476 | part2.md:402, part2.md:700 | 68% | 94% |  |  |
| L4-17 | MIPS Encoding: I-Type | 257 | part2.md:433 | 62% | 88% |  |  |
| L4-18 | MIPS Encoding: I-Type | 290 | part2.md:488, part2.md:603 | 79% | 89% |  |  |
| L4-19 | Control: Conditional Branch | 409 | part2.md:719, part2.md:723 | 69% | 93% |  |  |
| L4-20 | Addresses in Branch [.1] | 454 | part2.md:740 | 49% | 92% | check |  |
| L4-21 | Addresses in Branch [..2] | 346 | part2.md:744 | 53% | 88% | check |  |
| L4-22 | BEQ/BNE uses I-Type | 297 | part2.md:752 | 61% | 88% |  |  |
| L4-23 | Control: Unconditional Branch (Jump) | 380 | part2.md:779 | 63% | 93% |  |  |
| L4-24 | Addresses in Jump | 634 | part2.md:793 | 64% | 86% |  |  |
| L4-25 | SPIM - The MIPS Simulator | 379 | part2.md:813 | 71% | 93% |  |  |
| L4-26 | Constants | 348 | part2.md:892, part2.md:896 | 37% | 89% | check |  |
| L4-27 | Immediate Operands | 242 | part2.md:900 | 65% | 87% |  |  |
| L4-28 | How about larger constants? | 476 | part2.md:916 | 54% | 91% | check |  |
| L4-29 | So far | 372 | part2.md:940 | 55% | 93% | check |  |
| L4-30 | Logical Operations | 226 | part2.md:954 | 52% | 87% | check |  |
| L4-31 | Shift Instructions | 285 | part2.md:968 | 50% | 86% | check |  |
| L4-32 | Shift Instructions: Example | 387 | part2.md:975 | 40% | 77% | check |  |
| L4-33 | AND Instruction | 340 | part2.md:992 | 61% | 91% |  |  |
| L4-34 | OR Instructions | 271 | part2.md:998 | 30% | 89% | check |  |
| L4-35 | slt (Set-less-than) Instruction | 310 | part2.md:1012 | 71% | 90% |  |  |
| L4-36 | Procedure Call Instructions | 313 | part2.md:1089, part2.md:1093 | 61% | 90% |  |  |
| L4-37 | JALR and JR uses R-Type | 367 | part2.md:1100 | 51% | 86% | check |  |
| L4-38 | MIPS Addressing Modes | 313 | part2.md:1121 | 59% | 81% | check |  |
| L4-39 | Overview of MIPS | 212 | part2.md:1141 | 53% | 90% | check |  |
| L4-40 | MIPS Assembly Language-Summay | 1153 | part2.md:1153 | 89% | 93% |  |  |
| L4-41 | Thank You! | 60 |  |  | 56% | skipped |  |
| L7-1 | Computer Architecture (CS F342) | 116 | part3.md:1 | 15% | 46% | check |  |
| L7-2 | BITS Pilani | 70 |  |  | 70% | skipped |  |
| L7-3 | Today's Agenda | 195 | part3.md:5 | 36% | 82% | check |  |
| L7-4 | Arithmetic | 228 | part3.md:9 | 25% | 75% | check |  |
| L7-5 | Unsigned Binary Integers | 244 | part3.md:13, part3.md:90 | 52% | 74% | check |  |
| L7-6 | 2's Complement Signed Integers | 292 | part3.md:26, part3.md:90 | 51% | 71% | check |  |
| L7-7 | MIPS 2's Complement | 634 | part3.md:53 | 38% | 53% | check |  |
| L7-8 | 2's Complement Operations | 339 | part3.md:68, part3.md:90 | 61% | 91% |  |  |
| L7-9 | 2's Complement Addition | 541 | part3.md:129, part3.md:200 | 56% | 92% | check |  |
| L7-10 | Effects of Overflow | 773 | part3.md:177, part3.md:200 | 57% | 92% | check |  |
| L7-11 | Multiplication | 271 | part3.md:247, part3.md:326 | 64% | 84% |  |  |
| L7-12 | Shift-Add Multiplier | 70 | part3.md:259, part3.md:326 | 45% | 73% | check |  |
| L7-13 | Multiplication in MIPS | 433 | part3.md:311, part3.md:326 | 79% | 93% |  |  |
| L7-14 | Division | 315 | part3.md:359, part3.md:443 | 51% | 89% | check |  |
| L7-15 | Division in MIPS | 538 | part3.md:429, part3.md:443 | 73% | 94% |  |  |
| L7-16 | Division Hardware | 110 | part3.md:377, part3.md:443 | 47% | 80% | check |  |
| L7-17 | Division Hardware | 160 | part3.md:383 | 53% | 84% | check |  |
| L7-18 | Floating Point | 255 | part3.md:477 | 49% | 77% | check |  |
| L7-19 | IEEE 754 Representation | 355 | part3.md:485, part3.md:916 | 76% | 90% |  |  |
| L7-20 | Single Precision Range | 333 | part3.md:524, part3.md:784 | 66% | 78% |  |  |
| L7-21 | Double Precision Range | 346 | part3.md:544 | 69% | 84% |  |  |
| L7-22 | Floating Point Precision | 265 | part3.md:571, part3.md:784 | 63% | 83% |  |  |
| L7-23 | Floating Point Example | 249 | part3.md:584, part3.md:820 | 57% | 77% | check |  |
| L7-24 | Denormalized Numbers | 248 | part3.md:675, part3.md:784 | 73% | 88% |  |  |
| L7-25 | IEEE 754 Encoding | 66 | part3.md:714, part3.md:864 | 45% | 73% | check |  |
| L7-26 | Floating Point Addition [Decimal] | 338 | part3.md:939, part3.md:943 | 59% | 92% | check |  |
| L7-27 | Floating Point Addition [Binary] | 398 | part3.md:954, part3.md:1064 | 61% | 84% |  |  |
| L7-28 | FP Addition Hardware | 69 | part3.md:982 | 27% | 73% | check |  |
| L7-29 | FP Addition Hardware | 69 | part3.md:988 | 9% | 73% | check |  |
| L7-30 | FP Addition Hardware | 69 | part3.md:992 | 18% | 73% | check |  |
| L7-31 | FP Addition Hardware | 69 | part3.md:996 | 9% | 73% | check |  |
| L7-32 | FP Addition Hardware | 69 | part3.md:1000 | 36% | 73% | check |  |
| L7-33 | FP Addition Hardware | 69 | part3.md:1000, part3.md:1064 | 45% | 73% | check |  |
| L7-34 | FP Multiplication | 406 | part3.md:1016, part3.md:1097 | 58% | 88% | check |  |
| L7-35 | FP Multiply Example [.1] | 85 | part3.md:1028, part3.md:1097 | 38% | 77% | check |  |
| L7-36 | FP Multiply Example [..2] | 85 | part3.md:1028 | 46% | 77% | check |  |
| L7-37 | FP Multiply Example […3] | 84 | part3.md:1028 | 46% | 77% | check |  |
| L7-38 | FP Multiply Example [….4] | 93 | part3.md:1028 | 42% | 75% | check |  |
| L7-39 | FP Multiply Example […..5] | 127 | part3.md:1028 | 44% | 81% | check |  |
| L7-40 | FP Multiply Example [……6] | 101 | part3.md:1028, part3.md:1097 | 47% | 80% | check |  |
| L7-41 | MIPS Hardware | 63 | part3.md:1134 | 30% | 70% | check |  |
| L7-42 | MIPS Floating POINT Registers | 338 | part3.md:1138, part3.md:1182 | 62% | 84% |  |  |
| L7-43 | MIPS Floating Point Instruction Overview | 366 | part3.md:1157 | 39% | 93% | check |  |
| L7-44 | FP Instructions in MIPS | 488 | part3.md:1161, part3.md:1182 | 83% | 93% |  |  |
| L7-45 | FP Instructions in MIPS | 170 | part3.md:1161, part3.md:1182 | 71% | 86% |  |  |
| L7-46 | FP Accurate Arithmetic | 391 | part3.md:1223 | 50% | 91% | check |  |
| L7-47 | Rounding With Guard Digits | 354 | part3.md:1231, part3.md:1286 | 65% | 86% |  |  |
| L7-48 | Better Precision with Sticky Bits | 371 | part3.md:1237, part3.md:1286 | 66% | 90% |  |  |
| L7-49 | IEEE Rounding Methods | 282 | part3.md:1259, part3.md:1286 | 77% | 90% |  |  |
| L7-50 | Next Class | 69 | part3.md:1323 | 33% | 75% | check |  |
| L7-51 | Thank You! | 60 |  |  | 56% | skipped |  |
| L10-1 | Computer Architecture (CS F342) | 116 | part4.md:1 | 0% | 46% | check |  |
| L10-2 | BITS Pilani | 70 |  |  | 75% | skipped |  |
| L10-3 | Today's Agenda | 115 | part4.md:5 | 41% | 76% | check |  |
| L10-4 | A Simple Multi-Function Logic Unit | 268 | part4.md:9 | 32% | 87% | check |  |
| L10-5 | Implementation with a Multiplexor | 190 | part4.md:15 | 45% | 85% | check |  |
| L10-6 | Adder Implementation | 438 | part4.md:31, part4.md:70 | 45% | 82% | check |  |
| L10-7 | Building a 32-bit ALU | 308 | part4.md:107, part4.md:111 | 53% | 71% | check |  |
| L10-8 | What about Subtraction (a - b) ? | 390 | part4.md:133, part4.md:152 | 45% | 75% | check |  |
| L10-9 | Tailoring the ALU to MIPS: | 650 | part4.md:199, part4.md:203, part4.md:378 | 68% | 85% |  |  |
| L10-10 | Supporting slt | 647 | part4.md:250, part4.md:428 | 43% | 81% | check |  |
| L10-11 | Tailoring the ALU to MIPS: | 308 | part4.md:267 | 52% | 88% | check |  |
| L10-12 | Supporting Test for Equality | 509 | part4.md:293, part4.md:338 | 56% | 76% | check |  |
| L10-13 | Conclusion | 566 | part4.md:329, part4.md:463 | 53% | 86% | check |  |
| L10-14 | Thank You! | 60 |  |  | 56% | skipped |  |
| L12-1 | Computer Architecture (CS F342) | 116 | part5.md:1 | 8% | 46% | check |  |
| L12-2 | Today's Agenda | 126 | part5.md:5 | 10% | 80% | check |  |
| L12-3 | Implementing MIPS | 384 | part5.md:9 | 44% | 92% | check |  |
| L12-4 | Processor Implementation Styles | 495 | part5.md:19 | 50% | 92% | check |  |
| L12-5 | Combinational Elements | 408 | part5.md:33 | 71% | 87% |  |  |
| L12-6 | State Elements on the Datapath: Register File | 439 | part5.md:52 | 59% | 88% | check |  |
| L12-7 | State Elements on the Datapath: Register File | 302 | part5.md:71 | 63% | 85% |  |  |
| L12-8 | Single-cycle Implementation of MIPS | 619 | part5.md:29 | 40% | 93% | check |  |
| L12-9 | Datapath: Instruction Fetch & PC Increment | 225 | part5.md:107, part5.md:111 | 47% | 82% | check |  |
| L12-10 | Instruction Fetch and PC Increment | 138 | part5.md:119 | 47% | 82% | check |  |
| L12-11 | Datapath: R-Type Instruction | 402 | part5.md:135 | 35% | 87% | check |  |
| L12-12 | Datapath: R-type Instruction | 190 | part5.md:139 | 69% | 90% |  |  |
| L12-13 | Datapath: Load/Store Instruction | 419 | part5.md:157 | 58% | 88% | check |  |
| L12-14 | Datapath: lw Instruction | 121 | part5.md:164 | 40% | 80% | check |  |
| L12-15 | Datapath: sw Instruction | 123 | part5.md:172 | 56% | 81% | check |  |
| L12-16 | Combining R-Type and Load/Store Datapaths | 207 | part5.md:190 | 58% | 88% | check |  |
| L12-17 | Adding Instruction Fetch Datapath | 460 | part5.md:199 | 50% | 93% | check |  |
| L12-18 | Datapath: Branch Instruction | 267 | part5.md:216 | 68% | 89% |  |  |
| L12-19 | Datapath: Branch Instruction | 232 | part5.md:227 | 69% | 93% |  |  |
| L12-20 | Complete Datapath: Single Cycle | 215 | part5.md:284, part5.md:288 | 54% | 88% | check |  |
| L12-21 | Execution of add Instruction | 266 | part5.md:315, part5.md:319 | 59% | 92% | check |  |
| L12-22 | Execution of lw Instruction | 269 | part5.md:333 | 64% | 92% |  |  |
| L12-23 | Execution of sw Instruction | 269 | part5.md:365 | 54% | 92% | check |  |
| L12-24 | Execution of beq Instruction | 270 | part5.md:379 | 69% | 92% |  |  |
| L12-25 | Thank You! | 60 |  |  | 56% | skipped |  |
| L13-1 | Computer Architecture (CS F342) | 116 | part6.md:1 | 0% | 46% | check |  |
| L13-2 | Today's Agenda | 113 | part6.md:5 | 43% | 71% | check |  |
| L13-3 | ALU Control Unit | 503 | part6.md:9, part6.md:152 | 78% | 93% |  |  |
| L13-4 | ALU Control | 430 | part6.md:34, part6.md:110 | 71% | 94% |  |  |
| L13-5 | ALU Control Bits Setting | 281 | part6.md:53, part6.md:110 | 74% | 90% |  |  |
| L13-6 | Comments | 248 | part6.md:78, part6.md:152 | 43% | 83% | check |  |
| L13-7 | Main Controller | 305 | part6.md:176 | 55% | 93% | check |  |
| L13-8 | Datapath with Control Signals | 528 | part6.md:190 | 13% | 94% | check |  |
| L13-9 | Datapath with Control I | 665 | part6.md:194 | 78% | 95% |  |  |
| L13-10 | Datapath with Control II PCSrc cannot be | 665 | part6.md:231, part6.md:305, part6.md:342 | 52% | 93% | check |  |
| L13-11 | Control Signals: | 386 | part6.md:235 | 52% | 94% | check |  |
| L13-12 | Control Signals: | 363 | part6.md:235, part6.md:342 | 54% | 94% | check |  |
| L13-13 | Control Signals: | 363 | part6.md:235, part6.md:342 | 54% | 94% | check |  |
| L13-14 | Control Signals: | 372 | part6.md:235, part6.md:342 | 54% | 94% | check |  |
| L13-15 | Datapath with Control III | 706 | part6.md:261, part6.md:305, part6.md:395 | 67% | 88% |  |  |
| L13-16 | Datapath Executing j | 67 | part6.md:268, part6.md:305, part6.md:395 | 22% | 67% | check |  |
| L13-17 | Implementation: Main Control Block | 513 | part6.md:280, part6.md:363 | 73% | 90% |  |  |
| L13-18 | R-type Instruction: Step 1 | 542 | part6.md:428, part6.md:432 | 22% | 94% | check |  |
| L13-19 | R-type Instruction: Step 2 | 548 | part6.md:438 | 26% | 94% | check |  |
| L13-20 | R-type Instruction: Step 3 | 536 | part6.md:442 | 12% | 94% | check |  |
| L13-21 | R-type Instruction: Step 4 | 522 | part6.md:446 | 17% | 94% | check |  |
| L13-22 | Single-cycle Implementation Notes | 471 | part6.md:450 | 43% | 93% | check |  |
| L13-23 | Load Instruction Steps | 480 | part6.md:464 | 55% | 93% | check |  |
| L13-24 | Load Instruction | 489 | part6.md:473 | 2% | 93% | check |  |
| L13-25 | Branch Instruction Steps | 425 | part6.md:477 | 48% | 93% | check |  |
| L13-26 | Branch Instruction | 491 | part6.md:485 | 29% | 93% | check |  |
| L13-27 | Single-Cycle Design Problems | 423 | part6.md:497 | 46% | 89% | check |  |
| L13-28 | Example: Fixed-period clock vs. Variable period | 871 | part6.md:504, part6.md:580, part6.md:619 | 52% | 91% | check |  |
| L13-29 | Solution | 457 | part6.md:514, part6.md:580, part6.md:619 | 69% | 88% |  |  |
| L13-30 | Fixing the problem with single-cycle designs | 416 | part6.md:570, part6.md:619 | 46% | 83% | check |  |
| L13-31 | Thank You! | 60 |  |  | 56% | skipped |  |
| L14-1 | Computer Architecture (CS F342) | 116 | part7.md:1 | 0% | 46% | check |  |
| L14-2 | Today's Agenda | 106 | part7.md:5 | 29% | 71% | check |  |
| L14-3 | Multicycle Approach | 624 | part7.md:9 | 62% | 90% |  |  |
| L14-4 | Multicycle Approach PCSrc | 650 | part7.md:23 | 47% | 92% | check |  |
| L14-5 | Multicycle Datapath | 497 | part7.md:45, part7.md:63 | 69% | 91% |  |  |
| L14-6 | Breaking instructions into steps | 452 | part7.md:98 | 72% | 92% |  |  |
| L14-7 | Step 1: Instruction Fetch & PC | 271 | part7.md:110 | 25% | 79% | check |  |
| L14-8 | Step 2: Instruction Decode and Register | 257 | part7.md:121, part7.md:398 | 65% | 91% |  |  |
| L14-9 | Step 3: Execution, Address Computation or | 328 | part7.md:133 | 66% | 91% |  |  |
| L14-10 | Step 4: Memory access or R-type Instruction | 279 | part7.md:142, part7.md:321 | 56% | 88% | check |  |
| L14-11 | Step 5: Memory Read Completion (WB) | 384 | part7.md:150, part7.md:362 | 55% | 89% | check |  |
| L14-12 | Summary of Instruction Execution | 621 | part7.md:160, part7.md:280 | 58% | 94% | check |  |
| L14-13 | Multicycle Execution Step (1): | 119 | part7.md:186 | 40% | 80% | check |  |
| L14-14 | Multicycle Execution Step (2): | 236 | part7.md:200 | 66% | 90% |  |  |
| L14-15 | Multicycle Execution Step (3): | 163 | part7.md:212 | 38% | 88% | check |  |
| L14-16 | Multicycle Execution Step (3): | 139 | part7.md:216 | 40% | 85% | check |  |
| L14-17 | Multicycle Execution Step (3): | 138 | part7.md:228 | 33% | 87% | check |  |
| L14-18 | Multicycle Execution Step (3): | 166 | part7.md:232 | 42% | 88% | check |  |
| L14-19 | Multicycle Execution Step (4): | 153 | part7.md:244 | 30% | 87% | check |  |
| L14-20 | Multicycle Execution Step (4): | 133 | part7.md:248 | 32% | 84% | check |  |
| L14-21 | Multicycle Execution Step (4): | 149 | part7.md:260 | 32% | 86% | check |  |
| L14-22 | Multicycle Execution Step (5): | 156 | part7.md:264 | 48% | 88% | check |  |
| L14-23 | Multicycle Datapath with Control - I | 152 | part7.md:432, part7.md:436 | 50% | 81% | check |  |
| L14-24 | Multicycle Datapath with Control IINew gates | 727 | part7.md:448 | 52% | 92% | check |  |
| L14-25 | Multicycle Control Step (1): Fetch | 367 | part7.md:483 | 23% | 84% | check |  |
| L14-26 | Multicycle Control Step (2): | 464 | part7.md:489 | 14% | 84% | check |  |
| L14-27 | Multicycle Control Step (3): | 398 | part7.md:493, part7.md:553 | 43% | 85% | check |  |
| L14-28 | Multicycle Control Step (3): | 374 | part7.md:497 | 16% | 84% | check |  |
| L14-29 | Multicycle Control Step (3): | 384 | part7.md:501, part7.md:588 | 25% | 84% | check |  |
| L14-30 | Multicycle Execution Step (3): | 389 | part7.md:505 | 12% | 83% | check |  |
| L14-31 | Multicycle Control Step (4): | 380 | part7.md:509 | 8% | 83% | check |  |
| L14-32 | Multicycle Execution Steps (4) | 381 | part7.md:513 | 12% | 83% | check |  |
| L14-33 | Multicycle Control Step (4): | 376 | part7.md:517 | 14% | 82% | check |  |
| L14-34 | Multicycle Execution Steps (5) | 385 | part7.md:521, part7.md:625 | 44% | 84% | check |  |
| L14-35 | Thank You! | 60 |  |  | 56% | skipped |  |
| L16-1 | Computer Architecture (CS F342) | 116 | part8.md:1 | 0% | 46% | check |  |
| L16-2 | Today's Agenda | 109 | part8.md:5 |  | 73% |  |  |
| L16-3 | Implementing Control | 336 | part8.md:7 | 36% | 75% | check |  |
| L16-4 | Review: Finite State Machines | 349 | part8.md:11 | 46% | 88% | check |  |
| L16-5 | FSM Control: High-level View | 622 | part8.md:27 | 41% | 94% | check |  |
| L16-6 | FSM Control: Memory Reference | 319 | part8.md:33 | 65% | 91% |  |  |
| L16-7 | FSM Control: R-type Instruction | 247 | part8.md:51 | 54% | 88% | check |  |
| L16-8 | FSM Control: Branch Instruction | 894 | part8.md:56 | 14% | 82% | check |  |
| L16-9 | FSM Control: Jump Instruction | 854 | part8.md:60 | 18% | 81% | check |  |
| L16-10 | FSM Control: Complete View | 704 | part8.md:74 | 44% | 95% | check |  |
| L16-11 | Question | 286 | part8.md:156, part8.md:158 | 52% | 87% | check |  |
| L16-12 | Example: Example: CPI in a multicycle CPU | 255 | part8.md:187 | 45% | 91% | check |  |
| L16-13 | Solution | 59 | part8.md:204 | 0% | 67% | check |  |
| L16-14 | Multicycle Datapath with Control II | 82 | part8.md:96 | 42% | 75% | check |  |
| L16-15 | FSM Control: | 499 | part8.md:247, part8.md:249 | 37% | 80% | check |  |
| L16-16 | Logic Equation for Control Unit Instruction decode/ | 564 | part8.md:261 | 36% | 94% | check |  |
| L16-17 | Truth Table for Next-State [.1] | 78 | part8.md:282 | 17% | 75% | check |  |
| L16-18 | Truth Table for Next-State [..2] | 79 | part8.md:299 | 17% | 75% | check |  |
| L16-19 | Example of Combinational Circuit | 136 | part8.md:307 | 13% | 81% | check |  |
| L16-20 | Truth Table for 16 Control Signals | 78 | part8.md:319 | 17% | 75% | check |  |
| L16-21 | FSM Control: | 436 | part8.md:325 | 28% | 70% | check |  |
| L16-22 | FSM Control: ROM Implementation | 463 | part8.md:337 | 19% | 81% | check |  |
| L16-23 | FSM Control: ROM vs. PLA | 492 | part8.md:342 | 40% | 88% | check |  |
| L16-24 | Microprogramming Control [.1] | 878 | part8.md:416, part8.md:418 | 20% | 90% | check |  |
| L16-25 | Microprogramming Control [..2] | 679 | part8.md:422 | 33% | 89% | check |  |
| L16-26 | Control Microprogram | 618 | part8.md:437 | 75% | 94% |  |  |
| L16-27 | Implementing the Microprogram | 76 | part8.md:464 | 22% | 67% | check |  |
| L16-28 | Implementing the Address Select Logic | 82 | part8.md:468 | 27% | 73% | check |  |
| L16-29 | Microcode: Trade-offs | 514 | part8.md:489 | 38% | 88% | check |  |
| L16-30 | Exception Handling | 66 | part8.md:542, part8.md:544 | 11% | 67% | check |  |
| L16-31 | Multicycle Control FSM with Exception | 90 | part8.md:555 | 33% | 75% | check |  |
| L16-32 | Computer Architecture CS F342 BITS Pilani, Pilani Campus | 49 | part8.md:573 | 0% | 57% | check |  |
| L16-33 | Summary | 587 | part8.md:591 | 11% | 89% | check |  |
| L16-34 | Thank You! | 60 |  |  | 56% | skipped |  |
| L18-1 | Computer Architecture (CS F342) | 116 | part9.md:1 | 0% | 46% | check |  |
| L18-2 | Today's Agenda | 167 | part9.md:5 | 37% | 79% | check |  |
| L18-3 | Pipelining | 277 | part9.md:9 | 48% | 87% | check |  |
| L18-4 | Pipelined vs. Single-Cycle Instruction Execution: | 681 | part9.md:39 | 53% | 86% | check |  |
| L18-5 | Pipelining: Keep in Mind | 275 | part9.md:88 | 68% | 89% |  |  |
| L18-6 | MIPS Pipelining | 470 | part9.md:179 | 76% | 91% |  |  |
| L18-7 | Pipelining MIPS | 515 | part9.md:223 | 44% | 91% | check |  |
| L18-8 | Structural Hazards | 599 | part9.md:245, part9.md:438 | 68% | 94% |  |  |
| L18-9 | Control Hazards | 469 | part9.md:261 | 61% | 92% |  |  |
| L18-10 | Control Hazards | 592 | part9.md:279 | 46% | 92% | check |  |
| L18-11 | Control Hazards | 552 | part9.md:307, part9.md:483 | 68% | 92% |  |  |
| L18-12 | Data Hazards | 474 | part9.md:335 | 71% | 85% |  |  |
| L18-13 | Data Hazards | 538 | part9.md:363 | 56% | 91% | check |  |
| L18-14 | Data Hazards | 538 | part9.md:369, part9.md:517 | 61% | 91% |  |  |
| L18-15 | Reordering Code to Avoid Pipeline Stall | 243 | part9.md:390, part9.md:571 | 64% | 88% |  |  |
| L18-16 | Pipelined Datapath | 481 | part9.md:637 | 48% | 94% | check |  |
| L18-17 | Pipelined Datapath | 68 | part9.md:653 | 20% | 70% | check |  |
| L18-18 | Review - Single-Cycle Datapath "Steps" | 294 | part9.md:667 | 80% | 93% |  |  |
| L18-19 | Pipelined Datapath - Key Idea | 298 | part9.md:691 | 62% | 92% |  |  |
| L18-20 | Pipelined Datapath | 284 | part9.md:699 | 59% | 93% | check |  |
| L18-21 | Pipelined Datapath | 330 | part9.md:735 | 43% | 94% | check |  |
| L18-22 | IF for Load, Store, … | 68 | part9.md:746, part9.md:760 | 30% | 70% | check |  |
| L18-23 | ID for Load, Store, … | 68 | part9.md:760 | 36% | 73% | check |  |
| L18-24 | EX for Load | 60 | part9.md:760 | 30% | 70% | check |  |
| L18-25 | MEM for Load | 61 | part9.md:760 | 30% | 70% | check |  |
| L18-26 | WB for Load | 79 | part9.md:760, part9.md:784 | 46% | 77% | check |  |
| L18-27 | Corrected Datapath for Load | 75 | part9.md:792 | 36% | 73% | check |  |
| L18-28 | EX for Store | 61 | part9.md:804, part9.md:810, part9.md:853 | 40% | 70% | check |  |
| L18-29 | MEM for Store | 62 | part9.md:810 | 30% | 70% | check |  |
| L18-30 | WB for Store | 61 | part9.md:810 | 30% | 70% | check |  |
| L18-31 | Bug in the Datapath | 261 | part9.md:820, part9.md:890 | 57% | 92% | check |  |
| L18-32 | Corrected Datapath | 323 | part9.md:826 | 55% | 93% | check |  |
| L18-33 | Pipelined Example | 162 | part10.md:1, part10.md:5, part10.md:9 | 63% | 90% |  |  |
| L18-34 | Single-Clock-Cycle Diagram: Clock Cycle 1 | 90 | part10.md:22 | 31% | 77% | check |  |
| L18-35 | Single-Clock-Cycle Diagram: Clock Cycle 2 | 92 | part10.md:26 | 36% | 79% | check |  |
| L18-36 | Single-Clock-Cycle Diagram: Clock Cycle 3 | 95 | part10.md:30 | 47% | 80% | check |  |
| L18-37 | Single-Clock-Cycle Diagram: Clock Cycle 4 | 98 | part10.md:42 | 50% | 81% | check |  |
| L18-38 | Single-Clock-Cycle Diagram: Clock Cycle 5 | 98 | part10.md:54 | 56% | 81% | check |  |
| L18-39 | Single-Clock-Cycle Diagram: Clock Cycle 6 | 96 | part10.md:70 | 40% | 80% | check |  |
| L18-40 | Single-Clock-Cycle Diagram: Clock Cycle 7 | 94 | part10.md:74 | 36% | 79% | check |  |
| L18-41 | Single-Clock-Cycle Diagram: Clock Cycle 8 | 91 | part10.md:78 | 38% | 77% | check |  |
| L18-42 | Alternative View - Multiple-Clock-Cycle Diagram | 233 | part10.md:90, part10.md:128 | 62% | 89% |  |  |
| L18-43 | Notes | 607 | part10.md:106, part10.md:174, part10.md:208 | 54% | 88% | check |  |
| L18-44 | Recall Single-Cycle Control - the Datapath | 495 | part10.md:242, part10.md:246 | 34% | 94% | check |  |
| L18-45 | Recall Single-Cycle - ALU Control | 534 | part10.md:250 | 42% | 93% | check |  |
| L18-46 | Recall Single-Cycle - Control Signals | 1114 | part10.md:254 | 8% | 91% | check |  |
| L18-47 | Pipeline Control | 623 | part10.md:258 | 43% | 85% | check |  |
| L18-48 | Pipelined Datapath with Control - I | 495 | part10.md:267 | 49% | 94% | check |  |
| L18-49 | Pipeline Control Signals | 506 | part10.md:279, part10.md:434 | 44% | 91% | check |  |
| L18-50 | Pipeline Control Implementation | 442 | part10.md:290, part10.md:397, part10.md:467 | 60% | 88% | check |  |
| L18-51 | Pipelined Datapath with Control - II | 531 | part10.md:309, part10.md:538 | 50% | 92% | check |  |
| L18-52 | Pipelined Execution and Control | 201 | part10.md:325 | 58% | 85% | check |  |
| L18-53 | I F : lw $ 1 0 , 2 0 ( $ 1 ) ID : b e fo r e < 1 > E X : b e fo re < 2 > M E M : b e fo r e < 3 > W B : b e fo re < 4 > | 520 | part10.md:346 | 10% | 92% | check |  |
| L18-54 | IF : s u b $ 1 1 , $ 2 , $ 3 I D : lw $ 1 0 , 2 0 ( $ 1 ) E X : b e fo re < 1 > M E M : b e fo r e < 2 > W B : b e f o re < 3 > | 541 | part10.md:350 | 22% | 90% | check |  |
| L18-55 | IF : a n d $ 1 2 , $ 4 , $ 5 ID : s u b $ 1 1 , $ 2 , $ 3 E X : lw $ 1 0 , . . . M E M : b e fo r e < 1 > W B : b e fo r e < 2 > | 546 | part10.md:354 | 29% | 90% | check |  |
| L18-56 | IF : o r $ 1 3 , $ 6 , $ 7 ID : a n d $ 1 2 , $ 2 , $ 3 E X : sub $1 1, . . . M E M : lw $ 1 0 , . . . W B : b e fo r e < 1 > | 548 | part10.md:358 | 33% | 92% | check |  |
| L18-57 | IF : a dd $ 1 4 , $ 8 , $ 9 ID : o r $ 1 3 , $ 6 , $ 7 E X : and $12, . . . M E M : sub $1 1, . . . W B : lw $ 1 0 , . . . | 552 | part10.md:362 | 38% | 92% | check |  |
| L18-58 | I F : a fte r< 1 > ID : a d d $ 1 4 , $ 8 , $ 9 E X : or $13 , . . . M E M : and $12, . . . W B : su b $ 1 1 , . . . | 550 | part10.md:366, part10.md:500 | 54% | 90% | check |  |
| L18-59 | I F : a fte r < 2 > I D : a fte r< 1 > E X : add $ 14, . . . M E M : or $ 1 3 , . . . W B: and $1 2, . . . | 529 | part10.md:370 | 22% | 92% | check |  |
| L18-60 | I F : a fte r < 3 > I D : a fte r< 2 > E X : a fte r < 1 > M E M : add $14, . . . W B : or $ 13 , . . . | 521 | part10.md:374 | 18% | 92% | check |  |
| L18-61 | Pipelined Execution and Control | 546 | part10.md:378 | 43% | 88% | check |  |
| L18-62 | Thank You! | 60 |  |  | 56% | skipped |  |

## Details

### L1-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L1-1.webp](../../web-content/slides/L1-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part1.md:1: A computer architect designs hardware to run programs quickly, reliably and at reasonable cost. Understanding why one computer runs a program faster than another links hardware technology to clear...

Best unmarked candidates:

- part1.md:139 (0.05, The Instruction Set Interface and...): Start at the wide green bar in the middle, which marks the instruction set architecture boundary. Look above it to...
- part1.md:133 (0.05, The Instruction Set Interface and...): Slide 15 defines computer architecture as the combination of two halves: the ISA plus machine organization (the...

### L1-2: BITS Pilani

Preview: [../../web-content/slides/L1-2.webp](../../web-content/slides/L1-2.webp). Content words: 13. Flags: skipped.

```text
BITS Pilani
Pilani Campus
First Semester 2026-2027
Lecture 1-3 [Course Introduction and CPU Performance
Measurement]
```

Skipped: semester and lecture title slide; no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part1.md:1226 (0.07, Quick Revision: Introduction and CPU...): Technology, computer structure and Performance Equation I Concept Key formula or rule Where :- :- :- Moore's Law...
- part1.md:1237 (0.07, Quick Revision: Introduction and CPU...): Performance Equation II, MIPS rate, SPEC and Amdahl's Law Concept Key formula or rule Where :- :- :- Performance...

### L1-3: Today's Agenda

Preview: [../../web-content/slides/L1-3.webp](../../web-content/slides/L1-3.webp). Content words: 14. Flags: check.

```text
Today's Agenda
Course Administration
Course Overview
Introduction
Computer Performance
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:5: Slide 3 opens with the course agenda: course administration, course overview, an introduction to computer technology and computer performance.

Best unmarked candidates:

- part1.md:145 (0.03, The Instruction Set Interface and...): Slide 16 maps the semester's course outline directly onto these layers. The topics move from performance issues and...
- part1.md:11 (0.03, Course Scope, Technology Trends and...): Slide 4 sets the semester logistics. Lab sessions begin on 18 August 2026. The evaluation weights are Midsem Exam at...

### L1-4: Course Administration

Preview: [../../web-content/slides/L1-4.webp](../../web-content/slides/L1-4.webp). Content words: 25. Flags: check.

```text
Course Administration
Lab Sessions
- Will be started from 18th AUG 2026
Evaluation Plan
- Midsem Exam [30%], Lab Exam [22%],
- Lab Participation [03%], Compre Exam [45%]
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:9: Slide 4 sets the semester logistics. Lab sessions begin on 18 August 2026. The evaluation weights are Midsem Exam at 30 % , Lab Exam at 22 % , Lab Participation at 3 % and Comprehensive Exam at 45...

Best unmarked candidates:

- part1.md:7 (0.18, Course Scope, Technology Trends and...): Slide 3 opens with the course agenda: course administration, course overview, an introduction to computer technology...
- part1.md:57 (0.03, Uniprocessor Performance, Feature...): How did manufacturers pack billions of transistors onto one chip while making each transistor far cheaper? Slide 10...

### L1-5: Introduction

Preview: [../../web-content/slides/L1-5.webp](../../web-content/slides/L1-5.webp). Content words: 28. Flags: check.

```text
Introduction
Rapidly Changing Field
- Vacuum tube -> transistor -> IC -> VLSI
- In less than 20 years there is 2000 times cost reduction
- During the same period the performance has gone up
by more than 2000 times
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:13: Computing hardware has changed rapidly over a few decades. Slide 5 summarizes four technology generations in sequence: vacuum tubes gave way to discrete transistors, then integrated circuits, and...

Best unmarked candidates:

- part1.md:1226 (0.12, Quick Revision: Introduction and CPU...): Technology, computer structure and Performance Equation I Concept Key formula or rule Where :- :- :- Moore's Law...
- part1.md:1237 (0.11, Quick Revision: Introduction and CPU...): Performance Equation II, MIPS rate, SPEC and Amdahl's Law Concept Key formula or rule Where :- :- :- Performance...

### L1-6: What is Moore's Law?

Preview: [../../web-content/slides/L1-6.webp](../../web-content/slides/L1-6.webp). Content words: 34. Flags: check.

```text
What is Moore's Law?
Moore's Law was first postulated in 1965 by Gordon Moore, a
former CEO of Intel.
The number of transistors
in an integrated circuit will
double every two years.
"It can't continue forever. The nature of
exponentials is that you push them out and
eventually disaster happens."
- Gordon Moore 6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:17: Why did chip capacity expand so rapidly? In 1965, Gordon Moore (a former Intel chief executive) observed a steady doubling trend that became known as Moore's Law ( Slide 6 ). The number of...
- part1.md:63: Estimating transistor growth under Moore's Law Suppose a microprocessor built in 1995 contains 2.5 10 6 transistors. - (a) Assuming transistor counts double strictly every 2 years under Moore's...

Best unmarked candidates:

- part1.md:35 (0.24, From Vacuum Tubes to Moore's Law): l1-moores-law-trend Moore's Law trend redrawn from Slides 7 and 8: transistor counts per chip on a logarithmic...
- part1.md:29 (0.21, From Vacuum Tubes to Moore's Law): Slide 7 plots microprocessor transistor counts across five decades, from the Intel 4004 in 1971 to modern...

### L1-7: A Visualization of Moore's Law [.1]

Preview: [../../web-content/slides/L1-7.webp](../../web-content/slides/L1-7.webp). Content words: 21. Flags: check.

```text
A Visualization of Moore's Law [.1]
We can see exponential
relationship between the year
of manufacture and the
transistor count.
Source: ourworldindata.org 7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:27: Slide 7 plots microprocessor transistor counts across five decades, from the Intel 4004 in 1971 to modern billion-transistor processors.

Best unmarked candidates:

- part1.md:35 (0.72, From Vacuum Tubes to Moore's Law): l1-moores-law-trend Moore's Law trend redrawn from Slides 7 and 8: transistor counts per chip on a logarithmic...
- part1.md:33 (0.64, From Vacuum Tubes to Moore's Law): Slide 8 places that microprocessor curve alongside memory chips from 1 K to 4 G . redraws the microprocessor trend...

### L1-8: Moore's Law Visualization [..2]

Preview: [../../web-content/slides/L1-8.webp](../../web-content/slides/L1-8.webp). Content words: 10. Flags: check.

```text
Moore's Law Visualization [..2]
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:31: Slide 8 places that microprocessor curve alongside memory chips from 1 K to 4 G . redraws the microprocessor trend from Slide 7 and Slide 8 on a logarithmic scale.

Best unmarked candidates:

- part1.md:21 (0.18, From Vacuum Tubes to Moore's Law): Exponential doubling looks straight on a log scale Moore's Law is an empirical observation of transistor doubling...
- part1.md:25 (0.17, From Vacuum Tubes to Moore's Law): Gordon Moore himself warned about those limits on Slide 6 . It cannot continue forever, because pushing exponentials...

### L1-9: Uniprocessor Performance (Single Core)

Preview: [../../web-content/slides/L1-9.webp](../../web-content/slides/L1-9.webp). Content words: 11. Flags: check.

```text
Uniprocessor Performance (Single Core)
9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:43: More transistors per chip allowed computer architects to build faster single-core processors, called uniprocessors . Yet single-core speed did not grow at one fixed rate forever. Slide 9 tracks...

Best unmarked candidates:

- part1.md:65 (0.15, Uniprocessor Performance, Feature...): Estimating transistor growth under Moore's Law Suppose a microprocessor built in 1995 contains 2.5 10 6 transistors....
- part1.md:72 (0.15, Uniprocessor Performance, Feature...): Given. Initial transistor count N 0 = 2.5 10 6 in year 1995 , target year 2005 , and a doubling period of 2 years....

### L1-10: Feature Size - Size of a transistor on a chip

Preview: [../../web-content/slides/L1-10.webp](../../web-content/slides/L1-10.webp). Content words: 14. Flags: check.

```text
Feature Size - Size of a transistor on a chip
We are currently at 0.003 µm 10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:55: How did manufacturers pack billions of transistors onto one chip while making each transistor far cheaper? Slide 10 tracks feature size , the physical dimension of a single transistor on a chip....

Best unmarked candidates:

- part1.md:45 (0.22, Uniprocessor Performance, Feature...): More transistors per chip allowed computer architects to build faster single-core processors, called uniprocessors ....
- part1.md:61 (0.21, Uniprocessor Performance, Feature...): Shrinking transistors lets one silicon wafer hold vastly more switches, so Slide 11 shows average transistor cost...

### L1-11: Average Transistor Cost Per Year

Preview: [../../web-content/slides/L1-11.webp](../../web-content/slides/L1-11.webp). Content words: 12. Flags: check.

```text
Average Transistor Cost Per Year
11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:59: Shrinking transistors lets one silicon wafer hold vastly more switches, so Slide 11 shows average transistor cost dropping from about 1 in 1968 to under 0.000001 by 2002.

Best unmarked candidates:

- part1.md:65 (0.15, Uniprocessor Performance, Feature...): Estimating transistor growth under Moore's Law Suppose a microprocessor built in 1995 contains 2.5 10 6 transistors....
- part1.md:51 (0.13, Uniprocessor Performance, Feature...): Five coloured bands divide the timeline from 1978 to 2018 by annual single-core growth rate on a logarithmic...

### L1-12: Five Components of a Computer

Preview: [../../web-content/slides/L1-12.webp](../../web-content/slides/L1-12.webp). Content words: 10. Flags: check.

```text
Five Components of a Computer
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:101: Modern chips contain millions or billions of transistors, far too many to understand one switch at a time. Computer architects tame that complexity by splitting a computer into five structural...
- part1.md:105: Every computer, from an embedded controller to a server, has the same five classic components shown on Slide 12 : input , output , memory , datapath and control . Input devices such as a keyboard...

Best unmarked candidates:

- part1.md:1226 (0.10, Quick Revision: Introduction and CPU...): Technology, computer structure and Performance Equation I Concept Key formula or rule Where :- :- :- Moore's Law...
- part1.md:119 (0.09, Five Classic Components and Our Focus): Slide 13 explains where this course concentrates. We study how computers work, what makes a design good or poor, how...

### L1-13: Our Focus will be…

Preview: [../../web-content/slides/L1-13.webp](../../web-content/slides/L1-13.webp). Content words: 35. Flags: check.

```text
Our Focus will be…
Things we'll be learning:
- How computers work, what's a good design, what's not?
- How to make them?
- Issues affecting modern processors (e.g., caches, pipelines).
- The processor (CPU)…
Datapath
Control
- Implemented using millions of transistors
- Impossible to understand by looking at individual transistors
- We need…
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:117: Slide 13 explains where this course concentrates. We study how computers work, what makes a design good or poor, how to build a processor, and modern issues such as caches and pipelines. Because a...

Best unmarked candidates:

- part1.md:109 (0.10, Five Classic Components and Our Focus): l1-five-components The five classic components of a computer from Slide 12: input, output, memory, and the processor...
- part1.md:113 (0.09, Five Classic Components and Our Focus): The blue outer box on the left groups the two processor components: control in violet on top and datapath in blue...

### L1-14: The Instruction Set: A Critical Interface

Preview: [../../web-content/slides/L1-14.webp](../../web-content/slides/L1-14.webp). Content words: 22.

```text
The Instruction Set: A Critical Interface
Modern Instruction Set Architectures:
80x86/Pentium/K6, PowerPC, DEC Alpha, MIPS, SPARC, HP 14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:121: The single most important abstraction boundary in a computer sits between software and hardware. That boundary is the instruction set architecture (ISA), called the instruction set on Slide 14 ....

Best unmarked candidates:

- part1.md:135 (0.14, The Instruction Set Interface and...): l1-isa-layers Layers around the instruction set architecture boundary from Slide 15, separating software above from...
- part1.md:139 (0.11, The Instruction Set Interface and...): Start at the wide green bar in the middle, which marks the instruction set architecture boundary. Look above it to...

### L1-15: What is Computer Architecture?

Preview: [../../web-content/slides/L1-15.webp](../../web-content/slides/L1-15.webp). Content words: 12.

```text
What is Computer Architecture?
Instruction Set Architecture
+
Machine Organization
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:131: Slide 15 defines computer architecture as the combination of two halves: the ISA plus machine organization (the hardware structures below the ISA, such as datapath, control, caches and pipelines)....
- part1.md:147: Distinguishing ISA changes from machine organization changes A processor team proposes four changes for the next generation of an existing processor family: 1. Doubling the size of the on-chip...

Best unmarked candidates:

- part1.md:123 (0.11, The Instruction Set Interface and...): The single most important abstraction boundary in a computer sits between software and hardware. That boundary is...
- part1.md:129 (0.08, The Instruction Set Interface and...): Slide 14 lists six well-known ISAs: 80x86 (Pentium and K6), PowerPC, Digital Equipment Corporation (DEC) Alpha, the...

### L1-16: Course Outline

Preview: [../../web-content/slides/L1-16.webp](../../web-content/slides/L1-16.webp). Content words: 26. Flags: check.

```text
Course Outline
Performance issues
A specific instruction set architecture
Arithmetic and how to build an ALU
Constructing a processor to execute our instructions Pipelining
to improve performance
Memory: caches and virtual memory
I/O
16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:143: Slide 16 maps the semester's course outline directly onto these layers. The topics move from performance issues and a specific ISA to computer arithmetic and building an arithmetic logic unit...

Best unmarked candidates:

- part1.md:7 (0.09, Course Scope, Technology Trends and...): Slide 3 opens with the course agenda: course administration, course overview, an introduction to computer technology...
- part1.md:11 (0.05, Course Scope, Technology Trends and...): Slide 4 sets the semester logistics. Lab sessions begin on 18 August 2026. The evaluation weights are Midsem Exam at...

### L1-17: Why Performance?

Preview: [../../web-content/slides/L1-17.webp](../../web-content/slides/L1-17.webp). Content words: 42. Flags: check.

```text
Why Performance?
Performance is the key to understand underlying motivation for
the hardware and its organization.
Measure, report, and summarize performance to enable users to
- Make intelligent choices
- See through the marketing hype!
Why is some hardware better than others for different programs?
What factors of system performance are hardware related?
- (e.g., do we need a new machine, or a new operating system?)
How does the machine's instruction set affect performance?
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:190: Marketing sheets quote clock speeds, core counts and cache sizes, yet none of those numbers alone tells you how quickly your program finishes. Slide 17 explains why architects study performance...

Best unmarked candidates:

- part1.md:737 (0.13, Performance Summary: What Affects...): Notice that software choices (algorithm, language and compiler) can change IC and CPI , whereas only the ISA and...
- part1.md:233 (0.12, Relative Performance): Relative performance Performance = 1 T CPU , Performance X Performance Y = T CPU ,Y T CPU ,X = n Saying "X is n...

### L1-18: Defining Performance

Preview: [../../web-content/slides/L1-18.webp](../../web-content/slides/L1-18.webp). Content words: 12. Flags: check.

```text
Defining Performance
Which airplane has the best performance?
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:194: Before measuring speed, you must decide what "faster" means. Slide 18 illustrates this with four commercial airplanes: Boeing 777, Boeing 747, British Aircraft Corporation (BAC) / Sud Concorde and...

Best unmarked candidates:

- part1.md:192 (0.25, Defining Performance, Execution Time...): Marketing sheets quote clock speeds, core counts and cache sizes, yet none of those numbers alone tells you how...
- part1.md:233 (0.17, Relative Performance): Relative performance Performance = 1 T CPU , Performance X Performance Y = T CPU ,Y T CPU ,X = n Saying "X is n...

### L1-19: Computer Performance: TIME, TIME, TIME

Preview: [../../web-content/slides/L1-19.webp](../../web-content/slides/L1-19.webp). Content words: 40.

```text
Computer Performance: TIME, TIME, TIME
Response Time (elapsed time, latency):
- How long does it take for my job to run?
Individual
- How long does it take to execute (start to finish) my job? user
- How long must I wait for the database query? concerns…
Throughput:
- How many jobs can the machine run at once?
- What is the average execution rate?
- How much work is getting done?
19
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:205: No single airplane wins every metric. The Concorde delivers one traveler across the ocean quickest, while the Boeing 747 moves the most passenger-miles per hour. Computers have the exact same two...
- part1.md:346: Response time versus throughput under two hardware upgrades A server runs single-threaded batch jobs that each take 10 s of CPU execution time on one processor core. Two upgrades are proposed: -...

Best unmarked candidates:

- part1.md:221 (0.13, Response Time, Throughput and...): l1-elapsed-vs-cpu-time Elapsed time versus CPU execution time from Slide 20: total response time splits into user...
- part1.md:216 (0.12, Response Time, Throughput and...): - Elapsed time : total wall-clock response time from start to finish, including CPU time, memory access delays,...

### L1-20: Execution Time

Preview: [../../web-content/slides/L1-20.webp](../../web-content/slides/L1-20.webp). Content words: 39. Flags: check.

```text
Execution Time
Elapsed time
Total response time including all aspects
Includes CPU time + Memory access time + Wait time (I/O, other
programs, etc.)
CPU time
Time spent in processing a given job or task
Does not count waiting for I/O or time spent running other programs
Comprises user CPU time and system CPU time
Our focus: User CPU time (CPU execution time or, simply,
Execution Time)
Time spent executing the lines of code that are in our program
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:212: Both metrics are anchored in time. To isolate processor speed cleanly, Slide 20 splits total elapsed time into parts:

Best unmarked candidates:

- part1.md:209 (0.15, Response Time, Throughput and...): - Response time (also called elapsed time or latency ): how long one job takes from start to finish. Individual...
- part1.md:207 (0.11, Response Time, Throughput and...): No single airplane wins every metric. The Concorde delivers one traveler across the ocean quickest, while the Boeing...

### L1-21: Relative Performance

Preview: [../../web-content/slides/L1-21.webp](../../web-content/slides/L1-21.webp). Content words: 21. Flags: check.

```text
Relative Performance
Performance = 1/Execution time
Suppose "X is n times faster than Y"
Performance X / Performance Y
= Execution Time Y/ Execution Time X = n
Example: Time taken to run a program
- 10 sec on X, 15 sec on Y
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:229: Shorter execution time means higher performance. Slide 21 therefore defines performance as the reciprocal of execution time, Performance = 1 / T CPU . Imagine Computer X finishes a program in 5 s...

Best unmarked candidates:

- part1.md:1226 (0.15, Quick Revision: Introduction and CPU...): Technology, computer structure and Performance Equation I Concept Key formula or rule Where :- :- :- Moore's Law...
- part1.md:741 (0.10, Performance Summary: What Affects...): Weighted CPI with a missing class fraction and a clock-rate target A program of 4 10 9 instructions runs on Computer...

### L1-22: Clock Cycle

Preview: [../../web-content/slides/L1-22.webp](../../web-content/slides/L1-22.webp). Content words: 32. Flags: check.

```text
Clock Cycle
Instead of reporting execution time in seconds, we often use cycles
In computers, hardware events progress cycle by cycle
Cycle time (clock period): Duration of a clock cycle
- e.g., 250 ps = 0.25 ns = 250×10-12 sec
Clock rate (frequency): Cycles per second
e.g., 10 GHz = 10 × 109 cycles/sec
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:262: Inside digital hardware, events do not occur at arbitrary instants. A periodic electrical signal called the clock coordinates every register update, stepping the processor forward one clock cycle...

Best unmarked candidates:

- part1.md:283 (0.16, Clock Cycle, Clock Rate and...): seconds program = cycles program seconds cycle
- part1.md:298 (0.13, Clock Cycle, Clock Rate and...): Designing a faster clock from Slide 24 Given. From Slide 24 , Computer A runs a program in T CPU ,A = 10 s with a f...

### L1-23: Performance Equation -I

Preview: [../../web-content/slides/L1-23.webp](../../web-content/slides/L1-23.webp). Content words: 31.

```text
Performance Equation -I
seconds cycles seconds
= ×
program program cycle
Equivalently
CPU execution time = CPU clock cycles × Clock cycle time
for a program for a program
To improve performance, one can either:
Reduce the number of cycles for a program.
Reduce the clock cycle time.
Hardware designer must often trade off clock rate against clock cycle count.
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:279: If a program requires 500 clock cycles and each clock cycle lasts 2 ns , the processor spends 500 2 ns = 1000 ns running it. Dividing by 1000 ns / s converts 1000 ns to 1 s . Slide 23 writes this...

Best unmarked candidates:

- part1.md:452 (0.34, Deriving the Second Performance Equation): seconds program = cycles program seconds cycle
- part1.md:464 (0.30, Deriving the Second Performance Equation): seconds program = instructions program cycles instruction seconds cycle

### L1-24: Example

Preview: [../../web-content/slides/L1-24.webp](../../web-content/slides/L1-24.webp). Content words: 23. Flags: check.

```text
Example
Computer A: 2 GHz clock, 10 sec CPU time
Designing Computer B
Aim for 6 sec CPU time
Can do faster clock, but causes 1.2 × clock cycles
How fast must Computer B clock be?
24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:296: Designing a faster clock from Slide 24 Given. From Slide 24 , Computer A runs a program in T CPU ,A = 10 s with a f A = 2 GHz ( 2 10 9 cycles/s ) clock. We are designing Computer B to finish in T...
- part1.md:393: Maximum cycle penalty allowed by a clock-rate increase Computer A runs a program in 12 s of CPU execution time at a clock rate of 3 GHz . A redesigned Computer B raises the clock rate to 4.5 GHz ,...

Best unmarked candidates:

- part1.md:658 (0.10, Worked Example: When a Higher MIPS...): MIPS Rate Example: Computer A versus Computer B Given. From Slide 33 , measurements for a given program on two new...
- part1.md:724 (0.09, Revisiting CPI Example-2): Placed side by side, these three examples show why no single factor in Performance Equation II decides speed alone....

### L1-25: How many cycles are required for a program?

Preview: [../../web-content/slides/L1-25.webp](../../web-content/slides/L1-25.webp). Content words: 43.

```text
How many cycles are required for a program?
Can we assume number of cycles = number of instructions?
1st instruction 2nd instruction 3rd instruction
4th 5th 6th ...
time
Multiplication takes more time than addition.
Floating point operations take longer than integer ones.
Accessing memory takes more time than accessing registers.
Important point:
- Changing the cycle time often changes the number of cycles required for
various instructions because it means changing the hardware design.
25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:318: Can we assume that the number of clock cycles equals the number of executed instructions? Slide 25 answers no and lists three hardware reasons:

Best unmarked candidates:

- part1.md:478 (0.54, Deriving the Second Performance Equation): Think of it like this: timing a walk multiplies three numbers together. Count the steps as instruction count, beats...
- part1.md:433 (0.52, CPI, the Second Performance Equation...): Performance Equation I counts total clock cycles, which is awkward for a programmer or compiler writer because...

### L1-26: Terminology

Preview: [../../web-content/slides/L1-26.webp](../../web-content/slides/L1-26.webp). Content words: 32. Flags: check.

```text
Terminology
A given program will require:
- Some number of instructions (machine instructions)
- Some number of cycles
- Some number of seconds
We have a vocabulary that relates these quantities:
- cycle time (seconds per cycle)
- clock rate (cycles per second)
- (average) CPI (cycles per instruction)
A floating point intensive application might have a higher average CPI
26
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:328: Slide 26 ties the vocabulary together. A running program involves three quantities: a number of machine instructions, a number of clock cycles and a number of seconds. Three rates connect them:...

Best unmarked candidates:

- part1.md:283 (0.11, Clock Cycle, Clock Rate and...): seconds program = cycles program seconds cycle
- part1.md:336 (0.10, Why Cycles Differ from Instructions...): Candidate variable on Slide 27 Can it measure performance alone? Why not :- :-: :- Number of cycles to execute...

### L1-27: Performance Measure

Preview: [../../web-content/slides/L1-27.webp](../../web-content/slides/L1-27.webp). Content words: 20.

```text
Performance Measure
Performance is determined by execution time
Can any of these variables be used as performance measure?
- # of cycles to execute program?
- # of cycles per second?
- average # of cycles per instruction?
- # of instructions in program?
- average # of instructions per second?
27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:332: Finally, Slide 27 tests five candidate variables and asks whether any single one can serve as a performance measure by itself:

Best unmarked candidates:

- part1.md:464 (0.19, Deriving the Second Performance Equation): seconds program = instructions program cycles instruction seconds cycle
- part1.md:458 (0.16, Deriving the Second Performance Equation): cycles program = instructions program cycles instruction

### L1-28: Performance Equation - II

Preview: [../../web-content/slides/L1-28.webp](../../web-content/slides/L1-28.webp). Content words: 24.

```text
Performance Equation - II
CPU execution time Instruction count × average CPI × Clock cycle time
=
for a program for a program
Derive the above equation from Performance Equation I
seconds cycles seconds
= ×
program program cycle
28
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:431: Performance Equation I counts total clock cycles, which is awkward for a programmer or compiler writer because software is written in machine instructions rather than raw clock ticks. As Slide 25...

Best unmarked candidates:

- part1.md:283 (0.32, Clock Cycle, Clock Rate and...): seconds program = cycles program seconds cycle
- part1.md:294 (0.17, Clock Cycle, Clock Rate and...): Slide 23 draws an immediate design lesson from Performance Equation I. To improve performance, you can reduce the...

### L1-29: CPI Example-1

Preview: [../../web-content/slides/L1-29.webp](../../web-content/slides/L1-29.webp). Content words: 23.

```text
CPI Example-1
For a program:
Computer A has a clock cycle time of 10 ns and a CPI of 2.0
Computer B has a clock cycle time of 20 ns and a CPI of 1.2
Same Instruction Set
Which machine is faster for this program, and by how much?
29
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:489: Two computers can share the same instruction set yet differ in speed: one may have a shorter clock cycle while the other needs fewer cycles per instruction. Because both run the same compiled...

Best unmarked candidates:

- part1.md:637 (0.66, The MIPS Rate and Why It Can Mislead): Verifying the equal-count case on CPI Example-1 Given. From CPI Example-1 ( Slide 29 ), both computers run the same...
- part1.md:711 (0.21, Revisiting CPI Example-2): Method. Read instruction counts and average CPIs from CPI Example-2, then write each execution time as clock cycles...

### L1-30: More on CPI

Preview: [../../web-content/slides/L1-30.webp](../../web-content/slides/L1-30.webp). Content words: 17. Flags: check.

```text
More on CPI
If different instruction classes take different numbers of cycles
Weighted average CPI
30
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:525: Inside a real program, simple operations such as integer addition finish faster than multiplications or memory loads. Rather than tracking each instruction individually, we group instructions into...
- part1.md:739: Weighted CPI with a missing class fraction and a clock-rate target A program of 4 10 9 instructions runs on Computer X, which has a 2.5 GHz clock. Its instructions fall into four classes:...

Best unmarked candidates:

- part1.md:566 (0.24, CPI Example-2: Comparing Two Code...): Find. Total instruction count, total clock cycles and weighted average CPI for each sequence.
- part1.md:570 (0.17, CPI Example-2: Comparing Two Code...): 1. Sequence 1 instruction count: IC = 2 + 1 + 2 = 5 . 2. Sequence 1 clock cycles: (2 1) + (1 2) + (2 3) = 2 + 2 + 6...

### L1-31: CPI Example-2

Preview: [../../web-content/slides/L1-31.webp](../../web-content/slides/L1-31.webp). Content words: 26.

```text
CPI Example-2
A compiler designer is trying to decide between two code sequences using
instructions in classes A, B, C for a particular computer.
Class A B C
CPI for class 1 2 3
IC in sequence 1 2 1 2
IC in sequence 2 4 1 1
Sequence 1: IC = 5 Sequence 2: IC = 6
Clock Cycles ◼ Clock Cycles
= 2×1 + 1×2 + 2×3 = 4×1 + 1×2 + 1×3
= 10 =9
Avg. CPI = 10/5 = 2.0 ◼ Avg. CPI = 9/6 = 1.5
31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:554: A compiler can translate the same source program into different sequences of machine instructions on one computer.

Best unmarked candidates:

- part1.md:707 (0.28, Revisiting CPI Example-2): Given. From the collected table of CPI Example-2, Sequence 1 has IC = 5 , 10 cycles and CPI = 2.0 ; Sequence 2 has...
- part1.md:705 (0.18, Revisiting CPI Example-2): CPI Example-2 found the instruction counts and average CPIs of two code sequences, but did not yet ask which...

### L1-32: MIPS Rate

Preview: [../../web-content/slides/L1-32.webp](../../web-content/slides/L1-32.webp). Content words: 18.

```text
MIPS Rate
MIPS: Million of instructions per second
Specifies instruction execution rate
Faster computer have higher MIPS rating.
32
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:610: Instead of timing a program in seconds, you can count how many millions of instructions a computer finishes each second. That measure is millions of instructions per second (MIPS). Slide 32 writes...

Best unmarked candidates:

- part1.md:656 (0.24, Worked Example: When a Higher MIPS...): Unlike CPI Example-1, two computers can use different instruction sets or compilers. The same program then becomes a...
- part1.md:695 (0.21, Worked Example: When a Higher MIPS...): cpu-time preset=l1-33 Raise Computer B's instruction count from 8 billion toward 10 billion and watch where the...

### L1-33: MIPS Rate Example

Preview: [../../web-content/slides/L1-33.webp](../../web-content/slides/L1-33.webp). Content words: 14. Flags: check.

```text
MIPS Rate Example
Which computer is faster for a given program?
33
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:654: Unlike CPI Example-1, two computers can use different instruction sets or compilers. The same program then becomes a different number of instructions on each computer. When both run at the same...
- part1.md:791: MIPS-rate comparison when instruction counts differ Suppose Computer P has a MIPS rate 1.25 times as high as Computer Q for the same program. - (a) By what factor can Computer P's instruction...

Best unmarked candidates:

- part1.md:620 (0.68, The MIPS Rate and Why It Can Mislead): Slide 32 defines the MIPS rate as instruction count divided by the product of execution time (CPU execution time in...
- part1.md:630 (0.21, The MIPS Rate and Why It Can Mislead): MIPS rate MIPS rate = IC T CPU 10 6 = f CPI 10 6 In our small example, IC = 200 10 6 and T CPU = 0.5 s , giving 400...

### L1-34: CPI Example-2 (Revisit)

Preview: [../../web-content/slides/L1-34.webp](../../web-content/slides/L1-34.webp). Content words: 25. Flags: check.

```text
CPI Example-2 (Revisit)
A compiler designer is trying to decide between two code sequences using
instructions in classes A, B, C for a particular computer.
Class A B C
CPI for class 1 2 3
IC in sequence 1 2 1 2
IC in sequence 2 4 1 1
Which code sequence executes the most instructions?
Which will be faster?
What is the CPI for each sequence?
34
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:703: CPI Example-2 found the instruction counts and average CPIs of two code sequences, but did not yet ask which sequence finishes sooner. Slide 34 returns to that table and puts particular computer...

Best unmarked candidates:

- part1.md:560 (0.31, CPI Example-2: Comparing Two Code...): Class Class CPI ( CPI i ) IC in Sequence 1 IC in Sequence 2 :- :-: :-: :-: Class A 1 2 4 Class B 2 1 1 Class C 3 2 1
- part1.md:570 (0.22, CPI Example-2: Comparing Two Code...): 1. Sequence 1 instruction count: IC = 2 + 1 + 2 = 5 . 2. Sequence 1 clock cycles: (2 1) + (1 2) + (2 3) = 2 + 2 + 6...

### L1-35: Performance Summary

Preview: [../../web-content/slides/L1-35.webp](../../web-content/slides/L1-35.webp). Content words: 22. Flags: check.

```text
Performance Summary
Performance depends on -
Algorithm: affects IC, possibly CPI
Programming language: affects IC, CPI
Compiler: affects IC, CPI
Instruction set architecture: affects IC, CPI, Tc
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:726: Because T CPU = IC CPI T c , every software and hardware layer influences execution time through specific factors. Slide 35 summarizes which factors each level controls:
- part1.md:848: Compiler optimization trade-off and what controls clock cycle time A new compiler optimization reduces a program's executed instruction count by 20 % on an existing processor, while raising the...

Best unmarked candidates:

- part1.md:1237 (0.17, Quick Revision: Introduction and CPU...): Performance Equation II, MIPS rate, SPEC and Amdahl's Law Concept Key formula or rule Where :- :- :- Performance...
- part1.md:741 (0.16, Performance Summary: What Affects...): Weighted CPI with a missing class fraction and a clock-rate target A program of 4 10 9 instructions runs on Computer...

### L1-36: Benchmarks

Preview: [../../web-content/slides/L1-36.webp](../../web-content/slides/L1-36.webp). Content words: 41.

```text
Benchmarks
Performance best determined by running a real application
- Use programs typical of expected workload
- or, typical of expected class of applications
e.g., compilers/editors, scientific applications, graphics, etc.
Benchmark suites
- Perfect Club: set of application codes
- Livermore Loops: 24 loop kernels
- Linpack: linear algebra package
- SPEC: mix of code from industry
36
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:886: Performance equations measure one program on one machine, yet buyers want to know how a computer performs across realistic daily work. Choosing the wrong test program can make a weak processor...
- part1.md:890: Slide 36 states that performance is best determined by running a real application typical of the expected workload, such as compilers, editors, scientific software or graphics. When exact user...

Best unmarked candidates:

- part1.md:896 (0.18, Real Applications, Benchmark Suites...): SPEC is the most widely cited CPU benchmark body ( Slide 37 ). Although sponsored by industry, SPEC is independent...
- part1.md:900 (0.17, Real Applications, Benchmark Suites...): Slide 38 traces four early generations of SPEC CPU suites, showing two clear trends: splitting integer work from...

### L1-37: SPEC (Standard Performance Evaluation

Preview: [../../web-content/slides/L1-37.webp](../../web-content/slides/L1-37.webp). Content words: 44. Flags: check.

```text
SPEC (Standard Performance Evaluation
Corporation)
Sponsored by industry but independent and self-managed -
trusted by code developers and machine vendors
Clear guides for testing, see www.spec.org
Regular updates (benchmarks are dropped and new ones added
periodically according to relevance)
Specialized benchmarks for particular classes of applications
37
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:894: SPEC is the most widely cited CPU benchmark body ( Slide 37 ). Although sponsored by industry, SPEC is independent and self-managed, so both developers and hardware vendors trust its scores. It...

Best unmarked candidates:

- part1.md:892 (0.14, Real Applications, Benchmark Suites...): Slide 36 states that performance is best determined by running a real application typical of the expected workload,...
- part1.md:900 (0.07, Real Applications, Benchmark Suites...): Slide 38 traces four early generations of SPEC CPU suites, showing two clear trends: splitting integer work from...

### L1-38: SPEC History

Preview: [../../web-content/slides/L1-38.webp](../../web-content/slides/L1-38.webp). Content words: 45.

```text
SPEC History
First Round: SPEC CPU89
- 10 programs yielding a single number
Second Round: SPEC CPU92
- SPEC CINT92 (6 integer programs) and SPEC CFP92 (14 floating point programs)
- Compiler flags can be set differently for different programs
Third Round: SPEC CPU95
- New set of programs: SPEC CINT95 (8 integer programs) and SPEC CFP95 (10 floating
point)
- Single flag setting for all programs
Fourth Round: SPEC CPU2000
- New set of programs: SPEC CINT2000 (12 integer programs) and SPEC CFP2000 (14
floating point)
- Single flag setting for all programs
- Programs in C, C++, Fortran 77, and Fortran 90
38
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:898: Slide 38 traces four early generations of SPEC CPU suites, showing two clear trends: splitting integer work from floating-point work, and tightening compiler-flag rules to stop vendors from tuning...

Best unmarked candidates:

- part1.md:896 (0.17, Real Applications, Benchmark Suites...): SPEC is the most widely cited CPU benchmark body ( Slide 37 ). Although sponsored by industry, SPEC is independent...
- part1.md:892 (0.17, Real Applications, Benchmark Suites...): Slide 36 states that performance is best determined by running a real application typical of the expected workload,...

### L1-39: CINT2000 (Integer component of SPEC

Preview: [../../web-content/slides/L1-39.webp](../../web-content/slides/L1-39.webp). Content words: 13. Flags: check.

```text
CINT2000 (Integer component of SPEC
CPU2000)
39
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:909: Splitting integer and floating-point workloads matters because desktop, database and compiler tasks stress integer arithmetic and branches, whereas scientific simulations stress floating-point...

Best unmarked candidates:

- part1.md:902 (0.11, Real Applications, Benchmark Suites...): SPEC generation Composition Compiler flag rule :- :- :- SPEC CPU89 10 programs yielding one combined number Early...
- part1.md:917 (0.10, Integer and Floating-Point...): - CFP2000 ( Slide 40 ) contains 14 floating-point programs ( 4 in C, 6 in Fortran 77 and 4 in Fortran 90). Its...

### L1-40: CFP2000 (Floating point component of

Preview: [../../web-content/slides/L1-40.webp](../../web-content/slides/L1-40.webp). Content words: 14. Flags: check.

```text
CFP2000 (Floating point component of
SPEC CPU2000)
40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:915: - CFP2000 ( Slide 40 ) contains 14 floating-point programs ( 4 in C, 6 in Fortran 77 and 4 in Fortran 90). Its workloads cover quantum chromodynamics ( 168.wupwise ), shallow water modeling (...

Best unmarked candidates:

- part1.md:911 (0.26, Integer and Floating-Point...): Splitting integer and floating-point workloads matters because desktop, database and compiler tasks stress integer...
- part1.md:913 (0.18, Integer and Floating-Point...): - CINT2000 ( Slide 39 ) contains 12 integer programs ( 11 written in C and 1 in C++, 252.eon ). Its workloads span...

### L1-41: SPEC CPU Benchmark

Preview: [../../web-content/slides/L1-41.webp](../../web-content/slides/L1-41.webp). Content words: 33.

```text
SPEC CPU Benchmark
SPEC CPU2006
- Elapsed time to execute a selection of programs
Negligible I/O, so focuses on CPU performance
- Normalize relative to reference machine
- Summarize as geometric mean of performance ratios
CINT2006 (integer) and CFP2006 (floating-point)
41
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:919: Slide 41 moves to SPEC CPU2006 (with integer suite CINT2006 and floating-point suite CFP2006). SPEC CPU2006 measures elapsed time on programs chosen to have negligible I/O, so elapsed time focuses...

Best unmarked candidates:

- part1.md:888 (0.16, Benchmarks and SPEC): Performance equations measure one program on one machine, yet buyers want to know how a computer performs across...
- part1.md:969 (0.16, SPEC CPU2006 and Summarizing Ratios...): summarizes how the SUN Ultra 5 reference drops out of the Opteron versus Itanium 2 ratio.

### L1-42: SPECfp2000 Execution times for SUN Ultra 5

Preview: [../../web-content/slides/L1-42.webp](../../web-content/slides/L1-42.webp). Content words: 24.

```text
SPECfp2000 Execution times for SUN Ultra 5
The choice of the reference
computer is irrelevant when
the comparisons are made
as a ratio
The ratio of the execution
times is identical to the ratio
of the SPECRatios
The ratio of the geometric
means is identical to the
geometric mean of the
performance ratios
42
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:940: Slide 42 demonstrates three algebraic properties of the geometric mean on the 14 SPECfp2000 programs. It normalizes Advanced Micro Devices (AMD) Opteron and Intel Itanium 2 against a Sun...
- part1.md:979: Reference independence: geometric mean versus arithmetic mean Computers X and Y run a two-benchmark suite with these execution times: Benchmark Computer X Computer Y Reference R1 Reference R2 :-...

Best unmarked candidates:

- part1.md:933 (0.16, SPEC CPU2006 and Summarizing Ratios...): Geometric mean of SPEC execution-time ratios Geometric mean = n i=1 n Execution time ratio i In our two-benchmark...
- part1.md:929 (0.13, SPEC CPU2006 and Summarizing Ratios...): Why SPEC summarizes ratios with the geometric mean When you summarize normalized ratios using the geometric mean,...

### L1-43: Amdahl's Law [.1]

Preview: [../../web-content/slides/L1-43.webp](../../web-content/slides/L1-43.webp). Content words: 17.

```text
Amdahl's Law [.1]
Improving an aspect of a computer and expecting a
proportional improvement in overall performance
43
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:1026: Speeding up one part of a computer does not speed up the whole program by the same factor unless the entire program uses that part. Slide 43 states the pitfall that Amdahl's Law addresses:...
- part1.md:1030: Imagine a 10 s program that spends 4 s on matrix math and 6 s on everything else. If a hardware upgrade makes matrix math 2 times faster, the matrix part drops from 4 s to 4 / 2 = 2 s . The other...

Best unmarked candidates:

- part1.md:1115 (0.72, Solving Backwards and the...): l1-amdahl-bars Amdahl's Law from Slides 43 and 45: shrinking the affected 80 s part cannot remove the unaffected 20...
- part1.md:1048 (0.22, The Unimproved Fraction Limits Speedup): Dividing T old by T improved cancels T old and gives Amdahl's Law for overall speedup:

### L1-44: Amdahl's Law [..2]

Preview: [../../web-content/slides/L1-44.webp](../../web-content/slides/L1-44.webp). Content words: 34. Flags: check.

```text
Amdahl's Law [..2]
Speedup
= Perfnew/Perfold
= Exec_timeold/Exec_timenew
1
= Taffected
(1−𝑓)+
𝑓
𝑃
Timproved = + Tunaffected
improvemen t factor
Example-1
- Floating point (FP) instructions are improved to run two times faster, but
only 10% of actual instructions are FP. How much is the speedup?
44
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:1038: Note a reuse of one symbol from the slides. Earlier in this chapter f meant clock rate; on Slide 44 , f is reused to mean the fraction of original execution time affected by the improvement ( 0 f...
- part1.md:1138: Choosing between a modest speedup on a large part and a huge speedup on a small part A program runs in 200 s on a baseline processor. Two mutually exclusive hardware upgrades are proposed: -...

Best unmarked candidates:

- part1.md:1028 (0.32, Amdahl's Law): Speeding up one part of a computer does not speed up the whole program by the same factor unless the entire program...
- part1.md:1182 (0.22, Solving Backwards and the...): Connecting instruction mix, execution-time fraction and Amdahl's Law A program executes 20 % floating-point (FP)...

### L1-45: Example-2

Preview: [../../web-content/slides/L1-45.webp](../../web-content/slides/L1-45.webp). Content words: 34. Flags: check.

```text
Example-2
Suppose a program runs in 100 seconds on a machine, with
multiply responsible for 80 seconds of this time.
How much do we have to improve the speed of multiplication
if we want the program to run four times faster?
How much do we have to improve the speed of multiplication
to run the program 5 times faster?
Observation
- Performance improvement from using the faster mode is limited by
the fraction of the faster mode that can be applied.
45
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part1.md:1081: Slide 45 reverses the question: given a target overall speedup, how fast must we make the affected part? It also shows when a target becomes impossible.
- part1.md:1180: Connecting instruction mix, execution-time fraction and Amdahl's Law A program executes 20 % floating-point (FP) instructions with class CPI 4 and 80 % integer instructions with class CPI 1 . -...

Best unmarked candidates:

- part1.md:709 (0.06, Revisiting CPI Example-2): Find. Most instructions, faster sequence (and speedup), and both average CPIs.
- part1.md:724 (0.06, Revisiting CPI Example-2): Placed side by side, these three examples show why no single factor in Performance Equation II decides speed alone....

### L1-46: Thank You!

Preview: [../../web-content/slides/L1-46.webp](../../web-content/slides/L1-46.webp). Content words: 9. Flags: skipped.

```text
Thank You!
46
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part1.md:133 (0.01, The Instruction Set Interface and...): Slide 15 defines computer architecture as the combination of two halves: the ISA plus machine organization (the...
- part1.md:135 (0.01, The Instruction Set Interface and...): l1-isa-layers Layers around the instruction set architecture boundary from Slide 15, separating software above from...

### L4-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L4-1.webp](../../web-content/slides/L4-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part2.md:1: Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches the MIPS (Microcomputer without Interlocked Pipeline Stages) instruction set, a...

Best unmarked candidates:

- part2.md:102 (0.01, The 32 MIPS Registers): Notice three special entries on Slide 9 . Register zero ( 0 ) always reads as 0 and cannot be overwritten. Register...
- part2.md:797 (0.01, Unconditional Jumps and J-Type...): For example, if PC = 1011 X (where X is 28 bits), j replaces PC with 1011 A 00 . Because those 4 upper bits hold 2 4...

### L4-2: BITS Pilani

Preview: [../../web-content/slides/L4-2.webp](../../web-content/slides/L4-2.webp). Content words: 11. Flags: skipped.

```text
BITS Pilani
Pilani Campus
First Semester 2025-2026
Lecture 4-7 [MIPS Instruction Set]
```

Skipped: semester and lecture title slide; no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part2.md:7 (0.05, MIPS Instructions, Arithmetic, and...): A computer processor does not understand loops, functions, or expressions written in C or Java. It executes only a...
- part2.md:3 (0.03, ): Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches...

### L4-3: Today's Agenda

Preview: [../../web-content/slides/L4-3.webp](../../web-content/slides/L4-3.webp). Content words: 16. Flags: check.

```text
Today's Agenda
Machine Instructions
MIPS Arithmetic
MIPS Instruction Set Architecture (ISA)
MIPS Instruction Examples
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:5: A computer processor does not understand loops, functions, or expressions written in C or Java. It executes only a small vocabulary of simple steps built into its hardware. Slide 3 lays out the...

Best unmarked candidates:

- part2.md:13 (0.07, What Machine Instructions and MIPS Are): An instruction set architecture (ISA), introduced in Lecture 1 , is the full list of instructions and storage...
- part2.md:19 (0.05, MIPS Arithmetic and Design Principle 1): Slide 5 states the MIPS rule: every arithmetic instruction takes exactly three operands in a fixed order,...

### L4-4: Instructions

Preview: [../../web-content/slides/L4-4.webp](../../web-content/slides/L4-4.webp). Content words: 40. Flags: check.

```text
Instructions
Language of the machine
More primitive than higher level languages,
- e.g., no sophisticated control flow such as while or for loops
Very restrictive
- e.g., MIPS arithmetic instructions
We'll be working with the MIPS instruction set architecture
- Inspired most architectures developed since the 80's
- Used by NEC, Nintendo, Silicon Graphics, Sony
- It stands for microcomputer without interlocked pipeline stages !
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:9: Instructions are the language of the machine. Compared with a high-level language such as C, machine instructions are primitive and restrictive. There is no built-in while loop or for loop, and a...

Best unmarked candidates:

- part2.md:3 (0.61, ): Before a processor can run a program, every operation must become simple machine instructions. This chapter teaches...
- part2.md:7 (0.06, MIPS Instructions, Arithmetic, and...): A computer processor does not understand loops, functions, or expressions written in C or Java. It executes only a...

### L4-5: MIPS Arithmetic

Preview: [../../web-content/slides/L4-5.webp](../../web-content/slides/L4-5.webp). Content words: 26.

```text
MIPS Arithmetic
All MIPS arithmetic instructions have 3 operands
Operand order is fixed (e.g., destination first)
Example: Compiler's job to
associate variables
C code: A = B + C with registers
MIPS code: add $s0, $s1, $s2
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:15: A high-level statement can add as many variables as the programmer writes, such as A = B + C + D; . Hardware would become slow and complex if one instruction had to accept two, three, or ten operands.

Best unmarked candidates:

- part2.md:31 (0.26, MIPS Arithmetic and Design Principle 1): Translating a multi-variable C arithmetic sequence to MIPS Given. C code A = B + C + D; E = F - A; , with variables...
- part2.md:29 (0.19, MIPS Arithmetic and Design Principle 1): Slide 6 translates a two-statement C sequence by breaking the longer sum into two three-operand steps:

### L4-6: MIPS Arithmetic: Example

Preview: [../../web-content/slides/L4-6.webp](../../web-content/slides/L4-6.webp). Content words: 46.

```text
MIPS Arithmetic: Example
C code: A = B + C + D;
E = F - A;
MIPS code add $t0, $s1, $s2
(arithmetic): add $s0, $t0, $s3
sub $s4, $s5, $s0
Variable number of operands would simplify the assembly code but
complicates the hardware.
Simpler hardware reduces design time and manufacturing cost.
Design Principle 1: Simplicity favors regularity.
Performance penalty: High-level code translates to denser machine
code.
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:27: Slide 6 translates a two-statement C sequence by breaking the longer sum into two three-operand steps:

Best unmarked candidates:

- part2.md:130 (0.56, The 32 MIPS Registers): Why MIPS keeps a fixed 32-register load/store design A designer proposes replacing the 32-register file in MIPS with...
- part2.md:21 (0.20, MIPS Arithmetic and Design Principle 1): text add s0, s1, s2 s0 = s1 + s2

### L4-7: MIPS Arithmetic

Preview: [../../web-content/slides/L4-7.webp](../../web-content/slides/L4-7.webp). Content words: 35. Flags: check.

```text
MIPS Arithmetic
Operands must be in registers- only 32 registers provided
(which require 5 bits to select one register).
Reason for small number of registers:
Design Principle 2: Smaller is faster. Why?
- Electronic signals have to travel further on a physically larger
chip increasing clock cycle time.
- Smaller is also cheaper.
7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:63: Arithmetic instructions in MIPS take their operands only from registers, never directly from main memory. Slide 7 specifies exactly 32 registers , numbered 0 through 31 , each holding 32 bits....

Best unmarked candidates:

- part2.md:21 (0.20, MIPS Arithmetic and Design Principle 1): text add s0, s1, s2 s0 = s1 + s2
- part2.md:29 (0.19, MIPS Arithmetic and Design Principle 1): Slide 6 translates a two-statement C sequence by breaking the longer sum into two three-operand steps:

### L4-8: Registers vs. Memory

Preview: [../../web-content/slides/L4-8.webp](../../web-content/slides/L4-8.webp). Content words: 31. Flags: check.

```text
Registers vs. Memory
Arithmetic instructions operands must be in registers
- MIPS has 32 registers
Compiler associates variables with registers
What about programs with lots of variables (arrays, etc.)?
- Use memory, load/store operations to transfer data from
memory to register - if not enough registers spill registers to
memory
MIPS is a load/store architecture
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:69: Real programs, however, hold arrays and data structures with far more than 32 values. Slide 8 explains how MIPS bridges the gap. Frequently used variables stay in registers, while less-used...

Best unmarked candidates:

- part2.md:1243 (0.12, Quick Revision: MIPS Instruction Set): Arithmetic, registers, and memory organization Concept Key fact to recall Where :- :- :- Design Principle 1...
- part2.md:130 (0.07, The 32 MIPS Registers): Why MIPS keeps a fixed 32-register load/store design A designer proposes replacing the 32-register file in MIPS with...

### L4-9: MIPS Registers

Preview: [../../web-content/slides/L4-9.webp](../../web-content/slides/L4-9.webp). Content words: 62.

```text
MIPS Registers
Name Register number Usage
$zero 0 the constant value 0
$v0-$v1 2-3 values for results and expression evaluation
$a0-$a3 4-7 arguments
$t0-$t7 8-15 temporaries
$s0-$s7 16-23 saved (Preserved across calls)
$t8-$t9 24-25 more temporaries
$gp 28 global pointer
$sp 29 stack pointer
$fp 30 frame pointer
$ra 31 return address
Register 1, called $at, is reserved for the assembler; registers 26-27,
called $k0 and $k1 are reserved for the operating system.
9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:83: To help compilers and programmers share registers cleanly across procedures, MIPS assigns each register both a number ( 0 to 31 ) and a conventional name. Slide 9 lists the register set, shown in...

Best unmarked candidates:

- part2.md:1175 (0.07, MIPS Format Overview and Instruction...): Tracing a procedure call with jal and encoding jr ra A caller sits at byte address 0x0040 0010 with initial a0 = 6...
- part2.md:1243 (0.07, Quick Revision: MIPS Instruction Set): Arithmetic, registers, and memory organization Concept Key fact to recall Where :- :- :- Design Principle 1...

### L4-10: Memory Organization [.1]

Preview: [../../web-content/slides/L4-10.webp](../../web-content/slides/L4-10.webp). Content words: 27. Flags: check.

```text
Memory Organization [.1]
Viewed as a large single-dimension array with access by address
A memory address is an index into the memory array
Byte addressing means that the index points to a byte of memory, and
that the unit of memory accessed by a load/store is a byte
0 8 bits of data
1 8 bits of data
2 8 bits of data
3 8 bits of data
4 8 bits of data
5 8 bits of data
6 8 bits of data
...
10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:146: When a program processes an array of integers, those integers live in main memory rather than in the 32 registers. To load or store any array element, we must know how memory numbers its locations.
- part2.md:150: Slide 10 models main memory as one large single-dimension array. A memory address is simply an index into that array. MIPS uses byte addressing : each index points to one 8-bit byte , and...

Best unmarked candidates:

- part2.md:156 (0.17, Byte Addressing, Words, and Alignment): Most integers and instructions are larger than a single byte. Slide 11 defines a MIPS word as 32 bits, or 4 bytes,...
- part2.md:158 (0.14, Byte Addressing, Words, and Alignment): number of words = 2 32 bytes 4 bytes/word = 2 32 2 2 = 2 30 words .

### L4-11: Memory Organization [..2]

Preview: [../../web-content/slides/L4-11.webp](../../web-content/slides/L4-11.webp). Content words: 32. Flags: check.

```text
Memory Organization [..2]
Bytes are load/store units, but most data items use larger words
For MIPS, a word is 32 bits or 4 bytes.
0 32 bits of data
4 32 bits of data Registers correspondingly hold 32 bits of data
8 32 bits of data
12 32 bits of data
...
232 bytes with byte addresses from 0 to 232-1
230 words with byte addresses 0, 4, 8, ... 232-4
- i.e., words are aligned
- What are the least 2 significant bits of a word address? 11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:154: Most integers and instructions are larger than a single byte. Slide 11 defines a MIPS word as 32 bits, or 4 bytes, matching the exact width of every MIPS register. Because a 32-bit address can...

Best unmarked candidates:

- part2.md:148 (0.17, Memory Organization, Load and Store,...): When a program processes an array of integers, those integers live in main memory rather than in the 32 registers....
- part2.md:192 (0.15, Load Word and Store Word): 1. Compute the byte offset for A 8 . Since each word is 4 bytes, offset = 4 8 = 32 bytes. 2. Load A 8 into t0 ....

### L4-12: Load/Store Instructions

Preview: [../../web-content/slides/L4-12.webp](../../web-content/slides/L4-12.webp). Content words: 31. Flags: check.

```text
Load/Store Instructions
Load and store instructions
Example:
C code: A[8] = h + A[8];
MIPS code (load): lw $t0, 32($s3)
(arithmetic): add $t0, $s2,$t0
(store): sw $t0, 32($s3)
Load word has destination first, store has destination last!
Remember, MIPS arithmetic operands are registers, not memory
locations
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:172: To read or write a 32-bit word in memory, MIPS provides load word ( lw ) and store word ( sw ). Both compute a memory address by adding a constant byte offset to a base register holding the...

Best unmarked candidates:

- part2.md:410 (0.15, Why Load and Store Need the I-Type...): Look at the concrete example on Slide 16 , lw t0, 1002( s2) , where t0 = 8 , s2 = 18 , and lw has opcode = 35 = 32 +...
- part2.md:242 (0.11, Worked Translation: Swapping Two...): Given. C statement B 12 = A 5 - g; with base of A in s1 , base of B in s2 , g in s3 , and temporary t0 . Find. A...

### L4-13: MIPS Assembly Example

Preview: [../../web-content/slides/L4-13.webp](../../web-content/slides/L4-13.webp). Content words: 28.

```text
MIPS Assembly Example
Can we figure out the assembly code for the following C code?
swap(int v[], int k);
{ $5=k
int temp;
$4=Base address of v[]
temp = v[k]; swap:
v[k] = v[k+1]; muli $2, $5, 4
v[k+1] = temp; add $2, $4, $2
}
lw $15, 0($2)
lw $16, 4($2)
sw $16, 0($2)
sw $15, 4($2)
jr $31
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:197: What if the array index is a variable k rather than a constant like 8 ? Then the byte offset 4 k cannot be written directly inside lw ; the program must compute the element's address at runtime.

Best unmarked candidates:

- part2.md:657 (0.07, Decoding a Machine Instruction Back...): Decoding a hexadecimal machine instruction Decode the 32-bit MIPS machine instruction 0xAFB0 FFF8 into MIPS...
- part2.md:599 (0.05, Decoding a Machine Instruction Back...): mips-encoder preset=l4-15 Try the add , lw , and sw presets from Slides 14 to 18, or type a hex machine instruction...

### L4-14: R-Type Instruction in MIPS

Preview: [../../web-content/slides/L4-14.webp](../../web-content/slides/L4-14.webp). Content words: 53.

```text
R-Type Instruction in MIPS
Instructions, like registers and words of data, are also 32 bits long
- Example: add $t0, $s1, $s2
- Registers are numbered, e.g., $t0 is 8, $s1 is 17, $s2 is 18
Instruction Format R-type ("R" for aRithmetic):
000000 10001 10010 01000 00000 100000
op rs rt rd shamt funct
opcode - first second register shift function field -
operation register register destin- amount selects variant
source source ation of operation
operand operand operand
6 bits 5 bits 5 bits 5 bits 5 bits 6 bits
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:295: A processor cannot read assembly names such as add or register names such as t0 . Its circuits read only binary 0s and 1s. So each assembly instruction becomes a fixed pattern of bits called a...

Best unmarked candidates:

- part2.md:328 (0.64, Encoding an R-Type Instruction to...): Slide 15 numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While Slide 14 and Slide...
- part2.md:599 (0.58, Decoding a Machine Instruction Back...): mips-encoder preset=l4-15 Try the add , lw , and sw presets from Slides 14 to 18, or type a hex machine instruction...

### L4-15: R-Type Instruction Encoding

Preview: [../../web-content/slides/L4-15.webp](../../web-content/slides/L4-15.webp). Content words: 27.

```text
R-Type Instruction Encoding
31 26 25 21 20 16 15 11 10 6 5 0
opcode rs rt rd shamt funct
rd
rt
add $4, $3, $2
rs
31 26 25 21 20 16 15 11 10 6 5 0
0 0 0 0 0 0 0 0 0 1 1 0 0 0 1 0 0 0 1 0 0 0 0 0 0 0 1 0 0 0 0 0
opcode rs rt rd shamt funct
0 0 0 0 0 0 0 0 0 1 1 0 0 0 1 0 0 0 1 0 0 0 0 0 0 0 1 0 0 0 0 0
Encoding = 0x00622020
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:324: A 32-bit row of binary digits is hard to read without making a slip, so programmers write machine instructions in hexadecimal (base 16). The prefix 0x marks a hexadecimal number. Each hex digit...

Best unmarked candidates:

- part2.md:297 (0.27, R-Type and I-Type Instruction Encoding): A processor cannot read assembly names such as add or register names such as t0 . Its circuits read only binary 0s...
- part2.md:303 (0.26, R-Type and I-Type Instruction Encoding): Think of it like this: a machine instruction is a paper form with fixed boxes. There are no printed labels on the...

### L4-16: I-Type Instruction in MIPS

Preview: [../../web-content/slides/L4-16.webp](../../web-content/slides/L4-16.webp). Content words: 47.

```text
I-Type Instruction in MIPS
Consider the load-word and store-word instructions
- What would the regularity principle have us do?
We would have only 5 or 6 bits to determine the offset from a base register - too little…
Design Principle 3: Good design demands a compromise
Introduce a new type of instruction format
- I-type ("I" for Immediate) for data transfer instructions
- Example: lw $t0, 1002($s2)
- 100011 10010 01000 0000001111101010
op rs rt 16 bit offset
6 bits 5 bits 5 bits 16 bits
op rs rt 16 bits offset
16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:402: Suppose we forced lw and sw into R-type to keep one uniform layout for every instruction. Slide 16 calls this the regularity principle (Design Principle 1). Because lw needs two registers, those...
- part2.md:700: Doubling the MIPS set of registers inside a 32-bit instruction A classmate proposes expanding MIPS from 32 registers to 64 registers while keeping every instruction 32 bits wide. Keep opcode and...

Best unmarked candidates:

- part2.md:328 (0.59, Encoding an R-Type Instruction to...): Slide 15 numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While Slide 14 and Slide...
- part2.md:398 (0.11, Encoding an R-Type Instruction to...): Both 16-bit halves match.

### L4-17: MIPS Encoding: I-Type

Preview: [../../web-content/slides/L4-17.webp](../../web-content/slides/L4-17.webp). Content words: 26.

```text
MIPS Encoding: I-Type
31 26 25 21 20 16 15 0
opcode rs rt Immediate Value
rt
Immediate
lw $5, 3000($2)
rs
31 26 25 21 20 16 15 0
1 0 0 0 1 1 0 0 0 1 0 0 0 1 0 1 0 0 0 0 1 0 1 1 1 0 1 1 1 0 0 0
opcode rs rt Immediate Value
1 0 0 0 1 1 0 0 0 1 0 0 0 1 0 1 0 0 0 0 1 0 1 1 1 0 1 1 1 0 0 0
Encoding = 0x8C450BB8
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:433: Encoding an I-type instruction works like R-type, with one easier part. Because the border between bits 16 and 15 sits on a nibble border, Immediate Value fills the last four hex digits directly....

Best unmarked candidates:

- part2.md:328 (0.61, Encoding an R-Type Instruction to...): Slide 15 numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While Slide 14 and Slide...
- part2.md:408 (0.59, Why Load and Store Need the I-Type...): An immediate is a constant number stored directly inside the machine instruction itself, instead of in a register or...

### L4-18: MIPS Encoding: I-Type

Preview: [../../web-content/slides/L4-18.webp](../../web-content/slides/L4-18.webp). Content words: 28.

```text
MIPS Encoding: I-Type
31 26 25 21 20 16 15 0
opcode rs rt Immediate Value
rt
Immediate
sw $5, 3000($2)
rs
31 26 25 21 20 16 15 0
1 0 1 0 1 1 0 0 0 1 0 0 0 1 0 1 0 0 0 0 1 0 1 1 1 0 1 1 1 0 0 0
opcode rs rt Immediate Value
1 0 1 0 1 1 0 0 0 1 0 0 0 1 0 1 0 0 0 0 1 0 1 1 1 0 1 1 1 0 0 0
Encoding = 0xAC450BB8
The immediate value is signed 18
Advanced Computer Architecture CS G524 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:488: Slide 18 shows the exact same three-row picture and labels for sw 5, 3000( 2) . By the same rule as lw , rs always holds the base register ( 2 ). So 5 stays in rt even though sw reads 5 as its...
- part2.md:603: Encoding a store-word instruction with a negative offset Encode the MIPS instruction sw t5, -24( s2) into its 32-bit binary machine instruction (grouped in fours) and its 8-digit hexadecimal...

Best unmarked candidates:

- part2.md:328 (0.60, Encoding an R-Type Instruction to...): Slide 15 numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While Slide 14 and Slide...
- part2.md:408 (0.59, Why Load and Store Need the I-Type...): An immediate is a constant number stored directly inside the machine instruction itself, instead of in a register or...

### L4-19: Control: Conditional Branch

Preview: [../../web-content/slides/L4-19.webp](../../web-content/slides/L4-19.webp). Content words: 42.

```text
Control: Conditional Branch
Decision making instructions
- Alter the control flow
i.e., change the next instruction to be executed
MIPS conditional branch instructions:
bne $t0, $t1, Label I-type instructions
beq $t0, $t1, Label
beq $t0, $t1, Label
000100 01000 01001 0000000000011001 (= addr.100)
Example: if (i==j) h = i + j; word-relative addressing:
25 words = 100 bytes;
bne $s0, $s1, Label
add $s3, $s0, $s1
Label: ....
19
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:719: Sequential execution runs one instruction after another at addresses 0 , 4 , 8 , and so on. Real programs need if statements and loops that skip or repeat blocks of code based on a test.
- part2.md:723: Decision-making instructions alter control flow by changing which instruction executes next. Slide 19 introduces the two MIPS conditional branch instructions, both using the I-type format:

Best unmarked candidates:

- part2.md:809 (0.54, Unconditional Jumps and J-Type...): mips-encoder preset=l4-22 Try the beq and j presets from Slides 19, 22, and 23. You can also set a custom pc address...
- part2.md:781 (0.10, Unconditional Jumps and J-Type...): An if / else statement needs to skip the else block unconditionally once the if body finishes. Slide 23 introduces...

### L4-20: Addresses in Branch [.1]

Preview: [../../web-content/slides/L4-20.webp](../../web-content/slides/L4-20.webp). Content words: 49. Flags: check.

```text
Addresses in Branch [.1]
Instructions:
bne $t4,$t5,Label Next instruction is at Label if $t4 != $t5
beq $t4,$t5,Label Next instruction is at Label if $t4 = $t5
Format:
I op rs rt 16 bit offset
16 bits is too small a reach in a 232 address space
Solution: specify a register (as for lw and sw) and add it to offset
- Use PC (= program counter), called PC-relative addressing
- Principle of locality: most branches are to instructions near current instruction (e.g.,
loops and if statements)
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:740: Why not store the full target address inside the branch instruction? Slide 20 points out the size limit: a 16-bit field is far too small to reach across a 2 32 -byte address space. The program...

Best unmarked candidates:

- part2.md:750 (0.07, Conditional Branches and PC-Relative...): offset = branch destination address - PC - 4 4 .
- part2.md:748 (0.07, Conditional Branches and PC-Relative...): branch destination address = ( PC + 4) + (4 offset )

### L4-21: Addresses in Branch [..2]

Preview: [../../web-content/slides/L4-21.webp](../../web-content/slides/L4-21.webp). Content words: 34. Flags: check.

```text
Addresses in Branch [..2]
Further extend reach of branch by observing all MIPS instructions are a
word (= 4 bytes), therefore PC-relative addressing:
MIPS branch destination address = (PC + 4) + (4 * offset)
Because hardware typically increments PC early
in execute cycle to point to next instruction
- So offset = (branch destination address - PC - 4)/4
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:744: Slide 21 extends that reach by a factor of 4. Because every MIPS instruction is one aligned 4-byte word, the branch field counts words instead of bytes. Hardware multiplies the signed offset by 4....

Best unmarked candidates:

- part2.md:756 (0.08, Conditional Branches and PC-Relative...): traces how hardware combines PC + 4 with 4 offset for beq 0, 9, 40 .
- part2.md:758 (0.06, Conditional Branches and PC-Relative...): l4-branch-target PC-relative branch target calculation: the signed 16-bit word offset is multiplied by 4 and added...

### L4-22: BEQ/BNE uses I-Type

Preview: [../../web-content/slides/L4-22.webp](../../web-content/slides/L4-22.webp). Content words: 33.

```text
BEQ/BNE uses I-Type
31 26 25 21 20 16 15 0
opcode rs rt Signed Offset Value
(encoded in words, e.g. 4-bytes)
rs
Offset
beq $0, $9, 40 Encoded by
40/4 = 10
rt
31 26 25 21 20 16 15 0
0 0 0 1 0 0 0 0 0 0 0 0 1 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 0
opcode rs rt Immediate Value
0 0 0 1 0 0 0 0 0 0 0 0 1 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 1 0 1 0
Encoding = 0x1009000A
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:752: Slide 22 illustrates this with beq 0, 9, 40 , where 40 is the byte distance past PC + 4 . Dividing by 4 gives a signed word offset of 40 / 4 = 10 ( 0000 0000 0000 1010 ). Filling the I-type fields...

Best unmarked candidates:

- part2.md:330 (0.21, Encoding an R-Type Instruction to...): Field opcode rs rt rd shamt funct :- :-: :-: :-: :-: :-: :-: Bit positions 31 to 26 25 to 21 20 to 16 15 to 11 10 to...
- part2.md:435 (0.09, Encoding I-Type Instructions and...): Encoding an I-type instruction works like R-type, with one easier part. Because the border between bits 16 and 15...

### L4-23: Control: Unconditional Branch (Jump)

Preview: [../../web-content/slides/L4-23.webp](../../web-content/slides/L4-23.webp). Content words: 40.

```text
Control: Unconditional Branch (Jump)
MIPS unconditional branch instructions:
j Label
Example:
if (i!=j) beq $s4, $s5, Lab1
h=i+j; add $s3, $s4, $s5
else j Lab2
h=i-j; Lab1: sub $s3, $s4, $s5
Lab2: ...
J-type ("J" for Jump) instruction format Word-relative Addressing:
25 words = 100 bytes
- Example: j Label # addr. Label = 100
000010 00000000000000000000011001
6 bits 26 bits
op 26 bit number
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:779: An if / else statement needs to skip the else block unconditionally once the if body finishes. Slide 23 introduces the unconditional jump instruction j Label and translates if (i != j) h = i + j;...

Best unmarked candidates:

- part2.md:944 (0.17, Building 32-Bit Constants with lui...): Instruction Format Meaning :- :-: :- add s1, s2, s3 R s1 = s2 + s3 sub s1, s2, s3 R s1 = s2 - s3 lw s1, 100( s2) I...
- part2.md:732 (0.13, Conditional Branches and PC-Relative...): text bne s0, s1, Label skip the body when i != j add s3, s0, s1 runs only when i == j Label: ...

### L4-24: Addresses in Jump

Preview: [../../web-content/slides/L4-24.webp](../../web-content/slides/L4-24.webp). Content words: 58.

```text
Addresses in Jump
Word-relative addressing also for jump instructions
J op 26 bit address
MIPS jump j instruction replaces lower 28 bits of the PC with A00
where A is the 26 bit address; it never changes upper 4 bits
- Example: if PC = 1011X (where X = 28 bits), it is replaced with 1011A00
- There are 16(=24) partitions of the 232 size address space, each partition of
size 256 MB (=228), such that, in each partition the upper 4 bits of the
address is same.
- If a program crosses an address partition, then a j that reaches a different
partition has to be replaced by jr with a full 32-bit address first loaded
into the jump register.
- Therefore, OS should always try to load a program inside a single partition.
24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:793: A 26-bit word address expands to 28 byte-address bits once hardware appends two 00 bits on the right (multiplying by 4). Where do the missing top 4 bits of a 32-bit address come from? Slide 24...

Best unmarked candidates:

- part2.md:867 (0.11, Simulating MIPS Programs with SPIM): Given. J-type instruction 0x0810 0020 at PC = 0x2000 0008 ; candidate far address 0x3000 0080 . Find. (1) The 32-bit...
- part2.md:791 (0.08, Unconditional Jumps and J-Type...): Unlike beq and bne , j needs no register operands at all. Slide 23 defines the J-type format ("J" for Jump), which...

### L4-25: SPIM - The MIPS Simulator

Preview: [../../web-content/slides/L4-25.webp](../../web-content/slides/L4-25.webp). Content words: 41.

```text
SPIM - The MIPS Simulator
SPIM (MIPS spelt backwards!) is a MIPS simulator that
- Reads MIPS assembly language files and translates to machine
language
- Executes the machine language instructions
- Shows contents of registers and memory
- Works as a debugger (supports break-points and single-stepping)
- Provides basic OS-like services, like simple I/O
SPIM is freely available on-line
25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:813: Students rarely run MIPS assembly directly on a physical MIPS chip during lab work. Slide 25 introduces SPIM (the simulator named by spelling MIPS backwards), a freely available online tool. SPIM...

Best unmarked candidates:

- part2.md:721 (0.06, Conditional Branches, Unconditional...): Sequential execution runs one instruction after another at addresses 0 , 4 , 8 , and so on. Real programs need if...
- part2.md:1155 (0.04, MIPS Format Overview and Instruction...): Slide 40 collects the core instructions taught in this lecture, adding load byte ( lb ) and store byte ( sb )...

### L4-26: Constants

Preview: [../../web-content/slides/L4-26.webp](../../web-content/slides/L4-26.webp). Content words: 38. Flags: check.

```text
Constants
Small constants are used quite frequently (50% of operands)
e.g., A = A + 5;
B = B + 1;
C = C - 18;
Solutions? Will these work?
- Create hard-wired registers (like $zero) for constants like 1
- Put program constants in memory and load them as required
MIPS Instructions:
addi $29, $29, 4
slti $8, $18, 10
andi $29, $29, 6
ori $29, $29, 4
How to make this work?
26
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:892: Programs constantly add small numbers like 1 or 4 , pack bit fields, and test whether one integer is smaller than another. This section covers the immediate, shift, bitwise logical, and comparison...
- part2.md:896: Slide 26 notes that small constants make up roughly 50% of operands in real programs, as in A = A + 5; , B = B + 1; , or C = C - 18; . Two naive ideas fail. Hard-wiring a register for every...

Best unmarked candidates:

- part2.md:902 (0.14, Small Constants and Immediate Operands): MIPS solves this by putting the constant directly inside the instruction as an I-type immediate operand. That gives...
- part2.md:904 (0.13, Small Constants and Immediate Operands): For example, Slide 27 encodes addi sp, sp, 4 ( sp = sp + 4 ), using addi opcode = 8 ( 001000 ) and sp = 29 ( 11101 ):

### L4-27: Immediate Operands

Preview: [../../web-content/slides/L4-27.webp](../../web-content/slides/L4-27.webp). Content words: 31.

```text
Immediate Operands
Make operand part of instruction itself!
Design Principle 4: Make the common case fast
Example: addi $sp, $sp, 4 # $sp = $sp + 4
001000 11101 11101 0000000000000100
6 bits 5 bits 5 bits 16 bits
op rs rt 16 bit number
27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:900: MIPS solves this by putting the constant directly inside the instruction as an I-type immediate operand. That gives immediate instructions addi , slti , andi , and ori for add, set-less-than, AND,...

Best unmarked candidates:

- part2.md:898 (0.12, Small Constants and Immediate Operands): Slide 26 notes that small constants make up roughly 50% of operands in real programs, as in A = A + 5; , B = B + 1;...
- part2.md:1125 (0.11, The Five MIPS Addressing Modes): 1. Immediate addressing: the operand is a constant stored inside the instruction itself (for example, addi sp, sp, 4...

### L4-28: How about larger constants?

Preview: [../../web-content/slides/L4-28.webp](../../web-content/slides/L4-28.webp). Content words: 35. Flags: check.

```text
How about larger constants?
First we need to load a 32 bit constant into a register
Must use two instructions for this: first new load upper immediate instruction
for upper 16 bits
lui $t0, 1010101010101010 filled with zeros
1010101010101010 0000000000000000
Then get lower 16 bits in place:
ori $t0, $t0, 1010101010101010
1010101010101010 0000000000000000
0000000000000000 1010101010101010
ori
1010101010101010 1010101010101010
Now the constant is in place, use register-register arithmetic
28
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:916: An I-type Immediate Value holds only 16 bits, so a single instruction cannot load an arbitrary 32-bit constant into a register. Slide 28 loads a 32-bit constant in two instructions:

Best unmarked candidates:

- part2.md:1026 (0.07, Set on Less Than and Building...): Loading a 32-bit constant with lui and ori instead of addi Write a two-instruction MIPS sequence to load the 32-bit...
- part2.md:1266 (0.07, Quick Revision: MIPS Instruction Set): Branches, jumps, immediates, logical ops, and procedures Concept Key fact to recall Where :- :- :- Branch...

### L4-29: So far

Preview: [../../web-content/slides/L4-29.webp](../../web-content/slides/L4-29.webp). Content words: 40. Flags: check.

```text
So far
Instruction Format Meaning
add $s1,$s2,$s3 R $s1 = $s2 + $s3
sub $s1,$s2,$s3 R $s1 = $s2 - $s3
lw $s1,100($s2) I $s1 = Memory[$s2+100]
sw $s1,100($s2) I Memory[$s2+100] = $s1
bne $s4,$s5,Lab1 I Next instr. is at Lab1 if $s4 != $s5
beq $s4,$s5,Lab2 I Next instr. is at Lab2 if $s4 = $s5
j Lab3 J Next instr. is at Lab3
Formats: R op rs rt rd shamt funct
I op rs rt 16 bit address
J op 26 bit address
29
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:940: Slide 29 pauses here to summarize the core instruction set covered so far across all three formats ( Core MIPS instructions checkpoint table ):

Best unmarked candidates:

- part2.md:1157 (0.19, MIPS Format Overview and Instruction...): Category Instruction Example Meaning Comments :- :- :- :- :- Arithmetic add add s1, s2, s3 s1 = s2 + s3 Three...
- part2.md:783 (0.18, Unconditional Jumps and J-Type...): text beq s4, s5, Lab1 if i == j, jump to the else block add s3, s4, s5 h = i + j j Lab2 skip the else block Lab1:...

### L4-30: Logical Operations

Preview: [../../web-content/slides/L4-30.webp](../../web-content/slides/L4-30.webp). Content words: 23. Flags: check.

```text
Logical Operations
Shift Logical Left (SLL $S1,$S2,10)
Shift Logical Right (SRL $S1,$S2,10)
AND (AND $S1,$S2,$S3)
OR (OR $S1,$S2,$S3)
NOR (NOR $S1,$S2,$S3)
ANDI (ANDI $S1,$S2,100)
ORI (ORI $S1,$S2,100)
30
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:954: Sometimes a program must inspect or change individual bits inside a 32-bit word rather than treating the word as one integer. Slide 30 lists the seven MIPS logical and shift instructions alongside...

Best unmarked candidates:

- part2.md:944 (0.19, Building 32-Bit Constants with lui...): Instruction Format Meaning :- :-: :- add s1, s2, s3 R s1 = s2 + s3 sub s1, s2, s3 R s1 = s2 - s3 lw s1, 100( s2) I...
- part2.md:979 (0.18, Shift and Bitwise Logical Operations): - sll t2, s0, 2 slides the 1 from bit 3 to bit 5 and appends 00 on the right, giving ... 0010 0000 = 32 10 ( 8 2 2 =...

### L4-31: Shift Instructions

Preview: [../../web-content/slides/L4-31.webp](../../web-content/slides/L4-31.webp). Content words: 28. Flags: check.

```text
Shift Instructions
op rs rt rd shamt funct
6 bits 5 bits 5 bits 5 bits 5 bits 6 bits
sll $t2, $s0, 2
Shift left logical (sll)
- Shift left and fill with 0 bits
- sll by i bits multiplies by 2i
Shift right logical (srl)
- Shift right and fill with 0 bits
- srl by i bits divides by 2i (unsigned only) 31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:968: Slide 31 explains the two R-type shift instructions , which finally use the 5-bit shamt field introduced in The R-Type Format :

Best unmarked candidates:

- part2.md:958 (0.18, Shift and Bitwise Logical Operations): Operation C Java MIPS :- :-: :-: :- Shift left << << sll Shift right (logical) >> >>> srl Bitwise AND & & and , andi...
- part2.md:982 (0.12, Shift and Bitwise Logical Operations): shows the exact bit movement and 0-bit fill for both instructions.

### L4-32: Shift Instructions: Example

Preview: [../../web-content/slides/L4-32.webp](../../web-content/slides/L4-32.webp). Content words: 30. Flags: check.

```text
Shift Instructions: Example
Suppose register $s0 contained
0000 0000 0000 0000 0000 0000 0000 10002
After executing the below instruction
- sll $t2, $s0, 2 (reg $t2 = reg $s0 << 2 bits)
Register $t2 value would be
0000 0000 0000 0000 0000 0000 0010 00002
After executing the below instruction
- srl $t3, $s0, 2 (reg $t3 = reg $s0 >> 2 bits)
The register $t3 value would be
0000 0000 0000 0000 0000 0000 0000 00102
32
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:975: Slide 32 traces both shifts on s0 = 8 10 ( 0000 0000 0000 0000 0000 0000 0000 1000 ):

Best unmarked candidates:

- part2.md:400 (0.08, Encoding an R-Type Instruction to...): Answer. The binary encoding of add 4, 3, 2 is 0000 0000 0110 0010 0010 0000 0010 0000 and its hexadecimal encoding...
- part2.md:376 (0.07, Encoding an R-Type Instruction to...): - Binary (grouped in fours): 0000 0000 0110 0010 0010 0000 0010 0000 . - Hexadecimal: 0x0062 2020 (printed without a...

### L4-33: AND Instruction

Preview: [../../web-content/slides/L4-33.webp](../../web-content/slides/L4-33.webp). Content words: 33.

```text
AND Instruction
Used to mask bits in a word
- Select some bits, clear others to 0 For the instruction andi $1, $2,100
Example 16 bits constant is Zero-extended to 32
bits before bitwise AND operation with $2
and $t0, $t1, $t2
$t2 0000 0000 0000 0000 0000 1101 1100 0000
$t1 0000 0000 0000 0000 0011 1100 0000 0000
$t0 0000 0000 0000 0000 0000 1100 0000 0000
33
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:992: Bitwise AND ( and , andi ) selects chosen bits from a word and clears all other bits to 0 , an operation called masking . A bit in the result is 1 only where both inputs hold 1 . Slide 33 computes...

Best unmarked candidates:

- part2.md:1004 (0.57, Shift and Bitwise Logical Operations): l4-and-or-mask Bitwise AND masking and OR bit-setting on the lower 16 bits of registers t2 and t1 from Slides 33 and...
- part2.md:977 (0.17, Shift and Bitwise Logical Operations): Slide 32 traces both shifts on s0 = 8 10 ( 0000 0000 0000 0000 0000 0000 0000 1000 ):

### L4-34: OR Instructions

Preview: [../../web-content/slides/L4-34.webp](../../web-content/slides/L4-34.webp). Content words: 27. Flags: check.

```text
OR Instructions
Useful to include bits in a word
- Set some bits to 1, leave others unchanged
Example
or $t0, $t1, $t2
$t2 0000 0000 0000 0000 0000 1101 1100 0000
$t1 0000 0000 0000 0000 0011 1100 0000 0000
$t0 0000 0000 0000 0000 0011 1101 1100 0000
ori $t0, $t1, constant
34
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:998: Bitwise OR ( or , ori ) sets chosen bits to 1 while leaving all other bits unchanged. A bit in the result is 1 wherever either input holds 1 . Slide 34 runs or t0, t1, t2 on the same two values (...

Best unmarked candidates:

- part2.md:977 (0.15, Shift and Bitwise Logical Operations): Slide 32 traces both shifts on s0 = 8 10 ( 0000 0000 0000 0000 0000 0000 0000 1000 ):
- part2.md:502 (0.10, Encoding I-Type Instructions and...): 1. Write +4 in 16 bits: 0000 0000 0000 0100 . 2. Invert every bit ( 0 to 1 , 1 to 0 ): 1111 1111 1111 1011 . Each...

### L4-35: slt (Set-less-than) Instruction

Preview: [../../web-content/slides/L4-35.webp](../../web-content/slides/L4-35.webp). Content words: 31.

```text
slt (Set-less-than) Instruction
Set dest to 1 if a condition is TRUE otherwise, set it to 0
slt rd, rs, rt
- if (rs < rt) rd = 1; else rd = 0
slti rt, rs, constant
- if (rs < constant) rt = 1; else rt = 0
Used in combination with beq, bne (to implement blt $s1, $s2, L)
slt $t0, $s1, $s2 # if ($s1 < $s2)
bne $t0, $zero, L # branch to L
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1012: MIPS omits a single hardware instruction for "branch if less than" ( blt ). Comparing and branching in one cycle would lengthen the clock period. Instead, Slide 35 provides set on less than ( slt...

Best unmarked candidates:

- part2.md:1266 (0.13, Quick Revision: MIPS Instruction Set): Branches, jumps, immediates, logical ops, and procedures Concept Key fact to recall Where :- :- :- Branch...
- part2.md:944 (0.11, Building 32-Bit Constants with lui...): Instruction Format Meaning :- :-: :- add s1, s2, s3 R s1 = s2 + s3 sub s1, s2, s3 R s1 = s2 - s3 lw s1, 100( s2) I...

### L4-36: Procedure Call Instructions

Preview: [../../web-content/slides/L4-36.webp](../../web-content/slides/L4-36.webp). Content words: 31.

```text
Procedure Call Instructions
Procedure call: jump and link
jal ProcedureLabel [j Format]
- Address of following instruction put in $ra
- Jumps to target address
Procedure return: jump register
jr $ra [R Format]
- Copies $ra to program counter
- Can also be used for computed jumps
e.g., for case/switch statements
36
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1089: Breaking a program into reusable procedures requires jumping to a procedure and later returning to the exact instruction after the call. MIPS handles calls and returns with three jump...
- part2.md:1093: Calling a procedure requires both jumping to its first instruction and remembering where to resume afterwards. Slide 36 introduces the MIPS call-and-return pair:

Best unmarked candidates:

- part2.md:1109 (0.25, Procedure Call and Return Instructions): l4-jal-jr-flow Procedure call and return with jal and jr ra, alongside the R-type bit fields of jalr r2 and jr r2...
- part2.md:1107 (0.23, Procedure Call and Return Instructions): pairs the caller-to-callee control flow of jal and jr ra with the R-type bit strips of jalr r2 and jr r2 .

### L4-37: JALR and JR uses R-Type

Preview: [../../web-content/slides/L4-37.webp](../../web-content/slides/L4-37.webp). Content words: 37. Flags: check.

```text
JALR and JR uses R-Type
JALR (Jump And Link Register) and JR (Jump Register)
- Considered as R-type
- Unconditional jump
- JALR used for procedural call
Jump target address
31 26 25 21 20 16 15 11 10 6 5 0
jalr r2 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 1 1 1 1 1 0 0 0 0 0 0 0 1 0 0 1
or opcode rs 0 rd 0 funct
jalr r31, r2 (default=31)
31 26 25 21 20 16 15 11 10 6 5 0
jr r2 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0
opcode rs 0 0 0 funct
37
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1100: When the procedure address itself sits in a register (such as a function pointer), MIPS provides jump and link register ( jalr ). Slide 37 shows that both jalr and jr use R-type with opcode = 0 ,...

Best unmarked candidates:

- part2.md:330 (0.23, Encoding an R-Type Instruction to...): Field opcode rs rt rd shamt funct :- :-: :-: :-: :-: :-: :-: Bit positions 31 to 26 25 to 21 20 to 16 15 to 11 10 to...
- part2.md:328 (0.07, Encoding an R-Type Instruction to...): Slide 15 numbers the 32 bit positions from bit 31 on the left down to bit 0 on the right. While Slide 14 and Slide...

### L4-38: MIPS Addressing Modes

Preview: [../../web-content/slides/L4-38.webp](../../web-content/slides/L4-38.webp). Content words: 27. Flags: check.

```text
MIPS Addressing Modes
1. Immediate addressing
op rs rt Immediate
2. Register addressing
op rs rt rd ... funct Registers
Register
3. Base addressing
op rs rt Address Memor y
Register + Byte Halfword Word
4. PC-relative addressing
op rs rt Address Memor y
PC + Word
5. Pseudodirect addressing
op Address Memor y
PC Word
38
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1121: An addressing mode is the rule an instruction uses to locate its operand or next instruction address. Every instruction in this chapter uses one of the five MIPS addressing modes shown on Slide 38 :

Best unmarked candidates:

- part2.md:1218 (0.64, MIPS Format Overview and Instruction...): Matching MIPS instructions to formats and addressing modes Classify each of the five instructions below by its MIPS...
- part2.md:1091 (0.17, Procedure Calls, Addressing Modes,...): Breaking a program into reusable procedures requires jumping to a procedure and later returning to the exact...

### L4-39: Overview of MIPS

Preview: [../../web-content/slides/L4-39.webp](../../web-content/slides/L4-39.webp). Content words: 30. Flags: check.

```text
Overview of MIPS
Simple instructions - all 32 bits wide
Very structured - no unnecessary baggage
Only three instruction formats
R op rs rt rd shamt funct
I op rs rt 16 bit address
J op 26 bit address
39
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1141: Every MIPS instruction is 32 bits wide and fits into just three clean formats ( R-type , I-type , and J-type ). Slide 39 highlights how this regularity removes unnecessary baggage in hardware....

Best unmarked candidates:

- part2.md:1218 (0.11, MIPS Format Overview and Instruction...): Matching MIPS instructions to formats and addressing modes Classify each of the five instructions below by its MIPS...
- part2.md:1175 (0.10, MIPS Format Overview and Instruction...): Tracing a procedure call with jal and encoding jr ra A caller sits at byte address 0x0040 0010 with initial a0 = 6...

### L4-40: MIPS Assembly Language-Summay

Preview: [../../web-content/slides/L4-40.webp](../../web-content/slides/L4-40.webp). Content words: 75.

```text
MIPS Assembly Language-Summay
MIPS assembly language
Category Instruction Example Meaning Comments
add add $s1, $s2, $s3 $s1 = $s2 + $s3 Three operands; data in registers
Arithmetic subtract sub $s1, $s2, $s3 $s1 = $s2 - $s3 Three operands; data in registers
add immediate addi $s1, $s2, 100 $s1 = $s2 + 100 Used to add constants
load word lw $s1, 100($s2) $s1 = Memory[$s2 + 100] Word from memory to register
store word sw $s1, 100($s2) Memory[$s2 + 100] = $s1 Word from register to memory
Data transfer load byte lb $s1, 100($s2) $s1 = Memory[$s2 + 100] Byte from memory to register
store byte sb $s1, 100($s2) Memory[$s2 + 100] = $s1 Byte from register to memory
load upper immediate lui $s1, 100 $s1 = 100 * 2
16 Loads constant in upper 16 bits
branch on equal beq $s1, $s2, 25 if ($s1 == $s2) go to Equal test; PC-relative branch
PC + 4 + 100
branch on not equal bne $s1, $s2, 25 if ($s1 != $s2) go to Not equal test; PC-relative
PC + 4 + 100
Conditional
branch set on less than slt $s1, $s2, $s3 if ($s2 < $s3) $s1 = 1; Compare less than; for beq, bne
else $s1 = 0
set less than slti $s1, $s2, 100 if ($s2 < 100) $s1 = 1; Compare less than constant
immediate else $s1 = 0
jump j 2500 go to 10000 Jump to target address
Uncondi- jump register jr $ra go to $ra For switch, procedure return
tional jump jump and link jal 2500 $ra = PC + 4; go to 10000 For procedure call 40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part2.md:1153: Slide 40 collects the core instructions taught in this lecture, adding load byte ( lb ) and store byte ( sb ) alongside lw and sw . The slide heading prints "MIPS Assembly Language-Summay", a typo...

Best unmarked candidates:

- part2.md:944 (0.22, Building 32-Bit Constants with lui...): Instruction Format Meaning :- :-: :- add s1, s2, s3 R s1 = s2 + s3 sub s1, s2, s3 R s1 = s2 - s3 lw s1, 100( s2) I...
- part2.md:1266 (0.09, Quick Revision: MIPS Instruction Set): Branches, jumps, immediates, logical ops, and procedures Concept Key fact to recall Where :- :- :- Branch...

### L4-41: Thank You!

Preview: [../../web-content/slides/L4-41.webp](../../web-content/slides/L4-41.webp). Content words: 9. Flags: skipped.

```text
Thank You!
41
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part2.md:364 (0.00, Encoding an R-Type Instruction to...): 4. Cut the joined 32 bits into eight 4-bit nibbles and convert each to hex. Each nibble matches one box in the...
- part2.md:498 (0.00, Encoding I-Type Instructions and...): Now imagine a program uses base register s1 and needs the word 4 bytes below it, written lw t0, -4( s1) . Unsigned...

### L7-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L7-1.webp](../../web-content/slides/L7-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part3.md:1: Computers store every number as a fixed pattern of bits and run arithmetic with logic-gate circuits.

Best unmarked candidates:

- part3.md:1342 (0.02, Quick Revision: Arithmetic for Computers): IEEE 754 representation, FP arithmetic, MIPS FP, and rounding Topic Key rule or value Where :- :- :- Single / double...
- part3.md:1329 (0.01, Quick Revision: Arithmetic for Computers): Integer representation, overflow, multiply, and divide Topic Key rule or hardware fact Where :- :- :- 32-bit...

### L7-2: BITS Pilani

Preview: [../../web-content/slides/L7-2.webp](../../web-content/slides/L7-2.webp). Content words: 10. Flags: skipped.

```text
BITS Pilani
Pilani Campus
First Semester 2025-2026
Lecture 7-8 [MIPS Arithmetic]
```

Skipped: semester and lecture title slide; no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part3.md:1325 (0.03, Looking Ahead: ALU Design): Slide 50 points directly to the next lecture: ALU Design . That lecture builds the 1-bit and 32-bit adder, logic...
- part3.md:1227 (0.02, Accurate Arithmetic,...): If hardware truncated shifted bits immediately during alignment, additions could lose accuracy by 1 or more units in...

### L7-3: Today's Agenda

Preview: [../../web-content/slides/L7-3.webp](../../web-content/slides/L7-3.webp). Content words: 22. Flags: check.

```text
Today's Agenda
Number representations
- Integer
- Floating Point IEEE 754
Arithmetic Operations
- Multiply and Division
MIPS Arithmetic and Floating Point Instructions
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:5: This chapter follows the agenda of Lecture 7 on Slide 3 : unsigned and signed integers, addition and overflow, shift-add multiplication, and restoring division. It then covers IEEE 754 floating...

Best unmarked candidates:

- part3.md:489 (0.08, IEEE 754 Floating-Point Representation): The design behind IEEE 754 Pack each floating-point word left to right: sign, exponent, then fraction. Drop the...
- part3.md:941 (0.08, Floating-Point Addition and...): Unlike integer arithmetic, floating-point operands carry separate exponents, so hardware cannot simply feed two raw...

### L7-4: Arithmetic

Preview: [../../web-content/slides/L7-4.webp](../../web-content/slides/L7-4.webp). Content words: 24. Flags: check.

```text
Arithmetic
Where we've been:
- Performance
- Abstractions
Instruction Set Architecture
Assembly language and machine language operation
What's up ahead:
- Implementing the architecture a
32 ALU
result
32
b
32
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:9: As Slide 4 outlines, computer arithmetic answers three questions: how binary represents numbers, how integer circuits operate, and how hardware handles real values. Every integer operation runs...

Best unmarked candidates:

- part3.md:1357 (0.07, Quick Revision: Arithmetic for Computers): Term Also written as Defined at Card text :- :- :- :- ALU Arithmetic Logic Unit l7-unsigned-and-twos-complement...
- part3.md:1342 (0.07, Quick Revision: Arithmetic for Computers): IEEE 754 representation, FP arithmetic, MIPS FP, and rounding Topic Key rule or value Where :- :- :- Single / double...

### L7-5: Unsigned Binary Integers

Preview: [../../web-content/slides/L7-5.webp](../../web-content/slides/L7-5.webp). Content words: 31. Flags: check.

```text
Unsigned Binary Integers
Given an n-bit number
x = xn−12n−1 + xn−2 2n−2 + + x121 + x0 20
Range: 0 to +2n - 1
Example
0000 0000 0000 0000 0000 0000 0000 10112
= 0 + … + 1×23 + 0×22 +1×21 +1×20
= 0 + … + 8 + 0 + 2 + 1 = 1110
Using 32 bits
0 to +4,294,967,295
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:13: An n -bit unsigned integer represents non-negative whole numbers only ( Slide 5 ). Each bit x i at position i (numbered n - 1 on the left down to 0 on the right) carries a positive power of 2 :
- part3.md:90: Interpreting, sign-extending, and negating two's complement bits Answer all three parts using the two's complement rules. - (a) Interpret the 8-bit pattern 1110 1011 first as an unsigned integer...

Best unmarked candidates:

- part3.md:57 (0.11, Two's Complement Signed Integers): 32-bit binary pattern Hexadecimal Signed decimal value Role :- :-: -: :- 0000 0000 ... 0000 0000 0x0000 0000 0...
- part3.md:28 (0.09, Two's Complement Signed Integers): Unsigned binary cannot store negative numbers. Instead of adding a separate sign bit that creates two zeros, MIPS...

### L7-6: 2's Complement Signed Integers

Preview: [../../web-content/slides/L7-6.webp](../../web-content/slides/L7-6.webp). Content words: 35. Flags: check.

```text
2's Complement Signed Integers
Given an n-bit number
x = −xn−12n−1 + xn−2 2n−2 + + x121 + x0 20
Range: -2n - 1 to +2n - 1 - 1
Example
1111 1111 1111 1111 1111 1111 1111 11002
= -1×231 + 1×230 + … + 1×22 +0×21 +0×20
= -2,147,483,648 + 2,147,483,644 = -410
Using 32 bits
-2,147,483,648 to +2,147,483,647
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:26: Unsigned binary cannot store negative numbers. Instead of adding a separate sign bit that creates two zeros, MIPS uses two's complement representation ( Slide 6 ). The leftmost bit is the most...
- part3.md:90: Interpreting, sign-extending, and negating two's complement bits Answer all three parts using the two's complement rules. - (a) Interpret the 8-bit pattern 1110 1011 first as an unsigned integer...

Best unmarked candidates:

- part3.md:57 (0.30, Two's Complement Signed Integers): 32-bit binary pattern Hexadecimal Signed decimal value Role :- :-: -: :- 0000 0000 ... 0000 0000 0x0000 0000 0...
- part3.md:55 (0.18, Two's Complement Signed Integers): Slide 7 lists the MIPS 32-bit two's complement boundary table and states one key rule. Negative integers are exactly...

### L7-7: MIPS 2's Complement

Preview: [../../web-content/slides/L7-7.webp](../../web-content/slides/L7-7.webp). Content words: 34. Flags: check.

```text
MIPS 2's Complement
0000 0000 0000 0000 0000 0000 0000 0000two = 0ten
0000 0000 0000 0000 0000 0000 0000 0001two = + 1ten
0000 0000 0000 0000 0000 0000 0000 0010two = + 2ten
...
0111 1111 1111 1111 1111 1111 1111 1110two = + 2,147,483,646ten
0111 1111 1111 1111 1111 1111 1111 1111two = + 2,147,483,647ten
1000 0000 0000 0000 0000 0000 0000 0000two = - 2,147,483,648ten
1000 0000 0000 0000 0000 0000 0000 0001two = - 2,147,483,647ten
1000 0000 0000 0000 0000 0000 0000 0010two = - 2,147,483,646ten
...
1111 1111 1111 1111 1111 1111 1111 1101two = - 3ten
1111 1111 1111 1111 1111 1111 1111 1110two = - 2ten
1111 1111 1111 1111 1111 1111 1111 1111two = - 1ten
Negative integers are exactly those that have leftmost bit 1
7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:53: Slide 7 lists the MIPS 32-bit two's complement boundary table and states one key rule. Negative integers are exactly those that have leftmost bit 1.

Best unmarked candidates:

- part3.md:51 (0.21, Two's Complement Signed Integers): Check the 32-bit example from Slide 6 : 1111 1111 1111 1111 1111 1111 1111 1100 . Bit 31 contributes -2 31 = -2 ,147...
- part3.md:34 (0.12, Two's Complement Signed Integers): Two's complement signed integer value x = -x n-1 2 n-1 + x n-2 2 n-2 + + x 1 2 1 + x 0 2 0 An n -bit two's...

### L7-8: 2's Complement Operations

Preview: [../../web-content/slides/L7-8.webp](../../web-content/slides/L7-8.webp). Content words: 33.

```text
2's Complement Operations
Negation Shortcut:
- To negate any two's complement integer invert all bits and add 1
Sign Extension Shortcut:
- To convert an n-bit integer into an integer with more than n bits,
i.e., to make a narrow integer fill a wider word
Replicate the most significant bit(msb) of the original number to fill the
new bits to its left
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:68: Slide 8 gives two hardware shortcuts that work for every n -bit two's complement integer:
- part3.md:90: Interpreting, sign-extending, and negating two's complement bits Answer all three parts using the two's complement rules. - (a) Interpret the 8-bit pattern 1110 1011 first as an unsigned integer...

Best unmarked candidates:

- part3.md:28 (0.10, Two's Complement Signed Integers): Unsigned binary cannot store negative numbers. Instead of adding a separate sign bit that creates two zeros, MIPS...
- part3.md:15 (0.09, Unsigned and Two's Complement Integers): An n -bit unsigned integer represents non-negative whole numbers only ( Slide 5 ). Each bit x i at position i...

### L7-9: 2's Complement Addition

Preview: [../../web-content/slides/L7-9.webp](../../web-content/slides/L7-9.webp). Content words: 52. Flags: check.

```text
2's Complement Addition
Perform add on 4-bit numbers
0101 0110 1011 1001 1111
0001 0101 0111 1010 1110
Remember all registers are 4-bit including result register! No overflow when adding a positive
So you have to throw away the carry-out from the MSB!! and a negative number
No overflow when subtracting
numbers with the same sign
Overflow occurs when the result has
Overflow situation "wrong" sign (verify!):
- If the fixed number of bits (4, 8, 16, 32, etc.) in a register cannot
represent the result of the operation.
- Overflow does not mean there was a carry-out from the MSB
that we lost.
9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:129: Two's complement addition adds operands bit by bit from right to left and discards any carry out of the leftmost bit. Because two's complement wraps cleanly around the wheel in , the sum is exact...
- part3.md:200: Four-bit two's complement subtraction, overflow detection, and MIPS instructions Evaluate the following two 4-bit two's complement subtractions by converting A - B into A + (-B) : - (a) 0101 -...

Best unmarked candidates:

- part3.md:192 (0.08, Effects of Overflow in MIPS): l7-overflow-flow Carry-in versus carry-out overflow detection on 0110 + 0101 (left) and the MIPS overflow exception...
- part3.md:43 (0.07, Two's Complement Signed Integers): l7-twos-wheel Four-bit two's complement number wheel showing non-negative values (0 to +7), negative values (-8 to...

### L7-10: Effects of Overflow

Preview: [../../web-content/slides/L7-10.webp](../../web-content/slides/L7-10.webp). Content words: 65. Flags: check.

```text
Effects of Overflow
If an exception (interrupt) occurs Program running
- Control jumps to predefined address (interrupt |
handler) for exception. Exception occurs
- Interrupted address is stored in Exception |
Program Counter (EPC) register for possible Save offending instruction address → EPC
resumption. Record reason → Cause register
The instruction 'move from system control' mfc0 is |
used to copy EPC to a general purpose register so Jump to exception handler (kernel mode)
that jr can be used subsequently to return back to |
offending instruction. Handler uses $k0/$k1 as scratch, saves registers
Don't always want to cause exception on |
Read Cause → identify type → handle it
overflow
|
- add, addi, sub cause exceptions on overflow Restore registers
- addu, addiu, subu do not cause exceptions on |
overflow Return via EPC (mfc0 + jr) → resume program
10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:177: Not every language treats integer overflow the same way ( Slide 10 ). C ignores signed integer overflow, whereas languages like Ada and Fortran can raise an error. MIPS therefore provides two...
- part3.md:200: Four-bit two's complement subtraction, overflow detection, and MIPS instructions Evaluate the following two 4-bit two's complement subtractions by converting A - B into A + (-B) : - (a) 0101 -...

Best unmarked candidates:

- part3.md:138 (0.06, Binary Addition, Overflow, and...): Hardware detects signed overflow with a single exclusive-OR (XOR) gate on the MSB carries:
- part3.md:1329 (0.06, Quick Revision: Arithmetic for Computers): Integer representation, overflow, multiply, and divide Topic Key rule or hardware fact Where :- :- :- 32-bit...

### L7-11: Multiplication

Preview: [../../web-content/slides/L7-11.webp](../../web-content/slides/L7-11.webp). Content words: 25.

```text
Multiplication
Shift-add method Binary makes it easy:
Multiplicand 1000 Multiplier bit 1 => copy multiplicand (1 x multiplicand)
Multiplier x 1001 Multiplier bit 0 => place 0 (0 x multiplicand)
1000
0000
0000
1000
Product 01001000
m bits x n bits = m+n bit product
11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:247: Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a 64-bit product). On paper, binary multiplication works just like base-10 long...
- part3.md:326: Tracing refined shift-add multiplication and MIPS HI/LO registers - (a) Trace 1011 x 0101 ( 11 5 ) step by step on the 4-bit refined shift-add multiplier (8-bit Product register, 4 repetitions),...

Best unmarked candidates:

- part3.md:261 (0.66, Shift-Add Multiplier Hardware): The first multiplier on Slide 11 mimics long multiplication directly with a 64-bit Multiplicand register and a...
- part3.md:279 (0.66, Shift-Add Multiplier Hardware): Tracing 1000 times 1001 on the 4-bit refined multiplier Given. 4-bit Multiplicand 1000 ( 8 ) and 4-bit Multiplier...

### L7-12: Shift-Add Multiplier

Preview: [../../web-content/slides/L7-12.webp](../../web-content/slides/L7-12.webp). Content words: 11. Flags: check.

```text
Shift-Add Multiplier
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:259: The first multiplier on Slide 11 mimics long multiplication directly with a 64-bit Multiplicand register and a 64-bit ALU. Each cycle, it tests the least significant bit (LSB) of the 32-bit...
- part3.md:326: Tracing refined shift-add multiplication and MIPS HI/LO registers - (a) Trace 1011 x 0101 ( 11 5 ) step by step on the 4-bit refined shift-add multiplier (8-bit Product register, 4 repetitions),...

Best unmarked candidates:

- part3.md:1329 (0.10, Quick Revision: Arithmetic for Computers): Integer representation, overflow, multiply, and divide Topic Key rule or hardware fact Where :- :- :- 32-bit...
- part3.md:1357 (0.07, Quick Revision: Arithmetic for Computers): Term Also written as Defined at Card text :- :- :- :- ALU Arithmetic Logic Unit l7-unsigned-and-twos-complement...

### L7-13: Multiplication in MIPS

Preview: [../../web-content/slides/L7-13.webp](../../web-content/slides/L7-13.webp). Content words: 42.

```text
Multiplication in MIPS
Two 32-bit registers for product Pseudo-instructions mul (without overflow),
- HI: most-significant 32 bits mulo (with overflow), mulou (unsigned
with overflow) - mul rd, rs, rt
- LO: least-significant 32-bits
Take three 32-bit register operands, putting
the product (lower 32-bits) of two registers
Instructions into the third.
- mult rs, rt / multu rs, rt
64-bit product in HI/LO
- mfhi rd / mflo rd [R-type]
Move from HI/LO to rd
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:311: Because multiplying two 32-bit registers creates a 64-bit product, MIPS provides two dedicated 32-bit product registers outside the general-purpose register file ( Slide 13 ): - HI : holds the...
- part3.md:326: Tracing refined shift-add multiplication and MIPS HI/LO registers - (a) Trace 1011 x 0101 ( 11 5 ) step by step on the 4-bit refined shift-add multiplier (8-bit Product register, 4 repetitions),...

Best unmarked candidates:

- part3.md:249 (0.20, Binary Multiplication and MIPS Multiply): Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a...
- part3.md:253 (0.18, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...

### L7-14: Division

Preview: [../../web-content/slides/L7-14.webp](../../web-content/slides/L7-14.webp). Content words: 35. Flags: check.

```text
Division
1001 Quotient
Divisor 1000 1001010 Dividend
-1000
10
101
1010
-1000
10 Remainder
Junior school method
- See how big a multiple of the divisor can be subtracted, creating quotient digit at each step
Binary makes it easy ⇒ first, try 1 * divisor; if too big, 0 * divisor
Dividend = (Quotient * Divisor) + Remainder
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:359: Integer division takes a Dividend and a non-zero Divisor and produces two outputs: a Quotient and a Remainder ( Slide 14 ). Every valid integer division obeys the identity:
- part3.md:443: Step-by-step restoring division trace and MIPS HI/LO placement Divide 1011 ( 11 ) by 0011 ( 3 ) using the 4-bit restoring division hardware (8-bit Remainder and Divisor registers, 4-bit Quotient,...

Best unmarked candidates:

- part3.md:407 (0.71, Restoring Division Hardware): Tracing 74 divided by 8 on the restoring divider Given. Dividend 0100 1010 ( 74 ) in an 8-bit Remainder register and...
- part3.md:403 (0.19, Restoring Division Hardware): Read the flowchart top to bottom: blue subtracts the Divisor from Remainder, then purple checks whether Remainder 0...

### L7-15: Division in MIPS

Preview: [../../web-content/slides/L7-15.webp](../../web-content/slides/L7-15.webp). Content words: 48.

```text
Division in MIPS
div (signed), divu (unsigned), with two 32-bit register operands, divide the
contents of the operands and put remainder in Hi register and quotient in Lo.
Overflow is ignored in both cases.
Pseudo-instructions div (signed with overflow), divu (unsigned without
overflow) with three 32-bit register operands puts quotients of two registers
into third.
Pseudo div $rd, $rs, $rt expands to
- div $rs, $rt # Perform signed division, result in LO/HI
- mflo $rd # Move quotient (LO) into $d
MIPS s/w must check the divisor to discover division by zero as well as overflow.
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:429: MIPS reuses the exact same HI and LO registers for division ( Slide 15 ), storing the Remainder in HI and the Quotient in LO :
- part3.md:443: Step-by-step restoring division trace and MIPS HI/LO placement Divide 1011 ( 11 ) by 0011 ( 3 ) using the 4-bit restoring division hardware (8-bit Remainder and Divisor registers, 4-bit Quotient,...

Best unmarked candidates:

- part3.md:363 (0.24, Binary Division and MIPS Divide): Division identity Dividend = Quotient Divisor + Remainder For unsigned integers, 0 Remainder < Divisor .
- part3.md:361 (0.21, Binary Division and MIPS Divide): Integer division takes a Dividend and a non-zero Divisor and produces two outputs: a Quotient and a Remainder (...

### L7-16: Division Hardware

Preview: [../../web-content/slides/L7-16.webp](../../web-content/slides/L7-16.webp). Content words: 15. Flags: check.

```text
Division Hardware
Initially divisor
in left half
Initially dividend
16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:377: Unlike a human who can tell by eye whether the divisor fits, hardware tests by subtracting first and checking the sign ( Slide 16 ). If the subtraction goes negative, hardware restores the...
- part3.md:443: Step-by-step restoring division trace and MIPS HI/LO placement Divide 1011 ( 11 ) by 0011 ( 3 ) using the 4-bit restoring division hardware (8-bit Remainder and Divisor registers, 4-bit Quotient,...

Best unmarked candidates:

- part3.md:425 (0.69, Restoring Division Hardware): mul-div-stepper preset=l7-14 Step through 74 / 8 on the restoring divider of Slide 16 to watch every subtract,...
- part3.md:407 (0.69, Restoring Division Hardware): Tracing 74 divided by 8 on the restoring divider Given. Dividend 0100 1010 ( 74 ) in an 8-bit Remainder register and...

### L7-17: Division Hardware

Preview: [../../web-content/slides/L7-17.webp](../../web-content/slides/L7-17.webp). Content words: 19. Flags: check.

```text
Division Hardware
One cycle per partial-remainder subtraction
Looks a lot like a multiplier!
- Same hardware can be used for both
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:383: Slide 17 then introduces refined division hardware : hold the 32-bit Divisor fixed, shrink the ALU to 32 bits, and shift the 64-bit Remainder left while inserting each Quotient bit on the right....

Best unmarked candidates:

- part3.md:379 (0.21, Restoring Division Hardware): Unlike a human who can tell by eye whether the divisor fits, hardware tests by subtracting first and checking the...
- part3.md:381 (0.18, Restoring Division Hardware): In the first hardware version on Slide 16 , an n -bit Divisor starts in the left half of a 2n -bit Divisor register,...

### L7-18: Floating Point

Preview: [../../web-content/slides/L7-18.webp](../../web-content/slides/L7-18.webp). Content words: 35. Flags: check.

```text
Floating Point
Representation for non-integral numbers
- Including very small and very large numbers
Like scientific notation
- -2.34 × 1056 (Normalized)
- +0.002 × 10-4
- +987.02 × 109
In binary
- ±1.xxxxxxx2 × 2yyyy
Types float and double in C
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:477: Fixed-width 32-bit and 64-bit integers cannot store fractions like 0.75 or huge quantities like 6.02 10 23 . As Slide 18 explains, computers represent non-integers in binary scientific notation...

Best unmarked candidates:

- part3.md:487 (0.69, IEEE 754 Floating-Point Representation): To store floating-point values uniformly across computers, the Institute of Electrical and Electronics Engineers...
- part3.md:1052 (0.19, Floating-Point Multiplication): l7-fp-mul-steps Step-by-step IEEE 754 floating-point multiplication pipeline on -1.5 times 2 to the -120 and 1.5...

### L7-19: IEEE 754 Representation

Preview: [../../web-content/slides/L7-19.webp](../../web-content/slides/L7-19.webp). Content words: 29.

```text
IEEE 754 Representation
single: 8 bits single: 23 bits
double: 11 bits double: 52 bits
S Exponent Fraction
x = ( −1) S × (1 + Fraction) × 2(Exponent −Bias)
S: sign bit (0 ⇒ non-negative, 1 ⇒ negative)
Normalize significand: 1.0 ≤ |significand| < 2.0
Significand is Fraction with the "1." restored
Exponent: actual exponent + Bias
Single: Bias = 127; Double: Bias = 1023
19
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:485: To store floating-point values uniformly across computers, the Institute of Electrical and Electronics Engineers defined the IEEE 754 standard ( Slide 18 , Slide 19 ). It specifies two core...
- part3.md:916: Testing a two's complement exponent design A classmate proposes replacing the biased-127 exponent in single precision with an 8-bit two's complement exponent, keeping the order S , Exponent ,...

Best unmarked candidates:

- part3.md:774 (0.25, The Complete IEEE 754 Encoding Table): Decoding an IEEE 754 bit pattern 1. Expand to binary and slice the three fields. Convert each hex digit to 4 bits...
- part3.md:703 (0.22, Denormalized Numbers): Denormalized IEEE 754 value x = (-1) S (0 + Fraction ) 2 (1 - Bias ) Applies when Exponent = 0 and Fraction 0 . For...

### L7-20: Single Precision Range

Preview: [../../web-content/slides/L7-20.webp](../../web-content/slides/L7-20.webp). Content words: 32.

```text
Single Precision Range
Exponents 00000000 and 11111111 are reserved
Smallest value
- Exponent: 00000001
⇒ actual exponent = 1 - 127 = -126
- Fraction: 000…00 ⇒ significand = 1.0
- ±1.0 × 2-126 ≈ ±1.2 × 10-38
Largest value
- Exponent: 11111110
⇒ actual exponent = 254 - 127 = +127
- Fraction: 111…11 ⇒ significand ≈ 2.0
- ±2.0 × 2+127 ≈ ±3.4 × 10+38
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:524: Knowing the bit widths lets you compute the smallest and largest magnitudes a normalized floating-point word can hold. Slide 20 and Slide 21 call these endpoints Smallest value and Largest value ....
- part3.md:784: Half-precision denormalized spacing and choosing exponent width A 16-bit IEEE-style format has 1 sign bit S , a 5-bit Exponent ( Bias = 2 4 - 1 = 15 , reserving 0 and 31 ), and a 10-bit Fraction ....

Best unmarked candidates:

- part3.md:561 (0.29, Single and Double Precision Range): Range property Single precision Double precision :- :-: :-: Normalized Exponent field 1 to 254 1 to 2046 Actual...
- part3.md:559 (0.24, Single and Double Precision Range): Adding 3 extra exponent bits (from 8 to 11) expands the decimal range from 10 38 to 10 308 .

### L7-21: Double Precision Range

Preview: [../../web-content/slides/L7-21.webp](../../web-content/slides/L7-21.webp). Content words: 32.

```text
Double Precision Range
Exponents 0000…00 and 1111…11 are reserved
Smallest value
- Exponent: 00000000001
⇒ actual exponent = 1 - 1023 = -1022
- Fraction: 000…00 ⇒ significand = 1.0
- ±1.0 × 2-1022 ≈ ±2.2 × 10-308
Largest value
- Exponent: 11111111110
⇒ actual exponent = 2046 - 1023 = +1023
- Fraction: 111…11 ⇒ significand ≈ 2.0
- ±2.0 × 2+1023 ≈ ±1.8 × 10+308
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:544: Double precision gives Exponent 11 bits, running from 0 ( 000 0000 0000 ) to 2047 ( 111 1111 1111 ). Reserving 0 and 2047 leaves Exponent = 1 to 2046 ( Slide 21 ):

Best unmarked candidates:

- part3.md:526 (0.73, Single and Double Precision Range): Knowing the bit widths lets you compute the smallest and largest magnitudes a normalized floating-point word can...
- part3.md:530 (0.25, Single and Double Precision Range): 1. Smallest normalized magnitude in single precision. Choose the smallest allowed exponent and the smallest...

### L7-22: Floating Point Precision

Preview: [../../web-content/slides/L7-22.webp](../../web-content/slides/L7-22.webp). Content words: 24.

```text
Floating Point Precision
Relative precision
- All fraction bits are significant
- Single: approx 2-23
Equivalent to 23 × log102 ≈ 23 × 0.3 ≈ 6 decimal digits of precision
- Double: approx 2-52
Equivalent to 52 × log102 ≈ 52 × 0.3 ≈ 16 decimal digits of precision
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:571: Range tells you how large or small a number can be. Relative precision is the step to the next representable number divided by the number itself, which tells you how many significant digits stay...
- part3.md:784: Half-precision denormalized spacing and choosing exponent width A 16-bit IEEE-style format has 1 sign bit S , a 5-bit Exponent ( Bias = 2 4 - 1 = 15 , reserving 0 and 31 ), and a 10-bit Fraction ....

Best unmarked candidates:

- part3.md:1163 (0.13, MIPS Floating-Point Instructions): Suffix .s denotes single precision and .d denotes double precision ( Slide 44 , Slide 45 ):
- part3.md:1066 (0.13, Floating-Point Multiplication): Binary floating-point addition and rounding-triggered renormalization - (a) Compute 1.5 + (-0.1875) in IEEE 754...

### L7-23: Floating Point Example

Preview: [../../web-content/slides/L7-23.webp](../../web-content/slides/L7-23.webp). Content words: 30. Flags: check.

```text
Floating Point Example
Represent -0.75
-0.75 = (-1)1 × 1.12 × 2-1
S=1
Fraction = 1000…002
Exponent = -1 + Bias
Single: -1 + 127 = 126 = 011111102
Double: -1 + 1023 = 1022 = 011111111102
Single: 1011111101000…00
Double: 1011111111101000…00
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:584: Some fractions split into powers of 2 by eye ( 0.75 = 0.5 + 0.25 ), while others do not. Try converting 0.3125 to binary by doubling it step by step: 1. 0.3125 2 = 0.625 : integer digit 0 ,...
- part3.md:820: Encoding +0.7 (round-down case) and -13.625 into IEEE 754 Encode each decimal value into IEEE 754 representation: - (a) Encode +0.7 into 32-bit single precision (showing the leftover bits and...

Best unmarked candidates:

- part3.md:517 (0.15, IEEE 754 Floating-Point Representation): Normalized IEEE 754 value x = (-1) S (1 + Fraction ) 2 ( Exponent - Bias ) Here x is the real value, S is 0 or 1 ,...
- part3.md:1020 (0.13, Floating-Point Multiplication): Floating-point multiplication algorithm 1. Add exponents and subtract Bias. Because both stored exponents include...

### L7-24: Denormalized Numbers

Preview: [../../web-content/slides/L7-24.webp](../../web-content/slides/L7-24.webp). Content words: 26.

```text
Denormalized Numbers
Used to handle exponent underflow (exponent is
too small to represent)
- How to fit exponent in representable range?
Shift fraction to the right
Exponent = 000...0 ⇒ hidden bit is 0
1−Bias
x = ( −1) × (0 + Fraction) × 2
S
24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:675: Now suppose a calculation produces +2 -128 in single precision. Its actual exponent is -128 , below the smallest normalized exponent of -126 . That condition is exponent underflow : as Slide 24...
- part3.md:784: Half-precision denormalized spacing and choosing exponent width A 16-bit IEEE-style format has 1 sign bit S , a 5-bit Exponent ( Bias = 2 4 - 1 = 15 , reserving 0 and 31 ), and a 10-bit Fraction ....

Best unmarked candidates:

- part3.md:1357 (0.11, Quick Revision: Arithmetic for Computers): Term Also written as Defined at Card text :- :- :- :- ALU Arithmetic Logic Unit l7-unsigned-and-twos-complement...
- part3.md:517 (0.09, IEEE 754 Floating-Point Representation): Normalized IEEE 754 value x = (-1) S (1 + Fraction ) 2 ( Exponent - Bias ) Here x is the real value, S is 0 or 1 ,...

### L7-25: IEEE 754 Encoding

Preview: [../../web-content/slides/L7-25.webp](../../web-content/slides/L7-25.webp). Content words: 11. Flags: check.

```text
IEEE 754 Encoding
25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:714: What should hardware return when a product overflows past 3.4 10 38 or a calculation divides a non-zero number by zero? What if an operation has no valid numerical answer? Reserving the all-one...
- part3.md:864: Decoding four 32-bit IEEE 754 hexadecimal patterns Classify each single-precision IEEE 754 hex word using the encoding table and find its exact value (leave powers of 2 unexpanded where needed): -...

Best unmarked candidates:

- part3.md:703 (0.63, Denormalized Numbers): Denormalized IEEE 754 value x = (-1) S (0 + Fraction ) 2 (1 - Bias ) Applies when Exponent = 0 and Fraction 0 . For...
- part3.md:822 (0.30, The Complete IEEE 754 Encoding Table): Encoding +0.7 (round-down case) and -13.625 into IEEE 754 Encode each decimal value into IEEE 754 representation: -...

### L7-26: Floating Point Addition [Decimal]

Preview: [../../web-content/slides/L7-26.webp](../../web-content/slides/L7-26.webp). Content words: 39. Flags: check.

```text
Floating Point Addition [Decimal]
Consider a 4-digit decimal example
9.999 × 101 + 1.610 × 10-1
1. Align decimal points
Shift number with smaller exponent
9.999 × 101 + 0.016 × 101
2. Add significands
9.999 × 101 + 0.016 × 101 = 10.015 × 101
3. Normalize result & check for over/underflow
1.0015 × 102
4. Round and renormalize if necessary
1.002 × 102
26
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:939: Unlike integer arithmetic, floating-point operands carry separate exponents, so hardware cannot simply feed two raw 32-bit words into one integer adder. Both floating-point addition and...
- part3.md:943: You cannot add 9.999 10 1 and 1.610 10 -1 directly until both share the same power of 10 . Floating-point addition follows four stages ( Slide 26 , Slide 27 ):

Best unmarked candidates:

- part3.md:956 (0.90, Floating-Point Addition: Decimal and...): Floating-point addition in decimal and binary (Slides 26 and 27) Given. (a) 4-digit decimal sum 9.999 10 1 + 1.610...
- part3.md:984 (0.23, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:

### L7-27: Floating Point Addition [Binary]

Preview: [../../web-content/slides/L7-27.webp](../../web-content/slides/L7-27.webp). Content words: 38.

```text
Floating Point Addition [Binary]
Now consider a 4-digit binary example
1.0002 × 2-1 + -1.1102 × 2-2 (0.5 + -0.4375)
1. Align binary points
Shift number with smaller exponent
1.0002 × 2-1 + -0.1112 × 2-1
2. Add significands
1.0002 × 2-1 + -0.1112 × 2-1 = 0.0012 × 2-1
3. Normalize result & check for over/underflow
1.0002 × 2-4, with no over/underflow
4. Round and renormalize if necessary
1.0002 × 2-4 (no change) = 0.0625
27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:954: Floating-point addition in decimal and binary (Slides 26 and 27) Given. (a) 4-digit decimal sum 9.999 10 1 + 1.610 10 -1 ( Slide 26 ). (b) 4-bit binary sum 1.000 2 2 -1 + (-1.110 2 2 -2 ) ( Slide...
- part3.md:1064: Binary floating-point addition and rounding-triggered renormalization - (a) Compute 1.5 + (-0.1875) in IEEE 754 single precision step by step, and give the final 8-digit hex word. - (b) Using...

Best unmarked candidates:

- part3.md:945 (0.70, Floating-Point Addition: Decimal and...): You cannot add 9.999 10 1 and 1.610 10 -1 directly until both share the same power of 10 . Floating-point addition...
- part3.md:947 (0.28, Floating-Point Addition: Decimal and...): Floating-point addition algorithm 1. Align points. Shift the significand of the number with the smaller exponent...

### L7-28: FP Addition Hardware

Preview: [../../web-content/slides/L7-28.webp](../../web-content/slides/L7-28.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
28
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:982: Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:

Best unmarked candidates:

- part3.md:1006 (0.21, Floating-Point Addition Hardware): l7-fp-add-hw Five-stage floating-point addition hardware datapath: exponent comparison, right shift for alignment,...
- part3.md:1004 (0.20, Floating-Point Addition Hardware): shows all five stages connected in one datapath.

### L7-29: FP Addition Hardware

Preview: [../../web-content/slides/L7-29.webp](../../web-content/slides/L7-29.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
29
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:988: 2. Shift smaller significand right ( Slide 29 ). Control drives three multiplexers: one picks the larger exponent, one sends the smaller significand into Shift right , and one passes the larger...

Best unmarked candidates:

- part3.md:984 (0.22, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:
- part3.md:1006 (0.21, Floating-Point Addition Hardware): l7-fp-add-hw Five-stage floating-point addition hardware datapath: exponent comparison, right shift for alignment,...

### L7-30: FP Addition Hardware

Preview: [../../web-content/slides/L7-30.webp](../../web-content/slides/L7-30.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
30
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:992: 3. Add significands ( Slide 30 ). A Big ALU adds or subtracts the aligned significands (24 bits in single precision plus extra rounding bits).

Best unmarked candidates:

- part3.md:984 (0.22, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:
- part3.md:1006 (0.21, Floating-Point Addition Hardware): l7-fp-add-hw Five-stage floating-point addition hardware datapath: exponent comparison, right shift for alignment,...

### L7-31: FP Addition Hardware

Preview: [../../web-content/slides/L7-31.webp](../../web-content/slides/L7-31.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:996: 4. Normalize ( Slide 31 ). A Shift left or right unit shifts the Big ALU output into 1.fraction form while an Increment or decrement unit updates the chosen exponent by the shift amount.

Best unmarked candidates:

- part3.md:984 (0.22, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:
- part3.md:1006 (0.21, Floating-Point Addition Hardware): l7-fp-add-hw Five-stage floating-point addition hardware datapath: exponent comparison, right shift for alignment,...

### L7-32: FP Addition Hardware

Preview: [../../web-content/slides/L7-32.webp](../../web-content/slides/L7-32.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
32
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1000: 5. Round and renormalize ( Slide 32 , Slide 33 ). Rounding hardware rounds the normalized significand. When rounding creates a carry out of all fraction ones, the feedback loop returns the sum to...

Best unmarked candidates:

- part3.md:984 (0.22, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:
- part3.md:986 (0.16, Floating-Point Addition Hardware): 1. Compare exponents ( Slide 28 ). A Small ALU subtracts the two 8-bit exponents to compute the Exponent difference...

### L7-33: FP Addition Hardware

Preview: [../../web-content/slides/L7-33.webp](../../web-content/slides/L7-33.webp). Content words: 11. Flags: check.

```text
FP Addition Hardware
33
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1000: 5. Round and renormalize ( Slide 32 , Slide 33 ). Rounding hardware rounds the normalized significand. When rounding creates a carry out of all fraction ones, the feedback loop returns the sum to...
- part3.md:1064: Binary floating-point addition and rounding-triggered renormalization - (a) Compute 1.5 + (-0.1875) in IEEE 754 single precision step by step, and give the final 8-digit hex word. - (b) Using...

Best unmarked candidates:

- part3.md:984 (0.24, Floating-Point Addition Hardware): Slides 28 to 33 build the floating-point addition hardware one stage at a time, matching every step of the algorithm:
- part3.md:986 (0.16, Floating-Point Addition Hardware): 1. Compare exponents ( Slide 28 ). A Small ALU subtracts the two 8-bit exponents to compute the Exponent difference...

### L7-34: FP Multiplication

Preview: [../../web-content/slides/L7-34.webp](../../web-content/slides/L7-34.webp). Content words: 43. Flags: check.

```text
FP Multiplication
Add the exponents and subtract the bias from the sum
Example: (5+127) + (2+127) - 127 = 7+127
Multiply the mantissas
Put the result in normalized form
- Shift mantissa left or right until in form 1.M
- Adjust exponent accordingly
Handle overflow or underflow if necessary
Round
Renormalize if necessary (if rounding produced an unnormalized
result)
Set S=0 if signs of both operands the same, S=1 otherwise
34
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1016: Floating-point multiplication is simpler than addition because exponents do not need alignment before multiplying! Instead, hardware processes the sign, exponent, and significands in parallel (...
- part3.md:1097: IEEE 754 floating-point multiplication (no-renorm case and overflow check) - (a) Multiply -2.75 ( 0xC030 0000 ) by +1.25 ( 0x3FA0 0000 ) in IEEE 754 single precision using the five multiplication...

Best unmarked candidates:

- part3.md:947 (0.13, Floating-Point Addition: Decimal and...): Floating-point addition algorithm 1. Align points. Shift the significand of the number with the smaller exponent...
- part3.md:1030 (0.13, Floating-Point Multiplication): Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide...

### L7-35: FP Multiply Example [.1]

Preview: [../../web-content/slides/L7-35.webp](../../web-content/slides/L7-35.webp). Content words: 13. Flags: check.

```text
FP Multiply Example [.1]
Initial values
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...
- part3.md:1097: IEEE 754 floating-point multiplication (no-renorm case and overflow check) - (a) Multiply -2.75 ( 0xC030 0000 ) by +1.25 ( 0x3FA0 0000 ) in IEEE 754 single precision using the five multiplication...

Best unmarked candidates:

- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...
- part3.md:249 (0.05, Binary Multiplication and MIPS Multiply): Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a...

### L7-36: FP Multiply Example [..2]

Preview: [../../web-content/slides/L7-36.webp](../../web-content/slides/L7-36.webp). Content words: 13. Flags: check.

```text
FP Multiply Example [..2]
Add exponents
36
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...

Best unmarked candidates:

- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...
- part3.md:249 (0.05, Binary Multiplication and MIPS Multiply): Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a...

### L7-37: FP Multiply Example […3]

Preview: [../../web-content/slides/L7-37.webp](../../web-content/slides/L7-37.webp). Content words: 13. Flags: check.

```text
FP Multiply Example […3]
Subtract Bias
37
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...

Best unmarked candidates:

- part3.md:1020 (0.06, Floating-Point Multiplication): Floating-point multiplication algorithm 1. Add exponents and subtract Bias. Because both stored exponents include...
- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...

### L7-38: FP Multiply Example [….4]

Preview: [../../web-content/slides/L7-38.webp](../../web-content/slides/L7-38.webp). Content words: 12. Flags: check.

```text
FP Multiply Example [….4]
Multiply the mantissas
38
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...

Best unmarked candidates:

- part3.md:1342 (0.06, Quick Revision: Arithmetic for Computers): IEEE 754 representation, FP arithmetic, MIPS FP, and rounding Topic Key rule or value Where :- :- :- Single / double...
- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...

### L7-39: FP Multiply Example […..5]

Preview: [../../web-content/slides/L7-39.webp](../../web-content/slides/L7-39.webp). Content words: 16. Flags: check.

```text
FP Multiply Example […..5]
Normalize by shifting 1.M right one position and adding one to E
39
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...

Best unmarked candidates:

- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...
- part3.md:249 (0.05, Binary Multiplication and MIPS Multiply): Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a...

### L7-40: FP Multiply Example [……6]

Preview: [../../web-content/slides/L7-40.webp](../../web-content/slides/L7-40.webp). Content words: 15. Flags: check.

```text
FP Multiply Example [……6]
Set S=1 since signs are different
40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1028: Tracing the six-step FP multiply example (Slides 35 to 40) Given. Two IEEE 754 single-precision operands from Slide 35 ( Bias = 127 ): - Operand 1 ( 0x83C0 0000 ): 1 0000 0111 1000...00 ( -1.5 2 7...
- part3.md:1097: IEEE 754 floating-point multiplication (no-renorm case and overflow check) - (a) Multiply -2.75 ( 0xC030 0000 ) by +1.25 ( 0x3FA0 0000 ) in IEEE 754 single precision using the five multiplication...

Best unmarked candidates:

- part3.md:253 (0.05, Binary Multiplication and MIPS Multiply): Take Slide 11's example 1000 x 1001 ( 8 9 = 72 ): - Bit 0 of 1001 is 1 : partial product 1000 . - Bits 1 and 2 are 0...
- part3.md:249 (0.05, Binary Multiplication and MIPS Multiply): Multiplying two n -bit integers produces a product up to 2n bits wide (for example, two 32-bit operands produce a...

### L7-41: MIPS Hardware

Preview: [../../web-content/slides/L7-41.webp](../../web-content/slides/L7-41.webp). Content words: 10. Flags: check.

```text
MIPS Hardware
41
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1134: MIPS separates floating-point hardware from integer hardware by placing floating-point execution inside Coprocessor 1 ( Slide 41 ). Both units share the same Instruction Memory and Data Memory,...

Best unmarked candidates:

- part3.md:1140 (0.05, MIPS Floating-Point Hardware and...): Slide 42 details the registers inside Coprocessor 1:
- part3.md:1147 (0.04, MIPS Floating-Point Hardware and...): maps both the integer datapath and Coprocessor 1 side by side.

### L7-42: MIPS Floating POINT Registers

Preview: [../../web-content/slides/L7-42.webp](../../web-content/slides/L7-42.webp). Content words: 37.

```text
MIPS Floating POINT Registers
32 32-bit FPRs
- 16 64-bit registers (32-bit register pairs)
for dp floating point
- Software conventions for their usage (as
with GPRs)
Control/status register
- Status of compare operations, sets
rounding mode, exceptions
Implementation/revision register
- Identifies type of CPU and its revision
number
42
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1138: Slide 42 details the registers inside Coprocessor 1:
- part3.md:1182: Writing a double-precision MIPS comparison and branch sequence Three IEEE 754 double-precision variables a , b , and c sit consecutively in memory starting at base address s0 ( a at offset 0 , b...

Best unmarked candidates:

- part3.md:1159 (0.20, MIPS Floating-Point Instructions): Slide 43 groups MIPS floating-point instructions into six categories: computation ( add , sub , mul , div , sqrt ,...
- part3.md:1163 (0.19, MIPS Floating-Point Instructions): Suffix .s denotes single precision and .d denotes double precision ( Slide 44 , Slide 45 ):

### L7-43: MIPS Floating Point Instruction Overview

Preview: [../../web-content/slides/L7-43.webp](../../web-content/slides/L7-43.webp). Content words: 46. Flags: check.

```text
MIPS Floating Point Instruction Overview
Operate on single and double precision operands
Computation
- Add, sub, multiply, divide, sqrt, absolute value, negate
Load and store
- Integer register read for EA calculation
- Data to be loaded or stored in fp register file
Move between registers
Convert between different formats
Comparison instructions
Branch instructions
43
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1157: Slide 43 groups MIPS floating-point instructions into six categories: computation ( add , sub , mul , div , sqrt , absolute value, negate), loads and stores, register moves, format conversions,...

Best unmarked candidates:

- part3.md:1174 (0.72, MIPS Floating-Point Instructions): Notice two important hardware rules on Slide 43 and Slide 45 : 1. Base registers are always integer registers. In...
- part3.md:1163 (0.23, MIPS Floating-Point Instructions): Suffix .s denotes single precision and .d denotes double precision ( Slide 44 , Slide 45 ):

### L7-44: FP Instructions in MIPS

Preview: [../../web-content/slides/L7-44.webp](../../web-content/slides/L7-44.webp). Content words: 46.

```text
FP Instructions in MIPS
Single-precision arithmetic
add.s, sub.s, mul.s, div.s A double precision register is an even-odd
e.g., add.s $f0, $f1, $f6 pair of single precision registers using the
even register number as its name
Double-precision arithmetic
add.d, sub.d, mul.d, div.d
e.g., mul.d $f4, $f4, $f6
Single- and double-precision comparison
c.xx.s, c.xx.d (xx is eq, lt, le, …)
Sets or clears FP condition-code bit
e.g. c.lt.s $f3, $f4
Branch on FP condition code true or false
bc1t, bc1f
e.g., bc1t TargetLabel
44
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1161: Suffix .s denotes single precision and .d denotes double precision ( Slide 44 , Slide 45 ):
- part3.md:1182: Writing a double-precision MIPS comparison and branch sequence Three IEEE 754 double-precision variables a , b , and c sit consecutively in memory starting at base address s0 ( a at offset 0 , b...

Best unmarked candidates:

- part3.md:1142 (0.63, MIPS Floating-Point Hardware and...): - 32 floating-point registers ( f0 to f31 ), each 32 bits wide. Single-precision instructions use any single...
- part3.md:1342 (0.09, Quick Revision: Arithmetic for Computers): IEEE 754 representation, FP arithmetic, MIPS FP, and rounding Topic Key rule or value Where :- :- :- Single / double...

### L7-45: FP Instructions in MIPS

Preview: [../../web-content/slides/L7-45.webp](../../web-content/slides/L7-45.webp). Content words: 21.

```text
FP Instructions in MIPS
lwc1 $f2, 100($s2)
swc1 $f2, 100($s2)
ldc1 $f2, 100($s2)
sdc1 $f2, 100($s2)
Base registers are the integer registers
45
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1161: Suffix .s denotes single precision and .d denotes double precision ( Slide 44 , Slide 45 ):
- part3.md:1182: Writing a double-precision MIPS comparison and branch sequence Three IEEE 754 double-precision variables a , b , and c sit consecutively in memory starting at base address s0 ( a at offset 0 , b...

Best unmarked candidates:

- part3.md:1149 (0.06, MIPS Floating-Point Hardware and...): l7-mips-fp-hw MIPS integer datapath (blue) and floating-point coprocessor 1 datapath (red) sharing instruction...
- part3.md:1159 (0.06, MIPS Floating-Point Instructions): Slide 43 groups MIPS floating-point instructions into six categories: computation ( add , sub , mul , div , sqrt ,...

### L7-46: FP Accurate Arithmetic

Preview: [../../web-content/slides/L7-46.webp](../../web-content/slides/L7-46.webp). Content words: 44. Flags: check.

```text
FP Accurate Arithmetic
Integers represent exactly every number between the
smallest and the largest
- But floating point numbers can't !!!
- We use approximations for non-representable numbers in FP
IEEE 754 offers two methods
- Guard - an extra bit is used during intermediate calculations
to improve rounding accuracy
- Round - an extra bit to find the nearest number that can be
represented in the format
46
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1223: Integers represent every whole number between their minimum and maximum with zero gaps ( Slide 46 ). Floating-point numbers cannot represent every real number, so hardware must approximate and...

Best unmarked candidates:

- part3.md:1233 (0.12, Accurate Arithmetic,...): Watch Slide 47's 3-digit decimal example: add 2.56 10 0 to 2.34 10 2 ( Slide 47 ). - With guard and round digits:...
- part3.md:1288 (0.11, IEEE 754 Rounding Modes): Binary guard/round/sticky addition and rounding a negative tie - (a) Using 4-bit binary significands with 3 fraction...

### L7-47: Rounding With Guard Digits

Preview: [../../web-content/slides/L7-47.webp](../../web-content/slides/L7-47.webp). Content words: 37.

```text
Rounding With Guard Digits
Add two numbers 2.56 x 100 to 2.34 x 102
We have three significant decimal digits
With guard and round digits, the sum is:
2.3400 + 0.0256 = 2.3656 x 102
We have two digits to round (i.e., 56)
- 0 to 49 (round down)
- 51 to 99 (round up)
- 50 (tie break)
Thus rounding the sum up with three digits
2.37 x 102
Without round and guard digits sum would be!
47
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1231: Watch Slide 47's 3-digit decimal example: add 2.56 10 0 to 2.34 10 2 ( Slide 47 ). - With guard and round digits: Aligning 2.56 10 0 right by 2 places gives 0.02 56 10 2 . Adding gives 2.3400 +...
- part3.md:1286: Binary guard/round/sticky addition and rounding a negative tie - (a) Using 4-bit binary significands with 3 fraction bits after 1. and round-to-nearest-even, compute 1.000 2 2 0 + 1.001 2 2 -4...

Best unmarked candidates:

- part3.md:1241 (0.12, Better Precision with the Sticky Bit): Slide 48 illustrates this with 2.34 10 2 + 2.5004 10 0 keeping 3 decimal digits: - With guard and round only:...
- part3.md:1274 (0.11, IEEE 754 Rounding Modes): Because half of all ties round up and half round down, round-to-nearest-even produces zero average bias over long...

### L7-48: Better Precision with Sticky Bits

Preview: [../../web-content/slides/L7-48.webp](../../web-content/slides/L7-48.webp). Content words: 41.

```text
Better Precision with Sticky Bits
Add two numbers 2.5004 x 100 to 2.34 x 102
We have three significant decimal digits
With guard and round digits, the sum is:
2.340000 + 0.025004 = 2.3650 x 102
We loose the 04 in the shifting process
- Rounding result to 2.36 x 102
We set the sticky digit/bit when non-zero bits to the right of
the round bits are there
With sticky bit result would be 2.37 x 102
48
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1237: Guard and round bits alone still fail on one subtle case: separating an exact tie from a value just above halfway. In decimal that is 50 versus 5004 , and in binary it is 10 versus 10001 .
- part3.md:1286: Binary guard/round/sticky addition and rounding a negative tie - (a) Using 4-bit binary significands with 3 fraction bits after 1. and round-to-nearest-even, compute 1.000 2 2 0 + 1.001 2 2 -4...

Best unmarked candidates:

- part3.md:1233 (0.16, Accurate Arithmetic,...): Watch Slide 47's 3-digit decimal example: add 2.56 10 0 to 2.34 10 2 ( Slide 47 ). - With guard and round digits:...
- part3.md:1225 (0.13, Accurate Arithmetic,...): Integers represent every whole number between their minimum and maximum with zero gaps ( Slide 46 ). Floating-point...

### L7-49: IEEE Rounding Methods

Preview: [../../web-content/slides/L7-49.webp](../../web-content/slides/L7-49.webp). Content words: 30.

```text
IEEE Rounding Methods
Truncate
- 1.00100 -> 1.00
Round up to the next value
- 1.00100 -> 1.01
Round down to the previous value
- 1.00100 -> 1.00
Round-to-nearest-even
- Rounds to the even value (the one with an LSB of 0)
- 1.00100 -> 1.00
- 1.01100 -> 1.10
- Produces zero average bias 49
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1259: IEEE 754 defines four rounding modes ( Slide 49 ), selectable in FCR31 :
- part3.md:1286: Binary guard/round/sticky addition and rounding a negative tie - (a) Using 4-bit binary significands with 3 fraction bits after 1. and round-to-nearest-even, compute 1.000 2 2 0 + 1.001 2 2 -4...

Best unmarked candidates:

- part3.md:1233 (0.07, Accurate Arithmetic,...): Watch Slide 47's 3-digit decimal example: add 2.56 10 0 to 2.34 10 2 ( Slide 47 ). - With guard and round digits:...
- part3.md:822 (0.07, The Complete IEEE 754 Encoding Table): Encoding +0.7 (round-down case) and -13.625 into IEEE 754 Encode each decimal value into IEEE 754 representation: -...

### L7-50: Next Class

Preview: [../../web-content/slides/L7-50.webp](../../web-content/slides/L7-50.webp). Content words: 12. Flags: check.

```text
Next Class
ALU Design
50
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part3.md:1323: Slide 50 points directly to the next lecture: ALU Design . That lecture builds the 1-bit and 32-bit adder, logic gates, overflow detector, and slt circuit that implement the integer operations...

Best unmarked candidates:

- part3.md:1293 (0.01, IEEE 754 Rounding Modes): Given. (a) Binary addition 1.000 2 2 0 + 1.001 2 2 -4 keeping 3 fraction bits. (b) Negative binary number -1.01100 2...
- part3.md:592 (0.01, Encoding a Decimal Number into IEEE 754): Reading the integer digits top to bottom gives 0.3125 10 = 0.0101 2 (check: 2 -2 + 2 -4 = 0.25 + 0.0625 = 0.3125 )....

### L7-51: Thank You!

Preview: [../../web-content/slides/L7-51.webp](../../web-content/slides/L7-51.webp). Content words: 9. Flags: skipped.

```text
Thank You!
51
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part3.md:1233 (0.01, Accurate Arithmetic,...): Watch Slide 47's 3-digit decimal example: add 2.56 10 0 to 2.34 10 2 ( Slide 47 ). - With guard and round digits:...
- part3.md:505 (0.01, IEEE 754 Floating-Point Representation): - Sign bit ( S , blue). Bit 31 in single precision, or bit 63 in double precision. Here S = 0 means non-negative...

### L10-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L10-1.webp](../../web-content/slides/L10-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part4.md:1: Every arithmetic, logical and comparison instruction in a processor flows through its arithmetic logic unit (ALU). Building a 32-bit ALU becomes straightforward when you design one 1-bit slice and...

Best unmarked candidates:

- part4.md:33 (0.02, The One-Bit Full Adder): Bitwise and and or never pass information from one bit column to the next, whereas binary addition does: adding two...
- part4.md:37 (0.01, The One-Bit Full Adder): a b c in Count of 1 s Sum c out :-: :-: :-: :-: :-: :-: 0 0 0 0 0 0 0 0 1 1 1 0 0 1 0 1 1 0 0 1 1 2 0 1 1 0 0 1 1 0...

### L10-2: BITS Pilani

Preview: [../../web-content/slides/L10-2.webp](../../web-content/slides/L10-2.webp). Content words: 12. Flags: skipped.

```text
BITS Pilani
Pilani Campus
First Semester 2025-2026
Lecture 9-10 [MIPS ALU Design]
```

Skipped: semester and lecture title slide; no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part4.md:304 (0.04, Overflow Detection and the Equality...): assembles the complete 32-bit MIPS ALU from Slide 12 .
- part4.md:295 (0.04, Overflow Detection and the Equality...): Slide 12 adds two final refinements to complete the 32-bit MIPS ALU:

### L10-3: Today's Agenda

Preview: [../../web-content/slides/L10-3.webp](../../web-content/slides/L10-3.webp). Content words: 17. Flags: check.

```text
Today's Agenda
ALU Design for MIPS instructions
- add, and, sub, or, slt, beq,
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:5: Slide 3 sets the target for this chapter: designing a 32-bit ALU for six core instructions of the MIPS instruction set , namely add , and , sub , or , slt and beq . Rather than designing one huge...

Best unmarked candidates:

- part4.md:201 (0.55, Tailoring the ALU for slt, Overflow...): A general arithmetic unit can already run and , or , add and sub . To complete the six MIPS instructions on Slide 3...
- part4.md:340 (0.05, Hardware Realities: Parallel Gates,...): Setting ALU control lines and explaining Bnegate Using the 3-bit ALU control interface ( Bnegate and 2-bit Operation...

### L10-4: A Simple Multi-Function Logic Unit

Preview: [../../web-content/slides/L10-4.webp](../../web-content/slides/L10-4.webp). Content words: 31. Flags: check.

```text
A Simple Multi-Function Logic Unit
To warm up let's build a logic unit to support the and and or
instructions for MIPS (32-bit registers)
- We'll just build a 1-bit unit and use 32 of them.
operation
selector
a
output
b
Possible implementation using a multiplexor.
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:9: Slide 4 starts with the simplest pair of operations: bitwise and and bitwise or on 32-bit registers. Each output bit depends only on the matching input bits a i and b i . We can therefore design...

Best unmarked candidates:

- part4.md:19 (0.66, Building a One-Bit Logic Unit with a...): l10-logic-unit-mux One-bit logic unit for AND and OR using a 2-to-1 multiplexor (left) and 32 parallel units for...
- part4.md:27 (0.15, Building a One-Bit Logic Unit with a...): Compute in parallel, then select with a multiplexor A multi-function ALU does not switch gates off. Every operation...

### L10-5: Implementation with a Multiplexor

Preview: [../../web-content/slides/L10-5.webp](../../web-content/slides/L10-5.webp). Content words: 20. Flags: check.

```text
Implementation with a Multiplexor
Selects one of the inputs to be the output based on a
control input
Operation
a .
0
.
Result .
1
b
The next function to include is addition!
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:15: Slide 5 wires the 1-bit logic unit with a 2-to-1 multiplexor. Input a and input b feed both an AND gate for a b and an OR gate for a + b . The AND output enters multiplexor input 0 , the OR output...

Best unmarked candidates:

- part4.md:13 (0.07, Building a One-Bit Logic Unit with a...): How does one circuit choose between two computed outputs? It computes both results in parallel and picks the wanted...
- part4.md:252 (0.07, Supporting Set-on-Less-Than (slt)): Slide 10 uses the free input 3 ( Operation = 11 ) of every 1-bit slice's 4-to-1 multiplexor and labels it Less :

### L10-6: Adder Implementation

Preview: [../../web-content/slides/L10-6.webp](../../web-content/slides/L10-6.webp). Content words: 44. Flags: check.

```text
Adder Implementation
Not easy to decide the best way to implement something
- Do not want too many inputs to a single gate
- Do not want to have to go through too many gates (= levels)
- For our purposes, ease of comprehension is important
Let's look at a 1-bit ALU for addition:
CarryIn
cout = a.b + a.cin + b.cin
a
Sum
sum = a.b.cin + a.b.cin +
a.b.cin + a.b.cin
b = a ⊕ b ⊕ cin
exclusive or (xor)
CarryOut
How could we build a 1-bit ALU for add, and, or?
How could we build a 32-bit ALU?
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:31: Bitwise and and or never pass information from one bit column to the next, whereas binary addition does: adding two bits at column i can produce a carry into column i + 1 . Slide 6 notes three...
- part4.md:70: Verifying full adder equations and carry independence Consider the 1-bit full adder equations from Slide 6 . - (a) Evaluate both the four-term sum-of-products equation for Sum and the compact XOR...

Best unmarked candidates:

- part4.md:7 (0.04, One-Bit Logic Unit and the Full Adder): Slide 3 sets the target for this chapter: designing a 32-bit ALU for six core instructions of the MIPS instruction...
- part4.md:531 (0.04, Quick Revision: ALU Design): Term Also written as Defined at Card text :- :- :- :- multiplexor mux l10-logic-unit Combinational selector switch...

### L10-7: Building a 32-bit ALU

Preview: [../../web-content/slides/L10-7.webp](../../web-content/slides/L10-7.webp). Content words: 38. Flags: check.

```text
Building a 32-bit ALU
CarryIn Operation
Multiplexor control line
a0
Ripple-Carry Logic for 32-bit ALU
CarryIn
Result0
Operation ALU0
b0
CarryIn CarryOut
a
0 a1 CarryIn
Result1
ALU1
b1
1 CarryOut
Result
2 a2 CarryIn
b Result2
ALU2
b2
CarryOut
CarryOut
1-bit ALU for AND, OR and ADD
a31 CarryIn
Result31
ALU31
b31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:107: With both the logic gates and the full adder in hand, Slide 7 combines them inside one 1-bit ALU slice and links 32 slices into a 32-bit ALU. Slide 8 then adds subtraction without building a...
- part4.md:111: Adding the full adder to our 1-bit logic unit gives three candidate outputs: AND on input 0 , OR on input 1 , and the full adder's Sum on input 2 . Selecting among three inputs requires a 2-bit...

Best unmarked candidates:

- part4.md:154 (0.15, Adding Subtraction with Binvert): Tracing a 4-bit ripple-carry subtraction slice by slice A 4-bit ripple-carry ALU computes 6 - 3 in two's complement...
- part4.md:161 (0.13, Adding Subtraction with Binvert): Given. 4-bit signed inputs a = +6 = 0110 2 and b = +3 = 0011 2 ; subtraction control settings Binvert = 1 , c 0 = 1...

### L10-8: What about Subtraction (a - b) ?

Preview: [../../web-content/slides/L10-8.webp](../../web-content/slides/L10-8.webp). Content words: 44. Flags: check.

```text
What about Subtraction (a - b) ?
CarryIn Operation
Two's complement approach: just negate b and add.
How do we negate? a0 CarryIn
ALU0
Result0
b0
- Recall negation shortcut : invert each bit of b and set CarryOut
CarryIn to least significant bit (ALU0) to 1
Binvert Operation a1 CarryIn
Result1
CarryIn ALU1
b1
CarryOut
a
0
a2 CarryIn
Result2
ALU2
1 b2
Result CarryOut
b 0 2
1
a31 CarryIn
Result31
ALU31
b31
CarryOut
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:133: How should the ALU compute a - b ? From Arithmetic for Computers , negating a two's complement integer takes one shortcut: invert every bit of b and add 1 , so a - b = a + (-b) = a + b + 1 .
- part4.md:152: Tracing a 4-bit ripple-carry subtraction slice by slice A 4-bit ripple-carry ALU computes 6 - 3 in two's complement ( a = 0110 , b = 0011 ) with Binvert = 1 , CarryIn ( c 0 ) = 1 , and Operation =...

Best unmarked candidates:

- part4.md:109 (0.54, Building the 32-Bit Ripple-Carry ALU...): With both the logic gates and the full adder in hand, Slide 7 combines them inside one 1-bit ALU slice and links 32...
- part4.md:123 (0.09, One-Bit ALU for AND, OR, ADD and the...): To build a 32-bit ALU, we stack 32 copies of this 1-bit slice, from ALU0 at the least significant bit (LSB) to ALU31...

### L10-9: Tailoring the ALU to MIPS:

Preview: [../../web-content/slides/L10-9.webp](../../web-content/slides/L10-9.webp). Content words: 53.

```text
Tailoring the ALU to MIPS:
Test for Less-than and Equality
Need to support the set-on-less-than instruction
- e.g., slt $t0, $t3, $t4
- Idea is to use subtraction: rs < rt ⇔ rs - rt < 0. Recall msb of negative number is 1
- Two cases after subtraction rs - rt:
if no overflow then rs < rt ⇔ most significant bit of rs - rt = 1
if overflow then rs < rt ⇔ most significant bit of rs - rt = 0
- Why?
- e.g., 5ten - 6ten = 0101 - 0110 = 0101 + 1010 = 1111 (ok!)
-7ten - 6ten = 1001 - 0110 = 1001 + 1010 = 0011 (overflow!)
- Therefore
set bit = msb of (rs - rt) ⊕ overflow bit
Where set bit, which is output from ALU31, gives the result of slt
- Set bit is sent from ALU31 to ALU0 as the Less bit at ALU0; all other Less bits are hardwired 0;
so Less is the 32-bit result of slt
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:199: A general arithmetic unit can already run and , or , add and sub . To complete the six MIPS instructions on Slide 3 , we still need two MIPS-specific comparisons: set-on-less-than ( slt ) and test...
- part4.md:203: Consider slt t0, t3, t4 ( Slide 9 ), which sets t0 to 1 when t3 is less than t4 as signed two's complement integers, and to 0 otherwise. The algebraic idea is simple: rs < rt rs - rt < 0 . Because...
- part4.md:378: Tracing 4-bit slt with positive-minus-negative overflow A 4-bit MIPS ALU executes slt with inputs a = +6 ( 0110 ) and b = -5 ( 1011 ). - (a) Trace the internal subtraction a - b ( Bnegate = 1 ,...

Best unmarked candidates:

- part4.md:439 (0.17, Hardware Realities: Parallel Gates,...): Given. The 32-bit MIPS ALU slt loop from Slide 10 and . Find. (a) Why Set originates at ALU31 and lands at ALU0 ....
- part4.md:324 (0.16, Overflow Detection and the Equality...): Common mistakes with ALU control and flags - Using Operation = 11 with Bnegate = 0 for slt . Because slt tests rs -...

### L10-10: Supporting slt

Preview: [../../web-content/slides/L10-10.webp](../../web-content/slides/L10-10.webp). Content words: 58. Flags: check.

```text
Supporting slt
1- bit ALU for the 31 least significant bits
Binvert CarryIn Operation
Less input of the 31 most
a0 CarryIn
significant ALUs is always 0 b0 ALU0 Result0
Less
CarryOut
a1 CarryIn
b1 ALU1 Result1
0 Less
CarryOut
Extra set bit, to be routed to the Less input of the least
significant 1-bit ALU, is computed from the most a2 CarryIn
b2 ALU2 Result2
significant Result bit and the Overflow bit (it is not 0 Less
the output of the adder as the figure seems to indicate) CarryOut
CarryIn
set bit = msb of (rs - rt) ⊕ overflow bit
a31 CarryIn Result31
b31 ALU31 Set
0 Less Overflow
32-bit ALU from 31 copies of ALU at top left and 1 copy
1-bit ALU for the most significant bit of ALU at bottom left in the most significant position
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:250: Slide 10 uses the free input 3 ( Operation = 11 ) of every 1-bit slice's 4-to-1 multiplexor and labels it Less :
- part4.md:428: Why slt routes Set from ALU31 to ALU0 and why Sum31 matters Examine the slt wiring in and . - (a) Why must Set be generated in ALU31 and sent back to ALU0 's Less input while ALU1 through ALU31...

Best unmarked candidates:

- part4.md:214 (0.18, Supporting Set-on-Less-Than (slt)): Set bit for slt Set = MSB (rs - rt) Overflow When Overflow = 0 , Set = MSB (rs - rt) ; when Overflow = 1 , Set = MSB...
- part4.md:209 (0.16, Supporting Set-on-Less-Than (slt)): - If no overflow: rs < rt MSB (rs - rt) = 1 . - If overflow: rs < rt MSB (rs - rt) = 0 .

### L10-11: Tailoring the ALU to MIPS:

Preview: [../../web-content/slides/L10-11.webp](../../web-content/slides/L10-11.webp). Content words: 33. Flags: check.

```text
Tailoring the ALU to MIPS:
Test for Less-than and Equality
What about logic for the overflow bit ?
- Overflow bit = carry in to msb ⊕ carry out of msb
- Verify!
- Logic for overflow detection therefore can be put in to ALU31
Need to support test for equality
- e.g., beq $t5, $t6, Label
- Use subtraction: rs - rt = 0 ⇔ rs = rt
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:267: Slide 11 asks how ALU31 builds its overflow detection block and invites you to verify the formula:

Best unmarked candidates:

- part4.md:201 (0.26, Tailoring the ALU for slt, Overflow...): A general arithmetic unit can already run and , or , add and sub . To complete the six MIPS instructions on Slide 3...
- part4.md:209 (0.18, Supporting Set-on-Less-Than (slt)): - If no overflow: rs < rt MSB (rs - rt) = 1 . - If overflow: rs < rt MSB (rs - rt) = 0 .

### L10-12: Supporting Test for Equality

Preview: [../../web-content/slides/L10-12.webp](../../web-content/slides/L10-12.webp). Content words: 62. Flags: check.

```text
Supporting Test for Equality
Bnegate Operation
ALU control
lines
a0 CarryIn Result0
b0 ALU0
Less
Bneg- Oper- Function
CarryOut ate ation
Combine CarryIn 0 00 and
to least significant
ALU and Binvert to a1 CarryIn
0 01 or
Result1
a single control line b1 ALU1 0 10 add
as both are always 0 Less
either 1 or 0 CarryOut Zero 1 10 sub
1 11 slt
a2 CarryIn Result2
b2 ALU2
0 Less ALU operation
CarryOut
Output is 1 only if all Result bits are 0
a
Zero
ALU Result
Overflow
Result31 b
a31 CarryIn
b31 ALU31 Set
0 Less Overflow
CarryOut
32-bit MIPS ALU Symbol representing ALU
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:293: Slide 12 adds two final refinements to complete the 32-bit MIPS ALU:
- part4.md:338: Setting ALU control lines and explaining Bnegate Using the 3-bit ALU control interface ( Bnegate and 2-bit Operation ) from Slide 12 : - (a) Complete the control settings, active output-mux input...

Best unmarked candidates:

- part4.md:518 (0.10, Quick Revision: ALU Design): Building blocks, ripple carry and MIPS ALU control Concept Key formula or rule Where :- :- :- 1-bit logic unit...
- part4.md:240 (0.10, Supporting Set-on-Less-Than (slt)): twos-adder preset=l10-9a Inspect 5 minus 6 bit by bit and check that CarryIn to the MSB and CarryOut of the MSB are...

### L10-13: Conclusion

Preview: [../../web-content/slides/L10-13.webp](../../web-content/slides/L10-13.webp). Content words: 59. Flags: check.

```text
Conclusion
We can build an ALU to support the MIPS instruction set
- Key idea: use multiplexor to select the output we want
- We can efficiently perform subtraction using two's complement
- We can replicate a 1-bit ALU to produce a 32-bit ALU
Important points about hardware
- All gates are always working
- Speed of a gate depends number of inputs (fan-in) to the gate
- Speed of a circuit depends on number of gates in series
(particularly, on the critical path to the deepest level of logic)
Speed of MIPS operations
- Clever changes to organization can improve performance
(similar to using better algorithms in software)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part4.md:329: Slide 13 closes by stepping back from logic equations to physical hardware performance:
- part4.md:463: Comparing critical-path delays across ALU operations Suppose a 32-bit ripple-carry MIPS ALU has these gate delays along its paths: - Binvert multiplexor stage (including NOT gate): 2 gate delays....

Best unmarked candidates:

- part4.md:531 (0.05, Quick Revision: ALU Design): Term Also written as Defined at Card text :- :- :- :- multiplexor mux l10-logic-unit Combinational selector switch...
- part4.md:144 (0.05, Adding Subtraction with Binvert): l10-alu-1bit-binvert One-bit ALU extended with Binvert and a 2-to-1 multiplexor on input b to support two's...

### L10-14: Thank You!

Preview: [../../web-content/slides/L10-14.webp](../../web-content/slides/L10-14.webp). Content words: 9. Flags: skipped.

```text
Thank You!
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part4.md:135 (0.00, Adding Subtraction with Binvert): How should the ALU compute a - b ? From Arithmetic for Computers , negating a two's complement integer takes one...
- part4.md:207 (0.00, Supporting Set-on-Less-Than (slt)): That simple sign check works ONLY when subtraction does not overflow! When signed subtraction overflows, the result...

### L12-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L12-1.webp](../../web-content/slides/L12-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part5.md:1: In MIPS Instruction Set , we saw how assembly instructions encode into 32-bit binary words. Now we build the hardware circuits that fetch those bits and carry out each instruction. This chapter...

Best unmarked candidates:

- part5.md:233 (0.01, Branch Datapath): Note a tiny notation slip on Slide 19 . Its equation prints s extend(offset<<2) , whereas its own circuit (and Slide...
- part5.md:94 (0.00, The Register File and Its Read and...): Answer. During the clock cycle, the combinational read multiplexors output the old values s0 = 10 and s1 = 4 . The...

### L12-2: Today's Agenda

Preview: [../../web-content/slides/L12-2.webp](../../web-content/slides/L12-2.webp). Content words: 20. Flags: check.

```text
Today's Agenda
Single Cycle Data-path Implementation
- add, and, sub, or, lw, sw, beq, bne
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:5: Before wiring memories, registers, and adders together, we need three foundations. First, we choose the core MIPS subset and compare processor implementation styles. Second, we separate logic that...

Best unmarked candidates:

- part5.md:11 (0.63, Target MIPS Subset and Processor...): Slide 2 introduces our agenda: implementing the single-cycle datapath for core arithmetic, memory, and branch...
- part5.md:17 (0.56, Target MIPS Subset and Processor...): Notice that Slide 2 lists bne in the agenda while Slide 3 focuses on slt , beq , and j . Once the datapath supports...

### L12-3: Implementing MIPS

Preview: [../../web-content/slides/L12-3.webp](../../web-content/slides/L12-3.webp). Content words: 39. Flags: check.

```text
Implementing MIPS
We're ready to look at an implementation of the MIPS instruction set
Simplified to contain only
- Arithmetic-logic instructions: add, sub, and, or, slt
- Memory-reference instructions: lw, sw
- Control-flow instructions: beq, j
6 bits 5 bits 5 bits 5 bits 5 bits 6 bits
op rs rt rd shamt funct R-Format
6 bits 5 bits 5 bits 16 bits
op rs rt offset I-Format
6 bits 26 bits
op address J-Format
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:9: Slide 2 introduces our agenda: implementing the single-cycle datapath for core arithmetic, memory, and branch instructions ( add , and , sub , or , lw , sw , beq , bne ). Slide 3 frames the...

Best unmarked candidates:

- part5.md:137 (0.06, R-Type Datapath): Next, consider R-type arithmetic and logic instructions ( add , sub , and , or , slt ). Slide 11 shows the two...
- part5.md:383 (0.04, 4. Execution of `beq rs, rt, offset`): highlights the active paths of a taken beq .

### L12-4: Processor Implementation Styles

Preview: [../../web-content/slides/L12-4.webp](../../web-content/slides/L12-4.webp). Content words: 36. Flags: check.

```text
Processor Implementation Styles
Single Cycle
- Perform each instruction in 1 clock cycle
- Clock cycle must be long enough for slowest instruction
- Disadvantage: only as fast as slowest instruction
Multi-Cycle
- Break fetch/execute cycle into multiple steps
- Perform 1 step in each clock cycle
- Advantage: each instruction uses only as many cycles as it needs
Pipelined
- Execute each instruction in multiple steps
- Perform 1 step per instruction in each clock cycle
- Process multiple instructions in parallel - assembly line
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:19: Slide 4 compares the three processor implementation styles studied across this course ( Processor styles comparison table ):

Best unmarked candidates:

- part5.md:13 (0.21, Target MIPS Subset and Processor...): - Arithmetic-logic instructions (R-format): add , sub , and , or , and slt . - Memory-reference instructions...
- part5.md:31 (0.20, Target MIPS Subset and Processor...): Slide 8 explains why we study the single-cycle processor first even though it is impractical in real chips. Every...

### L12-5: Combinational Elements

Preview: [../../web-content/slides/L12-5.webp](../../web-content/slides/L12-5.webp). Content words: 31.

```text
Combinational Elements
Works as an input ⇒ output function, e.g., ALU
Combinational logic reads input data from one register and writes
output data to another, or same, register
- Read/Write happens in a single cycle - combinational element cannot store
data from one cycle to a future one.
Combinational logic hardware units
State State State
Combinational logic
element Combinational logic element element
1 2
Clock cycle
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:33: Every hardware block inside a datapath (the units and wires that hold and process data) falls into one of two categories:

Best unmarked candidates:

- part5.md:478 (0.10, Quick Revision: Single Cycle Datapath): Styles, logic elements, and the register file Concept Key fact to recall Where :- :- :- Three processor styles...
- part5.md:7 (0.09, Processor Styles, Logic Elements,...): Before wiring memories, registers, and adders together, we need three foundations. First, we choose the core MIPS...

### L12-6: State Elements on the Datapath: Register File

Preview: [../../web-content/slides/L12-6.webp](../../web-content/slides/L12-6.webp). Content words: 32. Flags: check.

```text
State Elements on the Datapath: Register File
Registers are implemented with arrays of D flip-flops
State elements contain data in internal storage, e.g., registers and memory
All state elements together define the state of the machine
Clock
5 bits Read register
number 1 Read 32 bits
data 1
5 bits Read register
number 2
5 bits Register file
Write
register
Read 32 bits
32 bits Write data 2
data Write
Control signal
Register file with two read ports
and one write port
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:52: MIPS arithmetic reads two source registers and writes one destination register inside the same clock cycle. Slide 6 defines the register file as a state element holding 32 registers built from...

Best unmarked candidates:

- part5.md:37 (0.20, Combinational Versus State Elements...): - Combinational elements: behave as pure input-to-output functions with no internal memory. Examples include logic...
- part5.md:44 (0.15, Combinational Versus State Elements...): l12-comb-state-clock Combinational logic between state elements, same-element read and write in one cycle, and the...

### L12-7: State Elements on the Datapath: Register File

Preview: [../../web-content/slides/L12-7.webp](../../web-content/slides/L12-7.webp). Content words: 27.

```text
State Elements on the Datapath: Register File
Port implementation:
Write port is implemented using a 5-to-32
Read ports are implemented
decoder for 32 registers.
with a pair of multiplexors:
Clock is relevant to write as register state
5 bit multiplexors for 32 registers
may change only at clock edge
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:71: How do circuits inside the register file connect 32 registers to two simultaneous reads and one clocked write? Slide 7 opens both halves:

Best unmarked candidates:

- part5.md:54 (0.18, The Register File and Its Read and...): MIPS arithmetic reads two source registers and writes one destination register inside the same clock cycle. Slide 6...
- part5.md:40 (0.15, Combinational Versus State Elements...): Slide 5 shows edge-triggered clocking . Combinational logic safely reads a state element and writes back to another,...

### L12-8: Single-cycle Implementation of MIPS

Preview: [../../web-content/slides/L12-8.webp](../../web-content/slides/L12-8.webp). Content words: 42. Flags: check.

```text
Single-cycle Implementation of MIPS
Our first implementation of MIPS will use a single long clock cycle for
every instruction
Every instruction begins on one up (or, down) clock edge and ends on the
next up (or, down) clock edge
This approach is not practical as it is much slower than a multicycle
implementation where different instruction classes can take different
numbers of cycles
- In a single-cycle implementation every instruction must take the same amount of
time as the slowest instruction
- In a multicycle implementation this problem is avoided by allowing quicker
instructions to use fewer cycles
Even though the single-cycle approach is not practical it is simple and
useful to understand first
BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:29: Slide 8 explains why we study the single-cycle processor first even though it is impractical in real chips. Every instruction begins on one rising (or falling) clock edge and finishes before the...

Best unmarked candidates:

- part5.md:23 (0.08, Target MIPS Subset and Processor...): Style How each instruction runs Key advantage or disadvantage :- :- :- Single-cycle Completes one instruction in 1...
- part5.md:498 (0.07, Quick Revision: Single Cycle Datapath): Term Also written as Defined at Card text :- :- :- :- single-cycle datapath single-cycle...

### L12-9: Datapath: Instruction Fetch & PC Increment

Preview: [../../web-content/slides/L12-9.webp](../../web-content/slides/L12-9.webp). Content words: 17. Flags: check.

```text
Datapath: Instruction Fetch & PC Increment
Instruction
address
PC
Instruction Add Sum
Instruction
memory
a. Instruction memory b. Programcounter c. Adder
Three elements used to store and fetch
instructions and increment the PC
Datapath
BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:107: Designing the full single-cycle datapath at once would look overwhelming. Instead, we build one small datapath slice for each instruction class. We then merge those slices using multiplexors...
- part5.md:111: Every MIPS instruction starts with two fixed actions. First, it reads the 32-bit instruction from memory at PC . Second, it computes PC + 4 for the next word-aligned instruction. Slide 9...

Best unmarked candidates:

- part5.md:127 (0.43, Instruction Fetch and PC Increment): l12-fetch-datapath Instruction fetch and PC increment datapath: PC feeds both Instruction Memory and a dedicated +4...
- part5.md:123 (0.36, Instruction Fetch and PC Increment): Instruction MEM PC , PC PC + 4.

### L12-10: Instruction Fetch and PC Increment

Preview: [../../web-content/slides/L12-10.webp](../../web-content/slides/L12-10.webp). Content words: 17. Flags: check.

```text
Instruction Fetch and PC Increment
Instruction <- MEM[PC]
PC <- PC + 4
ADD
4
PC
ADDR
Memory
RD Instruction
10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:119: Slide 10 summarizes the fetch stage in two register transfers executed in parallel during the cycle:

Best unmarked candidates:

- part5.md:113 (0.26, Instruction Fetch and PC Increment): Every MIPS instruction starts with two fixed actions. First, it reads the 32-bit instruction from memory at PC ....
- part5.md:115 (0.24, Instruction Fetch and PC Increment): 1. Program counter ( PC ): a 32-bit register holding the byte address of the current instruction. 2. Instruction...

### L12-11: Datapath: R-Type Instruction

Preview: [../../web-content/slides/L12-11.webp](../../web-content/slides/L12-11.webp). Content words: 23. Flags: check.

```text
Datapath: R-Type Instruction
ALU control ALU operation
5 Read 3 Read 3
register 1 Read register 1 Read
Register 5 Read data 1 data 1
Zero Read
numbers register 2
register 2 Zero
Registers Data ALU ALU Instruction
5 Write result Registers ALU ALU
register Write result
Read register
Write data 2 Read
Data data data 2
Write
RegWrite data
RegWrite
a. Registers b. ALU
Two elements used to implement Datapath
R-type instructions
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:135: Next, consider R-type arithmetic and logic instructions ( add , sub , and , or , slt ). Slide 11 shows the two hardware units they need: the Register File and the ALU. The ALU takes two 32-bit...

Best unmarked candidates:

- part5.md:197 (0.56, Merging Fetch, R-Type, and...): Two subtle details on Slide 16 deserve a quick note. First, Slides 16, 18, and 20 label ALU operation as 4 bits....
- part5.md:149 (0.15, R-Type Datapath): l12-rtype-datapath R-type datapath for add rd, rs, rt: rs and rt select two source registers for the ALU, and the...

### L12-12: Datapath: R-type Instruction

Preview: [../../web-content/slides/L12-12.webp](../../web-content/slides/L12-12.webp). Content words: 29.

```text
Datapath: R-type Instruction
add rd, rs, rt
Instruction
op rs rt rd shamt funct R[rd] <- R[rs] + R[rt];
5 5 5 Operation
3
RN1 RN2 WN
RD1
Register File ALU Zero
WD
RD2
RegWrite
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:139: Slide 12 wires the R-type instruction fields straight into those two units for add rd, rs, rt ( R rd R rs + R rt ):

Best unmarked candidates:

- part5.md:192 (0.56, Merging Fetch, R-Type, and...): Look at what collides when we combine the R-type datapath ( Slide 12 ) with the load/store datapath ( Slide 13 )....
- part5.md:231 (0.14, Branch Datapath): if ( R rs = R rt ) then PC ( PC + 4) + ( sign extend ( offset ) 2).

### L12-13: Datapath: Load/Store Instruction

Preview: [../../web-content/slides/L12-13.webp](../../web-content/slides/L12-13.webp). Content words: 33. Flags: check.

```text
Datapath: Load/Store Instruction
3 ALU operation
Read
MemWrite register 1 Read MemWrite
data 1
Read
Instruction register 2 Zero
Registers ALU ALU
Address Read Write Read
data 16 32 result Address data
register Read
Sign
extend Write data 2
Write Data data Data
data memory memory
RegWrite Write
data
16 32
MemRead Sign MemRead
extend
a. Data memory unit b. Sign-extension unit
Two additional elements used
Datapath
To implement load/stores
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:157: Load word ( lw ) and store word ( sw ) compute a 32-bit byte address by adding base register R rs to a signed 16-bit offset. Slide 13 adds two new datapath elements:

Best unmarked candidates:

- part5.md:192 (0.57, Merging Fetch, R-Type, and...): Look at what collides when we combine the R-type datapath ( Slide 12 ) with the load/store datapath ( Slide 13 )....
- part5.md:182 (0.19, Load and Store Datapath): l12-load-store-datapath Load and store datapath adding the 16-to-32 Sign-extend unit and Data Memory: lw writes Read...

### L12-14: Datapath: lw Instruction

Preview: [../../web-content/slides/L12-14.webp](../../web-content/slides/L12-14.webp). Content words: 15. Flags: check.

```text
Datapath: lw Instruction
lw rt, offset(rs)
R[rt] <- MEM[R[rs] + s_extend(offset)];
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:164: Slide 14 traces lw rt, offset(rs) :

Best unmarked candidates:

- part5.md:176 (0.22, Load and Store Datapath): MEM R rs + sign extend ( offset ) R rt .
- part5.md:231 (0.21, Branch Datapath): if ( R rs = R rt ) then PC ( PC + 4) + ( sign extend ( offset ) 2).

### L12-15: Datapath: sw Instruction

Preview: [../../web-content/slides/L12-15.webp](../../web-content/slides/L12-15.webp). Content words: 16. Flags: check.

```text
Datapath: sw Instruction
sw rt, offset(rs)
MEM[R[rs] + sign_extend(offset)] <- R[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:172: Slide 15 traces sw rt, offset(rs) :

Best unmarked candidates:

- part5.md:168 (0.29, Load and Store Datapath): R rt MEM R rs + sign extend ( offset ) .
- part5.md:371 (0.21, 3. Execution of `sw rt, offset(rs)`): l12-trace-sw Active datapath for sw rt, offset(rs) (Slide 23): ALU computes the memory address while RD2 feeds Data...

### L12-16: Combining R-Type and Load/Store Datapaths

Preview: [../../web-content/slides/L12-16.webp](../../web-content/slides/L12-16.webp). Content words: 24. Flags: check.

```text
Combining R-Type and Load/Store Datapaths
Input is either register (R-type) or sign-extended
lower half of instruction (load/store)
Data is either
from ALU (R-type)
or memory (load)
16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:190: Look at what collides when we combine the R-type datapath ( Slide 12 ) with the load/store datapath ( Slide 13 ). Two hardware inputs receive two different wires depending on the instruction:

Best unmarked candidates:

- part5.md:182 (0.19, Load and Store Datapath): l12-load-store-datapath Load and store datapath adding the 16-to-32 Sign-extend unit and Data Memory: lw writes Read...
- part5.md:208 (0.18, Merging Fetch, R-Type, and...): l12-combined-fetch-r-mem Combined fetch, R-type, and load/store datapath showing why ALUSrc, MemtoReg, a separate +4...

### L12-17: Adding Instruction Fetch Datapath

Preview: [../../web-content/slides/L12-17.webp](../../web-content/slides/L12-17.webp). Content words: 40. Flags: check.

```text
Adding Instruction Fetch Datapath
Separate adder as ALU operations and PC
increment occur in the same clock cycle
Add
4
Read Registers
ALU operation
register 1 3 MemWrite
PC Read
Read Read MemtoReg
address
register 2 data 1 ALUSrc Zero
Instruction ALU ALU
Write Read Address Read
register data 2 M result data
u M
Instruction Write x u
memory Data x
data memory
Write
RegWrite data
16 Sign 32 MemRead
extend
Separate instruction memory
as instruction and data read
occur in the same clock cycle
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:199: Slide 17 attaches the instruction fetch datapath to the left and makes two crucial single-cycle architectural points:

Best unmarked candidates:

- part5.md:290 (0.53, Assembling the Complete Single-Cycle...): Slide 20 drops the branch datapath right into the top of the merged datapath from Slide 17 . Adding the branch adder...
- part5.md:127 (0.15, Instruction Fetch and PC Increment): l12-fetch-datapath Instruction fetch and PC increment datapath: PC feeds both Instruction Memory and a dedicated +4...

### L12-18: Datapath: Branch Instruction

Preview: [../../web-content/slides/L12-18.webp](../../web-content/slides/L12-18.webp). Content words: 37.

```text
Datapath: Branch Instruction
e.g., beq rs, rt, offset
Read register operands
Compare operands
- Use ALU, subtract and check Zero
output
Calculate target address
- Sign-extend displacement
- Shift left 2 places
- Add to PC + 4
Calculated by instruction fetch
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:216: Conditional branch beq rs, rt, offset has two jobs to finish in the same single clock cycle: test whether R rs equals R rt , and compute the branch target address. Slide 18 lists the steps:

Best unmarked candidates:

- part5.md:233 (0.54, Branch Datapath): Note a tiny notation slip on Slide 19 . Its equation prints s extend(offset<<2) , whereas its own circuit (and Slide...
- part5.md:237 (0.18, Branch Datapath): l12-branch-datapath Branch datapath for beq rs, rt, offset: the ALU subtracts registers to produce Zero, while...

### L12-19: Datapath: Branch Instruction

Preview: [../../web-content/slides/L12-19.webp](../../web-content/slides/L12-19.webp). Content words: 29.

```text
Datapath: Branch Instruction
PC +4 from
op rs rt offset/immediate instruction
16 datapath ADD
5 5 Operation
<<2
RN1 RN2 WN
RD1
Register File ALU Zero
WD
RD2
RegWrite
16
E
X 32
beq rs, rt, offset
T
N if (R[rs] == R[rt]) then
D
PC <- PC+4 + s_extend(offset<<2)
BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:227: Slide 19 wires the branch datapath together for beq rs, rt, offset :

Best unmarked candidates:

- part5.md:168 (0.13, Load and Store Datapath): R rt MEM R rs + sign extend ( offset ) .
- part5.md:176 (0.13, Load and Store Datapath): MEM R rs + sign extend ( offset ) R rt .

### L12-20: Complete Datapath: Single Cycle

Preview: [../../web-content/slides/L12-20.webp](../../web-content/slides/L12-20.webp). Content words: 24. Flags: check.

```text
Complete Datapath: Single Cycle
Branch Instruction
Datapath
New multiplexor
Extra adder needed as both
adders operate in each cycle
Instruction address is either
PC+4 or branch target address
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:284: With fetch, R-type, load/store, and branch slices complete, only one multiplexor remains to tie the entire single-cycle processor together. Next we assemble the full datapath and trace active...
- part5.md:288: Slide 20 drops the branch datapath right into the top of the merged datapath from Slide 17 . Adding the branch adder creates a second candidate for the next PC : either PC + 4 for sequential...

Best unmarked candidates:

- part5.md:487 (0.09, Quick Revision: Single Cycle Datapath): Single-cycle datapath pieces, multiplexors, and traces Concept Key fact to recall Where :- :- :- Hardware...
- part5.md:498 (0.08, Quick Revision: Single Cycle Datapath): Term Also written as Defined at Card text :- :- :- :- single-cycle datapath single-cycle...

### L12-21: Execution of add Instruction

Preview: [../../web-content/slides/L12-21.webp](../../web-content/slides/L12-21.webp). Content words: 37. Flags: check.

```text
Execution of add Instruction
ADD
M
ADD
ADD U
4 X
PC <<2 PCSrc
Instruction
ADDR RD
32 16 5 5 5 Operation
Instruction 3
Memory RN1 RN2 WN
RD1
Register File ALU Zero
WD
M MemWrite
RD2 U ADDR MemtoReg
RegWrite X
Data
E Memory RD M
U
16 X 32 ALUSrc X
T WD
N MemRead
add rd, rs, rt D
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:315: Slides 21 to 24 trace the exact active wires (highlighted in color while unused wires stay idle) for each of the four representative instructions.
- part5.md:319: Slide 21 highlights add rd, rs, rt . Along the top green track, PC indexes Instruction Memory while the +4 adder feeds PC + 4 through PCSrc back into PC . Along the main data track, rs , rt , and...

Best unmarked candidates:

- part5.md:335 (0.08, 2. Execution of `lw rt, offset(rs)`): Slide 22 highlights lw rt, offset(rs) , the longest path in the entire single-cycle processor because it uses every...
- part5.md:381 (0.08, 4. Execution of `beq rs, rt, offset`): Slide 24 highlights a taken beq rs, rt, offset . Instruction Memory sends rs and rt to RN1 and RN2 . It also sends...

### L12-22: Execution of lw Instruction

Preview: [../../web-content/slides/L12-22.webp](../../web-content/slides/L12-22.webp). Content words: 39.

```text
Execution of lw Instruction
ADD
M
ADD
ADD U
4 X
PC <<2 PCSrc
Instruction
ADDR RD
32 16 5 5 5 Operation
Instruction 3
Memory RN1 RN2 WN
RD1
Register File ALU Zero
WD
M MemWrite
RD2 U ADDR MemtoReg
RegWrite X
Data
E Memory RD M
U
16 X 32 ALUSrc X
T WD
N MemRead
lw rt, offset(rs) D
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:333: Slide 22 highlights lw rt, offset(rs) , the longest path in the entire single-cycle processor because it uses every major stage in series. Instruction Memory feeds rs ( RN1 ), rt ( WN ), and the...

Best unmarked candidates:

- part5.md:321 (0.10, 1. Execution of `add rd, rs, rt`): Slide 21 highlights add rd, rs, rt . Along the top green track, PC indexes Instruction Memory while the +4 adder...
- part5.md:367 (0.09, 3. Execution of `sw rt, offset(rs)`): Slide 23 highlights sw rt, offset(rs) . Address calculation matches lw : rs feeds RN1 , Sign-extend feeds the ALUSrc...

### L12-23: Execution of sw Instruction

Preview: [../../web-content/slides/L12-23.webp](../../web-content/slides/L12-23.webp). Content words: 39. Flags: check.

```text
Execution of sw Instruction
ADD
M
ADD
ADD U
4 X
PC <<2 PCSrc
Instruction
ADDR RD
32 16 5 5 5 Operation
Instruction 3
Memory RN1 RN2 WN
RD1
Register File ALU Zero
WD
M MemWrite
RD2 U ADDR MemtoReg
RegWrite X
Data
E Memory RD M
U
16 X 32 ALUSrc X
T WD
N MemRead
sw rt, offset(rs) D
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:365: Slide 23 highlights sw rt, offset(rs) . Address calculation matches lw : rs feeds RN1 , Sign-extend feeds the ALUSrc MUX, and the ALU outputs violet ADDR to Data Memory. Meanwhile, rt feeds RN2 ,...

Best unmarked candidates:

- part5.md:335 (0.10, 2. Execution of `lw rt, offset(rs)`): Slide 22 highlights lw rt, offset(rs) , the longest path in the entire single-cycle processor because it uses every...
- part5.md:321 (0.10, 1. Execution of `add rd, rs, rt`): Slide 21 highlights add rd, rs, rt . Along the top green track, PC indexes Instruction Memory while the +4 adder...

### L12-24: Execution of beq Instruction

Preview: [../../web-content/slides/L12-24.webp](../../web-content/slides/L12-24.webp). Content words: 39.

```text
Execution of beq Instruction
ADD
M
ADD
ADD U
4 X
PC <<2 PCSrc
Instruction
ADDR RD
32 16 5 5 5 Operation
Instruction 3
Memory RN1 RN2 WN
RD1
Register File ALU Zero
WD
M MemWrite
RD2 U ADDR MemtoReg
RegWrite X
Data
E Memory RD M
U
16 X 32 ALUSrc X
T WD
N MemRead
beq rs, rt, offset D
24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part5.md:379: Slide 24 highlights a taken beq rs, rt, offset . Instruction Memory sends rs and rt to RN1 and RN2 . It also sends the 16-bit offset through Sign-extend and << 2 to the branch adder alongside PC +...

Best unmarked candidates:

- part5.md:321 (0.10, 1. Execution of `add rd, rs, rt`): Slide 21 highlights add rd, rs, rt . Along the top green track, PC indexes Instruction Memory while the +4 adder...
- part5.md:335 (0.09, 2. Execution of `lw rt, offset(rs)`): Slide 22 highlights lw rt, offset(rs) , the longest path in the entire single-cycle processor because it uses every...

### L12-25: Thank You!

Preview: [../../web-content/slides/L12-25.webp](../../web-content/slides/L12-25.webp). Content words: 9. Flags: skipped.

```text
Thank You!
25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part5.md:143 (0.01, R-Type Datapath): - Bits 25 to 21 ( rs ) feed RN1 (Read register 1), sending R rs out on RD1 to the ALU's top input. - Bits 20 to 16 (...
- part5.md:448 (0.01, 4. Execution of `beq rs, rt, offset`): Given. Delays: IM = 200 ps , RF = 100 ps , ALU = 150 ps , Add = 150 ps , DM = 200 ps , MUX = 25 ps , Sign-extend = 0...

### L13-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L13-1.webp](../../web-content/slides/L13-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part6.md:1: A single-cycle datapath has all the hardware blocks needed to execute Microprocessor without Interlocked Pipeline Stages (MIPS) instructions. Without control signals, however, those multiplexers,...

Best unmarked candidates:

- part6.md:26 (0.00, Two-Level ALU Control Unit): l13-alu-control-block Two-level ALU control architecture: Main Control sends 2-bit ALUOp and the instruction sends...
- part6.md:178 (0.00, Main Control Unit, Truth Table, and...): Every control decision in the single-cycle processor starts from the 32-bit instruction fetched from Instruction...

### L13-2: Today's Agenda

Preview: [../../web-content/slides/L13-2.webp](../../web-content/slides/L13-2.webp). Content words: 14. Flags: check.

```text
Today's Agenda
Single Cycle Controller
- ALU Controller
- Main Controller
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:5: This chapter follows the agenda of Lecture 13 on Slide 2 : designing the two-level Arithmetic Logic Unit (ALU) controller, building the Main Control unit, and adding the jump extension. It then...

Best unmarked candidates:

- part6.md:675 (0.04, Quick Revision: Single Cycle Control...): Term Also written as Defined at Card text :- :- :- :- ALUOp ALUOp1; ALUOp0 l13-alu-control Two-bit control signal...
- part6.md:221 (0.02, Adding Control Signals to the Datapath): shows the complete single-cycle datapath with Main Control, ALU Control, and the Branch AND Zero gate connected.

### L13-3: ALU Control Unit

Preview: [../../web-content/slides/L13-3.webp](../../web-content/slides/L13-3.webp). Content words: 40.

```text
ALU Control Unit
Plan to control ALU: main control sends a 2-bit ALUOp control field to the ALU
control. Based on ALUOp and funct field of instruction the ALU control generates
the 3-bit ALU control field
ALU control Function
input
000 and 2
001 or
010 add 3
ALUOp To
110 sub Main ALU
ALU
111 slt Control Control ALU
control
input
6
Instruction
ALU must perform funct field
- add for load/stores (ALUOp 00)
- sub for branches (ALUOp 01)
- one of and, or, add, sub, slt for R-type instructions,
depending on the instruction's 6-bit funct field (ALUOp 10)
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:9: In the 32-bit ALU built in ALU Design , three control lines select which operation the ALU performs: 000 for AND , 001 for OR , 010 for add , 110 for sub , and 111 for slt ( Slide 3 ). Which...
- part6.md:152: Extending ALU Control for addi versus a new ALU operation Suppose you extend the single-cycle MIPS processor to support addi rt, rs, imm (opcode 001000 , which adds rs and the sign-extended...

Best unmarked candidates:

- part6.md:82 (0.68, Gate-Level ALU Control Implementation): Deriving ALU Control bits for sub and beq Given. Two instructions entering the Slide 5 ALU Control circuit: sub t0,...
- part6.md:120 (0.20, Gate-Level ALU Control Implementation): Given. Slide 5 equations: Operation2 = ALUOp0 + ( ALUOp1 F 1) , Operation1 = ALUOp1 + F 2 , Operation0 = ALUOp1 (F 3...

### L13-4: ALU Control

Preview: [../../web-content/slides/L13-4.webp](../../web-content/slides/L13-4.webp). Content words: 49.

```text
ALU Control
Opcode ALUOp Operation funct ALU ALU
function control
lw 00 load word XXXXXX add 010 ALUOp Funct field Operation
sw 00 store word XXXXXX add 010 ALUOp1 ALUOp0 F5 F4 F3 F2 F1 F0
beq 01 branch XXXXXX subtract 110 0 0 X X X X X X 010
equal 0 1 X X X X X X 110
R-type 10 add 100000 add 010 1 X X X 0 0 0 0 010
1 X X X 0 0 1 0 110
subtract 100010 subtract 110
1 X X X 0 1 0 0 000
AND 100100 AND 000
1 X X X 0 1 0 1 001
OR 100101 OR 001 1 X X X 1 0 1 0 111
set-on- 101010 set-on- 111
less-than less-than
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:34: Slide 4 translates those three ALUOp cases into a complete 7-row truth table mapping ALUOp1 , ALUOp0 , and funct bits F5 down to F0 to the 3-bit Operation code ( Operation2 , Operation1 ,...
- part6.md:110: Gate-level ALU Control trace and the unused ALUOp = 11 trap Use the Slide 5 ALU Control equations to answer all three parts: - (a) Compute Operation2 , Operation1 , and Operation0 for slt t0, s1,...

Best unmarked candidates:

- part6.md:82 (0.67, Gate-Level ALU Control Implementation): Deriving ALU Control bits for sub and beq Given. Two instructions entering the Slide 5 ALU Control circuit: sub t0,...
- part6.md:293 (0.54, Implementing Main Control with a PLA): > Slide 17 erratum ( ALUOP2 / ALUOp2 ). On Slide 17, the truth table prints ALUOP2 and the PLA wire prints ALUOp2...

### L13-5: ALU Control Bits Setting

Preview: [../../web-content/slides/L13-5.webp](../../web-content/slides/L13-5.webp). Content words: 31.

```text
ALU Control Bits Setting
ALUOp
ALUOp Funct field Operation ALU control block
ALUOp1 ALUOp0 F5 F4 F3 F2 F1 F0 ALUOp0
0 0 X X X X X X 010 ALUOp1
0 1 X X X X X X 110
Operation2
F3
1 X X X 0 0 0 0 010
Operation
1 X X X 0 0 1 0 110 F2 Operation1
F (5- 0)
1 X X X 0 1 0 0 000 F1
Operation0
1 X X X 0 1 0 1 001 F0
1 X X X 1 0 1 0 111
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:53: Using the don't-cares from the truth table, Slide 5 minimizes the ALU Control block down to just five two-input gates!
- part6.md:110: Gate-level ALU Control trace and the unused ALUOp = 11 trap Use the Slide 5 ALU Control equations to answer all three parts: - (a) Compute Operation2 , Operation1 , and Operation0 for slt t0, s1,...

Best unmarked candidates:

- part6.md:82 (0.64, Gate-Level ALU Control Implementation): Deriving ALU Control bits for sub and beq Given. Two instructions entering the Slide 5 ALU Control circuit: sub t0,...
- part6.md:161 (0.60, Gate-Level ALU Control Implementation): Answer. (a) Main Control simply outputs ALUOp = 00 for addi , and zero new gates are needed in ALU Control. (b) ori...

### L13-6: Comments

Preview: [../../web-content/slides/L13-6.webp](../../web-content/slides/L13-6.webp). Content words: 30. Flags: check.

```text
Comments
The ALU control logic is simple
- Only three outputs
- Only a few input combinations need to be recognized
For large number of ALU function codes
- Solution would not be efficient
- Structured array of logic gates would be required
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:78: As Slide 6 notes, this tiny five-gate circuit works because our MIPS subset has only three outputs and seven input rows. When a full processor supports many ALU function codes, hand-minimized...
- part6.md:152: Extending ALU Control for addi versus a new ALU operation Suppose you extend the single-cycle MIPS processor to support addi rt, rs, imm (opcode 001000 , which adds rs and the sign-extended...

Best unmarked candidates:

- part6.md:24 (0.08, Two-Level ALU Control Unit): maps this two-level decoding path alongside the five 3-bit ALU function codes.
- part6.md:70 (0.03, Gate-Level ALU Control Implementation): l13-alu-control-gates Gate-level circuit of the ALU Control block from Slide 5, computing the three Operation bits...

### L13-7: Main Controller

Preview: [../../web-content/slides/L13-7.webp](../../web-content/slides/L13-7.webp). Content words: 42. Flags: check.

```text
Main Controller
Control Signals derived from instruction
R-type 0 rs rt rd shamt funct
31:26 25:21 20:16 15:11 10:6 5:0
Load/
35 or 43 rs rt address
Store
31:26 25:21 20:16 15:0
Branch 4 rs rt address
31:26 25:21 20:16 15:0
opcode always read, write for sign-extend
read except R-type and and add
for load load
7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:176: Every control decision in the single-cycle processor starts from the 32-bit instruction fetched from Instruction Memory ( Slide 7 ). Because MIPS keeps the opcode in bits 31:26 , rs in bits 25:21...

Best unmarked candidates:

- part6.md:196 (0.07, Adding Control Signals to the Datapath): Slide 9 then wires the Main Control block directly to Instruction 31:26 and connects its outputs across the entire...
- part6.md:200 (0.06, Adding Control Signals to the Datapath): Main Control takes the 6-bit opcode ( Instruction 31:26 ) and generates seven 1-bit control signals plus the 2-bit...

### L13-8: Datapath with Control Signals

Preview: [../../web-content/slides/L13-8.webp](../../web-content/slides/L13-8.webp). Content words: 48. Flags: check.

```text
Datapath with Control Signals
PCSrc
1
M
Add u
x
4 ALU 0
Add
result
New multiplexor RegWrite Shift
left 2
Instruction [25- 21] Read
Read register 1 Read MemWrite
PC data 1
address Instruction [20- 16] Read
ALUSrc MemtoReg
register 2 Zero
Instruction
1 Read
[31- 0] 1 ALU ALU
Write data 2 Address Read 1
M result
u register M data
Instruction Instruction [15- 11] x u M
Write x u
memory 0 Registers x
data 0
Write Data 0
RegDst data memory
Instruction [15- 0] 16 Sign 32
extend ALU MemRead
control
A new multiplexor to select field to
Instruction [5- 0]
specify destination register
ALUOp
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:190: Slide 8 inserts the new RegDst multiplexer in front of Write register and labels every control wire entering the datapath.

Best unmarked candidates:

- part6.md:198 (0.58, Adding Control Signals to the Datapath): > Slide 8 versus Slide 9 note (erratum/convention check). Slide 8's early textbook figure puts 1 on top and 0 on...
- part6.md:202 (0.15, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...

### L13-9: Datapath with Control I

Preview: [../../web-content/slides/L13-9.webp](../../web-content/slides/L13-9.webp). Content words: 58.

```text
Datapath with Control I
PCSrc cannot be
set directly from the
0
M opcode: zero test
u
ALU
Add result
x
1
outcome is required
Add Shift PCSrc
RegDst left 2
4 Branch
MemRead
Instruction [31 26] MemtoReg
Control ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25 21] Read
PC Read register 1
address Read
Instruction [20 16] Read data 1
register 2 Zero
Instruction 0 Registers Read ALU ALU
[31- 0] Write 0 Read
M data 2 result Address data 1
Instruction u register M M
memory x u u
Instruction [15 11] Write x
1 data Data x
1 memory 0
Write
data
Instruction [15 0] 16 32
Sign
extend ALU
control
Instruction [5 0]
MIPS datapath with the control unit: input to control is the 6-bit instruction opcode
field, output is seven 1-bit signals and the 2-bit ALUOp signal 9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:194: Slide 9 then wires the Main Control block directly to Instruction 31:26 and connects its outputs across the entire single-cycle datapath.

Best unmarked candidates:

- part6.md:675 (0.10, Quick Revision: Single Cycle Control...): Term Also written as Defined at Card text :- :- :- :- ALUOp ALUOp1; ALUOp0 l13-alu-control Two-bit control signal...
- part6.md:251 (0.08, Main Control Truth Table Across...): Trace why each row on Slides 11 to 14 sets its signals the way it does: - R-type ( Slide 11 ): Writes destination rd...

### L13-10: Datapath with Control II PCSrc cannot be

Preview: [../../web-content/slides/L13-10.webp](../../web-content/slides/L13-10.webp). Content words: 61. Flags: check.

```text
Datapath with Control II PCSrc cannot be
set directly from the
0 opcode: zero test
M
u
x
outcome is required
ALU
Add result 1
Add Shift PCSrc
RegDst left 2
4 Branch
MemRead
Instruction [31 26] MemtoReg
Control ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25 21] Read
PC Read register 1
address Read
Instruction [20 16] Read data 1
register 2 Zero
Instruction 0 Registers Read ALU ALU
[31- 0] Write 0 Read
M data 2 result Address data 1
Instruction u register M M
memory x u u
Instruction [15 11] Write x
1 data Data x
1 memory 0
Write
data
Instruction [15 0] 16 32
Sign
extend ALU
control
Instruction [5 0]
Memto- Reg Mem Mem
Instruction RegDst ALUSrc Reg Write Read Write Branch ALUOp1 ALUp0
R-format 1 0 0 1 0 0 0 1 0
lw 0 1 1 1 1 0 0 0 0
sw X 1 X 0 0 1 0 0 0
beq X 0 X 0 0 0 1 0 1 10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:231: Slide 10 summarizes the Main Control truth table for all four core instruction classes.
- part6.md:305: Completing the Main Control table for j and addi Consider the single-cycle datapath with the Jump extension (10 control outputs: RegDst , Jump , Branch , MemRead , MemtoReg , ALUOp1 , ALUOp0 ,...
- part6.md:342: Explaining don't-cares and diagnosing a stuck-at-0 ALUSrc fault - (a) Explain why RegDst and MemtoReg are X for sw and beq , whereas MemWrite and RegWrite must be explicitly 0 for beq . - (b)...

Best unmarked candidates:

- part6.md:198 (0.54, Adding Control Signals to the Datapath): > Slide 8 versus Slide 9 note (erratum/convention check). Slide 8's early textbook figure puts 1 on top and 0 on...
- part6.md:239 (0.52, Main Control Truth Table Across...): > Slide 10 header typo. The rightmost column header on Slide 10 prints ALUp0 instead of ALUOp0 ; it represents bit 0...

### L13-11: Control Signals:

Preview: [../../web-content/slides/L13-11.webp](../../web-content/slides/L13-11.webp). Content words: 52. Flags: check.

```text
Control Signals:
R-Type Instruction
ADD
0
M
ADD
ADD U
4 rs rt rd X
I[25:21] I[20:16] I[15:11] 1
PC <<2 PCSrc
Instruction
ADDR RD I
32 5 0
0 1 Value depends on
Instruction ???
Memory
MUX RegDst Operation
funct
16 5 5 5
1 3
RN1 RN2 WN
RD1
Register File ALU Zero
0
WD 0
immediate/
offset M MemWrite 0
RD2 U ADDR MemtoReg
I[15:0] RegWrite X 1
1
Data
E Memory RD M
U
1 16 X
T
32 ALUSrc
WD X
Control signals
N
D
0 MemRead 0
shown in blue 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:235: Slides 11 to 14 then trace the exact active control values ( 0 , 1 , X ) on the datapath for R-type, lw , sw , and beq .

Best unmarked candidates:

- part6.md:202 (0.13, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...
- part6.md:223 (0.10, Adding Control Signals to the Datapath): l13-datapath-control Complete single-cycle MIPS datapath wired to the Main Control unit (seven 1-bit signals plus...

### L13-12: Control Signals:

Preview: [../../web-content/slides/L13-12.webp](../../web-content/slides/L13-12.webp). Content words: 50. Flags: check.

```text
Control Signals:
lw Instruction
ADD
0
M
ADD
ADD U
4 rs rt rd X
I[25:21] I[20:16] I[15:11] 1
PC <<2 PCSrc
Instruction
ADDR RD I
32 5 0
0 1
Instruction MUX RegDst
010
Memory 16 Operation
5 5 5
0 3
RN1 RN2 WN
RD1
Register File ALU Zero 0
WD 0
immediate/
offset M MemWrite 1
RD2 U ADDR MemtoReg
I[15:0] RegWrite X 1
1
Data
E Memory RD M
U
1 16 X
T
32 ALUSrc
WD X
Control signals
N
D
1 MemRead 0
shown in blue 1
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:235: Slides 11 to 14 then trace the exact active control values ( 0 , 1 , X ) on the datapath for R-type, lw , sw , and beq .
- part6.md:342: Explaining don't-cares and diagnosing a stuck-at-0 ALUSrc fault - (a) Explain why RegDst and MemtoReg are X for sw and beq , whereas MemWrite and RegWrite must be explicitly 0 for beq . - (b)...

Best unmarked candidates:

- part6.md:202 (0.13, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...
- part6.md:223 (0.10, Adding Control Signals to the Datapath): l13-datapath-control Complete single-cycle MIPS datapath wired to the Main Control unit (seven 1-bit signals plus...

### L13-13: Control Signals:

Preview: [../../web-content/slides/L13-13.webp](../../web-content/slides/L13-13.webp). Content words: 50. Flags: check.

```text
Control Signals:
sw Instruction
ADD
0
M
ADD
ADD U
4 rs rt rd X
I[25:21] I[20:16] I[15:11] 1
PC <<2 PCSrc
Instruction
ADDR RD I
32 5
0
0 1
Instruction
Memory
MUX 010
RegDst Operation
16 5 5 5
X 3
RN1 RN2 WN
RD1
Register File ALU Zero 1
WD 0
immediate/
offset M MemWrite X
RD2 U ADDR MemtoReg
I[15:0] RegWrite X 1
1
Data
E Memory RD M
U
0 16 X
T
32 ALUSrc
WD X
Control signals
N
D
1 MemRead 0
shown in blue 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:235: Slides 11 to 14 then trace the exact active control values ( 0 , 1 , X ) on the datapath for R-type, lw , sw , and beq .
- part6.md:342: Explaining don't-cares and diagnosing a stuck-at-0 ALUSrc fault - (a) Explain why RegDst and MemtoReg are X for sw and beq , whereas MemWrite and RegWrite must be explicitly 0 for beq . - (b)...

Best unmarked candidates:

- part6.md:202 (0.13, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...
- part6.md:223 (0.10, Adding Control Signals to the Datapath): l13-datapath-control Complete single-cycle MIPS datapath wired to the Main Control unit (seven 1-bit signals plus...

### L13-14: Control Signals:

Preview: [../../web-content/slides/L13-14.webp](../../web-content/slides/L13-14.webp). Content words: 50. Flags: check.

```text
Control Signals:
beq Instruction
ADD
0
M
ADD
ADD U
4 rs rt rd X
I[25:21] I[20:16] I[15:11] 1
PC <<2 PCSrc
Instruction
ADDR RD I 5
1 if Zero=1
32
0 1
Instruction MUX RegDst
110
Memory 16 Operation
5 5 5
X 3
RN1 RN2 WN
RD1
Register File ALU Zero 0
WD 0
immediate/
offset M MemWrite X
RD2 U ADDR MemtoReg
I[15:0] RegWrite X 1
1
Data
E Memory RD M
U
0 16 X
T
32 ALUSrc
WD X
Control signals
N
D
0 MemRead 0
shown in blue 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:235: Slides 11 to 14 then trace the exact active control values ( 0 , 1 , X ) on the datapath for R-type, lw , sw , and beq .
- part6.md:342: Explaining don't-cares and diagnosing a stuck-at-0 ALUSrc fault - (a) Explain why RegDst and MemtoReg are X for sw and beq , whereas MemWrite and RegWrite must be explicitly 0 for beq . - (b)...

Best unmarked candidates:

- part6.md:202 (0.13, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...
- part6.md:214 (0.10, Adding Control Signals to the Datapath): Branch next-PC selector PCSrc = Branch Zero When Branch = 0 , PCSrc is forced to 0 so the Program Counter (PC)...

### L13-15: Datapath with Control III

Preview: [../../web-content/slides/L13-15.webp](../../web-content/slides/L13-15.webp). Content words: 57.

```text
Datapath with Control III
Jump opcode address
31-26 25-0
Composing jump New multiplexor with additional
target address control bit Jump
Instruction [25- 0] Shift Jump address [31- 0]
left 2
26 28 0 1
PC+4 [31- 28] M M
u u
x x
ALU
Add result 1 0
Add Shift
RegDst
Jump left 2
4 Branch
MemRead
Instruction [31- 26]
Control MemtoReg
ALUOp
MemW rite
ALUSrc
RegWrite
Instruction [25- 21] Read
Read register 1
PC Read
address
Instruction [20- 16] data 1
Read
register 2 Zero
Instruction
[31- 0] 0 Registers Read ALU ALU
Write 0 Read
M data 2 result Address 1
Instruction u register M data
u M
memory x u
Instruction [15- 11] Write x
1 data Data x
1 memory 0
Write
data
MIPS datapath extended to Instruction [15- 0]
16
Sign
extend
32
ALU
jumps: control unit generates control
Instruction [5- 0]
new Jump control bit
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:261: As shown in Lecture 4's MIPS instruction set ( MIPS Instruction Set ), the J-type instruction j has a 6-bit opcode = 2 ( 000010 ) and a 26-bit word address Instruction 25:0 ( Slide 15 ). To...
- part6.md:305: Completing the Main Control table for j and addi Consider the single-cycle datapath with the Jump extension (10 control outputs: RegDst , Jump , Branch , MemRead , MemtoReg , ALUOp1 , ALUOp0 ,...
- part6.md:395: Tracing jump target bits and crossing a 256 MB boundary Trace the jump-target hardware in on two concrete cases: - (a) An instruction j sits at PC = 0x1000 00FC with 26-bit target field...

Best unmarked candidates:

- part6.md:202 (0.08, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...
- part6.md:466 (0.07, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....

### L13-16: Datapath Executing j

Preview: [../../web-content/slides/L13-16.webp](../../web-content/slides/L13-16.webp). Content words: 9. Flags: check.

```text
Datapath Executing j
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:268: Slide 16 highlights the active path when the datapath executes j . Notice how little hardware j actually uses: only PC , Instruction Memory, the PC + 4 adder, the << 2 shifter, the CONCAT wiring,...
- part6.md:305: Completing the Main Control table for j and addi Consider the single-cycle datapath with the Jump extension (10 control outputs: RegDst , Jump , Branch , MemRead , MemtoReg , ALUOp1 , ALUOp0 ,...
- part6.md:395: Tracing jump target bits and crossing a 256 MB boundary Trace the jump-target hardware in on two concrete cases: - (a) An instruction j sits at PC = 0x1000 00FC with 26-bit target field...

Best unmarked candidates:

- part6.md:263 (0.04, Extending the Datapath for...): As shown in Lecture 4's MIPS instruction set ( MIPS Instruction Set ), the J-type instruction j has a 6-bit opcode =...
- part6.md:200 (0.02, Adding Control Signals to the Datapath): Main Control takes the 6-bit opcode ( Instruction 31:26 ) and generates seven 1-bit control signals plus the 2-bit...

### L13-17: Implementation: Main Control Block

Preview: [../../web-content/slides/L13-17.webp](../../web-content/slides/L13-17.webp). Content words: 51.

```text
Implementation: Main Control Block
Inputs
Op5
Op4
Signal R- lw sw beq
Op3
Op2
name format Op1
Op5 0 1 1 0 Op0
Op4 0 0 0 0
Inputs
Op3 0 0 1 0 Outputs
Op2 0 0 0 1 R-format Iw sw beq
RegDst
Op1 0 1 1 0
ALU Src
Op0 0 1 1 0 MemtoReg
RegDst 1 0 x x RegWrite
ALUSrc 0 1 1 0 MemRead
MemtoReg 0 1 x x MemWrite
Outputs
RegWrite 1 1 0 0 Branch
MemRead 0 1 0 0 ALUOp1
MemWrite 0 0 1 0 ALUOp2
Branch 0 0 0 1 Main control PLA (programmable
ALUOp1 1 0 0 0 logic array): principle underlying
ALUOP2 0 0 0 1 PLAs is that any logical expression
Truth table for main control signals can be written as a sum-of-products
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:280: How is the Main Control oval physically built out of gates? Slide 17 implements the Main Control truth table as a Programmable Logic Array (PLA) using the standard sum-of-products principle: every...
- part6.md:363: Extending the Main Control PLA for addi Refer to the Main Control PLA on Slide 17 ( ). - (a) Write the Boolean sum-of-products equations for ALUSrc and RegWrite in terms of the four product terms...

Best unmarked candidates:

- part6.md:243 (0.13, Main Control Truth Table Across...): l13-control-signals-map Main Control truth table comparing all nine control outputs across R-format, lw, sw, and...
- part6.md:314 (0.13, Implementing Main Control with a PLA): Given. The 10-output single-cycle Main Control unit (including Jump ) and two instructions: j and addi . Find. All...

### L13-18: R-type Instruction: Step 1

Preview: [../../web-content/slides/L13-18.webp](../../web-content/slides/L13-18.webp). Content words: 51. Flags: check.

```text
R-type Instruction: Step 1
add $t1, $t2, $t3 (active = bold)
0
M
u
x
Add ALU 1
result
Add Shift
RegDst left 2
4 Branch
MemRead
Instruction [31- 26] MemtoReg
Control ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25- 21] Read
Read register 1
PC address Read
Instruction [20- 16] Read data 1
register 2 Zero
Instruction 0 Registers Read
[31- 0] ALU ALU
M Write data 2 0 Address Read
result 1
Instruction u register M data
u M
memory x u
Instruction [15- 11] Write x
1 Data x
data 1 memory 0
Write
data
16 32
Instruction [15- 0] Sign
extend ALU
control
Fetch instruction and increment PC count Instruction [5- 0]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:428: To see how signals actually flow through the controlled datapath, Slides 18 to 26 trace three complete instructions: add t1, t2, t3 , lw t1, offset( t2) , and beq t1, t2, offset .
- part6.md:432: Slides 18 to 21 break add t1, t2, t3 into four conceptual steps:

Best unmarked candidates:

- part6.md:456 (0.56, R-Type Flow and Purely Combinational...): l13-rtype-flow Combinational signal flow of add t1, t2, t3 across one single-cycle clock period (Slides 18 to 22):...
- part6.md:466 (0.09, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....

### L13-19: R-type Instruction: Step 2

Preview: [../../web-content/slides/L13-19.webp](../../web-content/slides/L13-19.webp). Content words: 50. Flags: check.

```text
R-type Instruction: Step 2
add $t1, $t2, $t3 (active = bold)
0
M
u
x
ALU
Add result 1
Add Shift
RegDst left 2
4 Branch
MemRead
Instruction [31- 26] MemtoReg
Control
ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25- 21] Read
PC Read register 1
address Read
Instruction [20- 16] data 1
Read
register 2 Zero
Instruction
[31- 0] 0 Registers Read ALU ALU
M Write data 2 0 Address Read
result data 1
Instruction u register M
u M
memory Instruction [15- 11] x u
1 Write x Data
data x
1 memory 0
Write
data
16 32
Instruction [15- 0] Sign
extend ALU
control
Instruction [5- 0]
Read two source registers from the register file
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:438: - Step 2 ( Slide 19 ): Read both source registers t2 ( rs ) and t3 ( rt ) from the Register File while Main Control sets ALUOp = 10 , RegDst = 1 , ALUSrc = 0 , MemtoReg = 0 , and RegWrite = 1 .

Best unmarked candidates:

- part6.md:434 (0.12, R-Type Flow and Purely Combinational...): Slides 18 to 21 break add t1, t2, t3 into four conceptual steps:
- part6.md:466 (0.09, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....

### L13-20: R-type Instruction: Step 3

Preview: [../../web-content/slides/L13-20.webp](../../web-content/slides/L13-20.webp). Content words: 50. Flags: check.

```text
R-type Instruction: Step 3
add $t1, $t2, $t3 (active = bold)
0
M
u
x
ALU
Add result 1
Add Shift
RegDst left 2
4 Branch
MemRead
Instruction [31 26] MemtoReg
Control ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25 21] Read
PC Read register 1
address Read
Instruction [20 16] Read data 1
register 2 Zero
Instruction 0 Registers Read ALU ALU
[31- 0] Write 0 Read
M data 2 result Address data 1
Instruction u register M
u M
memory Instruction [15 11] x u
1 Write x Data
data x
1 memory 0
Write
data
16 32
Instruction [15 0] Sign
extend ALU
control
Instruction [5 0]
ALU operates on the two register operands
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:442: - Step 3 ( Slide 20 ): ALU Control decodes funct = 100000 into 010 , and the ALU computes t2 + t3 .

Best unmarked candidates:

- part6.md:434 (0.12, R-Type Flow and Purely Combinational...): Slides 18 to 21 break add t1, t2, t3 into four conceptual steps:
- part6.md:466 (0.09, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....

### L13-21: R-type Instruction: Step 4

Preview: [../../web-content/slides/L13-21.webp](../../web-content/slides/L13-21.webp). Content words: 48. Flags: check.

```text
R-type Instruction: Step 4
add $t1, $t2, $t3 (active = bold)
0
M
u
x
ALU
Add result 1
Add Shift
RegDst left 2
4 Branch
MemRead
Instruction [31 26] MemtoReg
Control ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25 21] Read
Read register 1
PC address Read
Instruction [20 16] data 1
Read
register 2 Zero
Instruction
[31- 0] 0 Registers Read ALU ALU
M Write data 2 0 Address Read
result data 1
Instruction u register M
u M
memory Instruction [15 11] x u
1 Write x Data
data x
1 memory 0
Write
data
16 32
Instruction [15 0] Sign
extend ALU
control
Instruction [5 0]
Write result to register
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:446: - Step 4 ( Slide 21 ): Bypass Data Memory through MemtoReg = 0 and route the sum to Write data , while RegDst = 1 selects destination t1 ( rd ).

Best unmarked candidates:

- part6.md:434 (0.12, R-Type Flow and Purely Combinational...): Slides 18 to 21 break add t1, t2, t3 into four conceptual steps:
- part6.md:466 (0.08, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....

### L13-22: Single-cycle Implementation Notes

Preview: [../../web-content/slides/L13-22.webp](../../web-content/slides/L13-22.webp). Content words: 44. Flags: check.

```text
Single-cycle Implementation Notes
The steps are not really distinct as each instruction completes in
exactly one clock cycle - they simply indicate the sequence of data
flowing through the datapath.
The operation of the datapath during a cycle is purely
combinational - nothing is stored during a clock cycle
Therefore, the machine is stable in a particular state at the start of
a cycle and reaches a new stable state only at the end of the cycle
Very important for understanding single-cycle computing:
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:450: Slide 22 pauses to underline the single most important concept in single-cycle design. The steps are not really distinct because every instruction completes in one clock cycle. They merely...

Best unmarked candidates:

- part6.md:675 (0.05, Quick Revision: Single Cycle Control...): Term Also written as Defined at Card text :- :- :- :- ALUOp ALUOp1; ALUOp0 l13-alu-control Two-bit control signal...
- part6.md:436 (0.05, R-Type Flow and Purely Combinational...): - Step 1 ( Slide 18 ): Fetch the instruction at PC from Instruction Memory and compute PC + 4 .

### L13-23: Load Instruction Steps

Preview: [../../web-content/slides/L13-23.webp](../../web-content/slides/L13-23.webp). Content words: 40. Flags: check.

```text
Load Instruction Steps
lw $t1, offset($t2)
1. Fetch instruction and increment PC
2. Read base register from the register file: the base register ($t2)
is given by bits [25-21] of the instruction
3. ALU computes sum of value read from the register file and the
sign-extended lower 16 bits [15:0] of the instruction
4. The sum from the ALU is used as the address for the data
memory
5. The data from the memory unit is written into the register file:
the destination register ($t1) is given by bits [20-16] of the
instruction
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:464: Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2. Read base register t2 ( Instruction 25:21 ). 3. Add t2 and sign-extended...

Best unmarked candidates:

- part6.md:479 (0.08, Load (`lw`) and Branch (`beq`) Flow): Slides 25 and 26 trace beq t1, t2, offset through four stages, where Step 3 runs two adders in parallel : 1. Fetch...
- part6.md:489 (0.07, Load (`lw`) and Branch (`beq`) Flow): l13-lw-beq-flow Active datapath flow for lw t1, offset( t2) (five serial steps, critical path, top) versus beq t1,...

### L13-24: Load Instruction

Preview: [../../web-content/slides/L13-24.webp](../../web-content/slides/L13-24.webp). Content words: 46. Flags: check.

```text
Load Instruction
lw $t1, offset($t2)
0
M
u
x
ALU
Add result 1
Add Shift
RegDst left 2
4 Branch
MemRead
Instruction [31- 26] MemtoReg
Control
ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25- 21] Read
PC Read register 1
address Read
Instruction [20- 16] Read data 1
register 2 Zero
Instruction 0 Registers Read ALU ALU
[31- 0] Write 0 Read
M data 2 result Address 1
Instruction u register M data
u M
memory Instruction [15- 11] x u
1 Write x Data x
data 1 memory 0
Write
data
Instruction [15- 0] 16 32
Sign
extend ALU
control
Instruction [5- 0]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:473: Because every single one of those five blocks waits for the previous block's output, lw forms the longest integer critical path in the single-cycle processor!

Best unmarked candidates:

- part6.md:466 (0.14, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....
- part6.md:202 (0.09, Adding Control Signals to the Datapath): Control signal Effect when 0 Effect when 1 :- :- :- RegDst Write register comes from rt ( 20:16 ) Write register...

### L13-25: Branch Instruction Steps

Preview: [../../web-content/slides/L13-25.webp](../../web-content/slides/L13-25.webp). Content words: 40. Flags: check.

```text
Branch Instruction Steps
beq $t1, $t2, offset
1. Fetch instruction and increment PC
2. Read two register ($t1 and $t2) from the register file
3. ALU performs a subtract on the data values from the register file;
the value of PC+4 is added to the sign-extended lower 16 bits
(offset) of the instruction shifted left by two to give the branch
target address
4. The Zero result from the ALU is used to decide which adder result
(from step 1 or 3) to store in the PC
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:477: Slides 25 and 26 trace beq t1, t2, offset through four stages, where Step 3 runs two adders in parallel : 1. Fetch instruction and compute PC + 4 . 2. Read both t1 and t2 from the Register File....

Best unmarked candidates:

- part6.md:489 (0.09, Load (`lw`) and Branch (`beq`) Flow): l13-lw-beq-flow Active datapath flow for lw t1, offset( t2) (five serial steps, critical path, top) versus beq t1,...
- part6.md:430 (0.09, Tracing Execution in a Single Clock...): To see how signals actually flow through the controlled datapath, Slides 18 to 26 trace three complete instructions:...

### L13-26: Branch Instruction

Preview: [../../web-content/slides/L13-26.webp](../../web-content/slides/L13-26.webp). Content words: 45. Flags: check.

```text
Branch Instruction
beq $t1, $t2, offset
0
M
u
x
ALU
Add result 1
Add
Shift
RegDst left 2
4 Branch
MemRead
Instruction [31- 26] MemtoReg
Control
ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25- 21] Read
PC Read register 1
address Read
Instruction [20- 16] data 1
Read
register 2 Zero
Instruction
[31- 0] 0 Registers Read ALU ALU
Write 0 Read
M data 2 result Address 1
Instruction u register M data
u M
memory Instruction [15- 11] x u
Write x Data
1 data x
1 memory 0
Write
data
16 32
Instruction [15- 0] Sign
extend ALU
control
Instruction [5- 0]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:485: compares the 5-step serial 8 ns path of lw against the parallel 4-step 5 ns path of beq .

Best unmarked candidates:

- part6.md:466 (0.11, Load (`lw`) and Branch (`beq`) Flow): Slides 23 and 24 trace lw t1, offset( t2) through five serial stages: 1. Fetch instruction and compute PC + 4 . 2....
- part6.md:479 (0.09, Load (`lw`) and Branch (`beq`) Flow): Slides 25 and 26 trace beq t1, t2, offset through four stages, where Step 3 runs two adders in parallel : 1. Fetch...

### L13-27: Single-Cycle Design Problems

Preview: [../../web-content/slides/L13-27.webp](../../web-content/slides/L13-27.webp). Content words: 46. Flags: check.

```text
Single-Cycle Design Problems
Assuming fixed-period clock every instruction datapath uses one
clock cycle implies:
- CPI = 1
- Cycle time determined by length of the longest instruction path (load)
But several instructions could run in a shorter clock cycle: waste of time
Consider if we have more complicated instructions like floating point!
- Resources used more than once in the same cycle need to be duplicated
Waste of hardware and chip area
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:497: Every single-cycle design executes one instruction per cycle, so its Cycles Per Instruction (CPI) equals 1 ( Slide 27 ). Yet Slide 27 exposes two fatal flaws of a fixed-period single-cycle design:

Best unmarked candidates:

- part6.md:562 (0.09, Fixed-Period versus Variable-Period...): l13-fixed-vs-variable Fixed-period single-cycle clock (20 ns per instruction) versus ideal variable-period clock...
- part6.md:582 (0.09, Looking Ahead: The Multicycle Solution): Fixed versus variable clock on an integer-only single-cycle machine An integer-only single-cycle MIPS processor has...

### L13-28: Example: Fixed-period clock vs. Variable period

Preview: [../../web-content/slides/L13-28.webp](../../web-content/slides/L13-28.webp). Content words: 75. Flags: check.

```text
Example: Fixed-period clock vs. Variable period
clock in a single-cycle implementation
Consider a machine with an additional floating point unit. Assume functional unit
delays as follows
- Memory: 2 ns., ALU and adders: 2 ns., FPU add: 8 ns., FPU multiply: 16 ns., register file access
(read or write): 1 ns.
- Multiplexors, control unit, PC accesses, sign extension, wires: no delay
Assume instruction mix as follows
- All loads take same time and comprise 31%
- All stores take same time and comprise 21%
- R-format instructions comprise 27%
- Branches comprise 5%
- Jumps comprise 2%
- FP adds and subtracts take the same time and totally comprise 7%
- FP multiply and divides take the same time and totally comprise 7%
Compare the performance of
(a) A single-cycle implementation using a fixed-period clock
(b) One using a variable-period clock where each instruction executes in one clock cycle
that is only as long as it needs to be (not really practical but pretend it's possible!)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:504: Slides 28 and 29 quantify how severely a slow floating-point (FP) instruction drags down a fixed-period single-cycle machine. Assume an extended single-cycle machine with an FPU and the following...
- part6.md:580: Fixed versus variable clock on an integer-only single-cycle machine An integer-only single-cycle MIPS processor has these delays: Memory 200 ps , ALU and adders 100 ps , Register File (read or...
- part6.md:619: Impact of speeding up the FPU multiplier on fixed vs variable clocks Return to the Slide 28 machine (corrected baseline: fixed clock 20 ns , variable average 8.10 ns ). An engineer redesigns the...

Best unmarked candidates:

- part6.md:562 (0.77, Fixed-Period versus Variable-Period...): l13-fixed-vs-variable Fixed-period single-cycle clock (20 ns per instruction) versus ideal variable-period clock...
- part6.md:516 (0.72, Fixed-Period versus Variable-Period...): Comparing fixed-period and variable-period single-cycle clocks (Slides 28 and 29) Given. The functional unit delays...

### L13-29: Solution

Preview: [../../web-content/slides/L13-29.webp](../../web-content/slides/L13-29.webp). Content words: 48.

```text
Solution
Instruction Instr. Register ALU Data Register FPU FPU Total
class mem. read oper. mem. write add/ mul/ time
sub div ns.
Load word 2 1 2 2 1 8
Store word 2 1 2 2 7
R-format 2 1 2 0 1 6
Branch 2 1 2 5
Jump 2 2
FP mul/div 2 1 1 16 20
FP add/sub 2 1 1 8 12
Clock period for fixed-period clock = longest instruction time = 20 ns.
Average clock period for variable-period clock =
8 × 31% +7 × 21% + 6 × 27% + 5 × 5% + 2 × 2% + 20 × 7% + 12 × 7% = 7.0 ns.
Therefore, performancevar-period /performancefixed-period = 20/7 = 2.9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:514: Comparing fixed-period and variable-period single-cycle clocks (Slides 28 and 29) Given. The functional unit delays and instruction mix on Slide 28 : loads 31 % , stores 21 % , R-format 27 % ,...
- part6.md:580: Fixed versus variable clock on an integer-only single-cycle machine An integer-only single-cycle MIPS processor has these delays: Memory 200 ps , ALU and adders 100 ps , Register File (read or...
- part6.md:619: Impact of speeding up the FPU multiplier on fixed vs variable clocks Return to the Slide 28 machine (corrected baseline: fixed clock 20 ns , variable average 8.10 ns ). An engineer redesigns the...

Best unmarked candidates:

- part6.md:660 (0.54, Quick Revision: Single Cycle Control...): ALU Control, Main Control, Jump, PLA, and Single-Cycle Timing Topic Key rule or value Where :- :- :- 3-bit ALU...
- part6.md:506 (0.09, Fixed-Period versus Variable-Period...): Slides 28 and 29 quantify how severely a slow floating-point (FP) instruction drags down a fixed-period single-cycle...

### L13-30: Fixing the problem with single-cycle designs

Preview: [../../web-content/slides/L13-30.webp](../../web-content/slides/L13-30.webp). Content words: 35. Flags: check.

```text
Fixing the problem with single-cycle designs
One solution: a variable-period clock with different cycle times for
each instruction class
- Infeasible, as implementing a variable-speed clock is technically difficult
Another solution:
- Use a smaller cycle time…
- …have different instructions take different numbers of cycle by breaking
instructions into steps and fitting each step into one cycle
- Feasible: multicyle approach!
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part6.md:570: Slide 30 asks how to fix the single-cycle bottleneck without building an impractical variable-speed clock (which is technically infeasible in real synchronous silicon):
- part6.md:619: Impact of speeding up the FPU multiplier on fixed vs variable clocks Return to the Slide 28 machine (corrected baseline: fixed clock 20 ns , variable average 8.10 ns ). An engineer redesigns the...

Best unmarked candidates:

- part6.md:499 (0.14, Single-Cycle Performance Problems:...): Every single-cycle design executes one instruction per cycle, so its Cycles Per Instruction (CPI) equals 1 ( Slide...
- part6.md:562 (0.09, Fixed-Period versus Variable-Period...): l13-fixed-vs-variable Fixed-period single-cycle clock (20 ns per instruction) versus ideal variable-period clock...

### L13-31: Thank You!

Preview: [../../web-content/slides/L13-31.webp](../../web-content/slides/L13-31.webp). Content words: 9. Flags: skipped.

```text
Thank You!
31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part6.md:196 (0.01, Adding Control Signals to the Datapath): Slide 9 then wires the Main Control block directly to Instruction 31:26 and connects its outputs across the entire...
- part6.md:178 (0.01, Main Control Unit, Truth Table, and...): Every control decision in the single-cycle processor starts from the 32-bit instruction fetched from Instruction...

### L14-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L14-1.webp](../../web-content/slides/L14-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part7.md:1: In Single Cycle Datapath Implementation , every instruction finishes in one long clock cycle whose period must fit the slowest instruction ( lw ), and separate memories and adders are duplicated...

Best unmarked candidates:

- part7.md:31 (0.01, Sharing Functional Units and Adding...): shows this high-level architecture from Slide 4 .
- part7.md:503 (0.00, Control Signals Asserted in Every Step): - Step 3 ( EX , Branch beq , Slide 29 ): ALUSrcA = 1 , ALUSrcB = 00 , ALUOp = 01 to subtract A - B , PCWriteCond = 1...

### L14-2: Today's Agenda

Preview: [../../web-content/slides/L14-2.webp](../../web-content/slides/L14-2.webp). Content words: 14. Flags: check.

```text
Today's Agenda
Multicycle Datapath Design for MIPS Instructions
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:5: Slide 2 frames the chapter's goal: building a multicycle datapath for core instructions of the MIPS instruction set , namely lw , sw , R-type arithmetic/logic, beq and j . Rather than running a...

Best unmarked candidates:

- part7.md:440 (0.04, Complete Multicycle Datapath with...): l14-datapath-control-1 Multicycle datapath with Control I from Slide 23: basic datapath control signals and the ALU...
- part7.md:450 (0.04, Complete Multicycle Datapath with...): Slide 24 finishes the complete multicycle MIPS datapath by adding three pieces for beq and j :

### L14-3: Multicycle Approach

Preview: [../../web-content/slides/L14-3.webp](../../web-content/slides/L14-3.webp). Content words: 52.

```text
Multicycle Approach
Break up the instructions into steps
- Each step takes one clock cycle
- Balance the amount of work to be done in each step/cycle so that they are
about equal
- Restrict each cycle to use at most once each major functional unit so that such
units do not have to be replicated
- Functional units can be shared between different cycles within one instruction
Between steps/cycles
- At the end of one cycle store data to be used in later cycles of the same
instruction
Need to introduce additional internal (programmer-invisible) registers for this
purpose
- Data to be used in later instructions are stored in programmer-visible state
elements: the register file, PC, memory
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:9: Slide 3 lays down four rules for the multicycle approach:

Best unmarked candidates:

- part7.md:7 (0.19, The Multicycle Approach and Core...): Slide 2 frames the chapter's goal: building a multicycle datapath for core instructions of the MIPS instruction set...
- part7.md:41 (0.16, Sharing Functional Units and Adding...): Reuse major units across cycles, isolate steps with internal registers One instruction never needs instruction...

### L14-4: Multicycle Approach PCSrc

Preview: [../../web-content/slides/L14-4.webp](../../web-content/slides/L14-4.webp). Content words: 49. Flags: check.

```text
Multicycle Approach PCSrc
M
Add u
x
4 Add ALU
result
Shift
left 2
Registers
Read 3 ALU operation
MemWrite
Read register 1 ALUSrc
PC Read
address Read data 1 MemtoReg
register 2 Zero
Instruction ALU ALU
Write Read Address Read
register M result data
data 2 u M
Instruction u
Multicyle vs. Singlecycle -Datapaths memory Write
data
x Data
Write memory
x
- Single memory for data and instructions RegWrite
16 32
data
- Single ALU, no extra adders Sign
extend MemRead
- Extra registers to hold data between clock
cycles Single-cycle datapath
Instruction
register
Data
PC Address
A
Register #
Instruction
Memory or data Registers ALU ALUOut
Memory Register #
data B
Data register Register #
Multicycle datapath (high-level view)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:23: Slide 4 contrasts the single-cycle datapath against the high-level multicycle datapath on three structural changes:

Best unmarked candidates:

- part7.md:7 (0.15, The Multicycle Approach and Core...): Slide 2 frames the chapter's goal: building a multicycle datapath for core instructions of the MIPS instruction set...
- part7.md:11 (0.13, Sharing Functional Units and Adding...): Slide 3 lays down four rules for the multicycle approach:

### L14-5: Multicycle Datapath

Preview: [../../web-content/slides/L14-5.webp](../../web-content/slides/L14-5.webp). Content words: 45.

```text
Multicycle Datapath
PC 0 0
M Instruction Read
[25- 21] register 1 M
u Address u
x Read x
Instruction Read A
1 Memory Zero
[20- 16] register 2 data 1 1
0 ALU ALU ALUOut
MemData Registers
Instruction M Write result
Read
[15- 0] Instruction u register data 2 B 0
Write [15- 11] x
Instruction Write 4 1 M
data 1 u
register data 2 x
Instruction 0 3
[15- 0] M
u
x
Memory 1
data 16 32
Sign Shift
register
extend left 2
Basic multicycle MIPS datapath handles R-type instructions and load/stores:
new internal register in red ovals, new multiplexors in blue ovals
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:45: When one memory and one ALU serve multiple purposes in different cycles, we must add multiplexors at their inputs to select which source drives them during each cycle. Slide 5 draws the basic...
- part7.md:63: Why IR needs IRWrite while A, B, MDR and ALUOut do not On the multicycle datapath in , IR has an explicit write-enable control signal ( IRWrite ), whereas A , B , MDR and ALUOut are written...

Best unmarked candidates:

- part7.md:525 (0.53, Control Signals Asserted in Every Step): Watch carefully for one mux-label erratum on Slide 33 and Slide 34 : on Slides 5, 23, 24 and 25 to 32, the MemtoReg...
- part7.md:675 (0.16, Quick Revision: Multicycle Datapath...): Term Also written as Defined at Card text :- :- :- :- multicycle datapath l14-multicycle-approach Processor datapath...

### L14-6: Breaking instructions into steps

Preview: [../../web-content/slides/L14-6.webp](../../web-content/slides/L14-6.webp). Content words: 36.

```text
Breaking instructions into steps
We break instructions into the following potential execution
steps - not all instructions require all the steps - each step
takes one clock cycle
1. Instruction fetch and PC increment (IF)
2. Instruction decode and register fetch (ID)
3. Execution, memory address computation, or branch completion (EX)
4. Memory access or R-type instruction completion (MEM)
5. Memory read completion (WB)
Each MIPS instruction takes from 3 - 5 cycles (steps)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:98: Slide 6 breaks MIPS instruction execution into five potential steps, each lasting one clock cycle:

Best unmarked candidates:

- part7.md:174 (0.57, Steps 3, 4 and 5: Branching by...): l14-five-steps-timeline The five multicycle execution steps (IF, ID, EX, MEM, WB) from Slides 6 to 12 showing why...
- part7.md:164 (0.10, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...

### L14-7: Step 1: Instruction Fetch & PC

Preview: [../../web-content/slides/L14-7.webp](../../web-content/slides/L14-7.webp). Content words: 24. Flags: check.

```text
Step 1: Instruction Fetch & PC
Increment (IF)
Use PC to get instruction and put it in the instruction register (IR).
Increment the PC by 4 and put the result back in the PC.
Can be described succinctly using RTL (Register-Transfer Language):
IR = Memory[PC];
PC = PC + 4;
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:110: Because the processor has not decoded the opcode yet during Cycles 1 and 2, Steps 1 and 2 are identical for every MIPS instruction .

Best unmarked candidates:

- part7.md:102 (0.19, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...
- part7.md:108 (0.16, The Five Execution Steps per...): Crucially, not every instruction uses all five steps: each MIPS instruction takes 3, 4 or 5 clock cycles ( beq and j...

### L14-8: Step 2: Instruction Decode and Register

Preview: [../../web-content/slides/L14-8.webp](../../web-content/slides/L14-8.webp). Content words: 34.

```text
Step 2: Instruction Decode and Register
Fetch (ID)
Read registers rs and rt in case we need them.
Compute the branch address in case the instruction is a branch.
RTL:
A = Reg[IR[25-21]];
B = Reg[IR[20-16]];
ALUOut = PC + (sign-extend(IR[15-0]) << 2);
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:121: In Step 2 ( ID , Slide 8 ) , the control unit decodes the opcode in IR 31:26 . While decoding happens, the datapath performs two speculative tasks in parallel. It reads source registers rs and rt...
- part7.md:398: Speculative branch target calculation in Step 2 (ID) In Step 2 ( ID , Slide 8 ), the datapath computes ALUOut = PC + (sign-extend(IR 15:0 ) << 2) before knowing whether the instruction is a...

Best unmarked candidates:

- part7.md:202 (0.69, Active Datapath Walkthrough: Steps 1...): In Step 2 ( ID , Slide 14 ) , IR drives rs and rt into Registers to latch A and B , while PC (already PC + 4 ) and...
- part7.md:102 (0.20, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...

### L14-9: Step 3: Execution, Address Computation or

Preview: [../../web-content/slides/L14-9.webp](../../web-content/slides/L14-9.webp). Content words: 35.

```text
Step 3: Execution, Address Computation or
Branch Completion (EX)
ALU performs one of four functions depending on
instruction type
- Memory reference:
ALUOut = A + sign-extend(IR[15-0])
- R-type:
ALUOut = A op B
- Branch (instruction completes):
if (A==B) PC = ALUOut
- Jump (instruction completes):
PC = PC[31-28] || (IR(25-0) << 2)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:133: Once Step 2 decodes the opcode, Step 3 ( EX , Slide 9 ) splits into four instruction-class paths:

Best unmarked candidates:

- part7.md:102 (0.16, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...
- part7.md:164 (0.15, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...

### L14-10: Step 4: Memory access or R-type Instruction

Preview: [../../web-content/slides/L14-10.webp](../../web-content/slides/L14-10.webp). Content words: 25. Flags: check.

```text
Step 4: Memory access or R-type Instruction
Completion (MEM)
Again depending on instruction type:
Loads and stores access memory
- load
MDR = Memory[ALUOut];
- store (instruction completes)
Memory[ALUOut] = B;
R-type (instructions completes)
Reg[IR[15-11]] = ALUOut;
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:142: Step 4 ( MEM , Slide 10 ) is reached only by loads, stores and R-type instructions:
- part7.md:321: Full step-by-step RTL trace for lw followed by sw Initially, PC = 0x00400000 , register s0 = 0x10010000 , and memory word Memory 0x10010008 holds 0x0000002A ( 42 ). The processor executes: 1. lw...

Best unmarked candidates:

- part7.md:102 (0.17, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...
- part7.md:262 (0.15, Active Datapath Walkthrough: Steps 1...): Slide 21 traces Step 4 for R-type completion ( Reg IR 15:11 = ALUOut ), finishing R-type in 4 cycles.

### L14-11: Step 5: Memory Read Completion (WB)

Preview: [../../web-content/slides/L14-11.webp](../../web-content/slides/L14-11.webp). Content words: 38. Flags: check.

```text
Step 5: Memory Read Completion (WB)
Again depending on instruction type:
Load writes back (instruction completes)
Reg[IR[20-16]]= MDR;
Can we eliminate the Step 5 by performing following for loads in Step 4.
It will remove the MDR also.
Reg[IR[20-16]]= Memory[ALUOut];
The design restriction is to allow each step to contain at most one ALU
operation, or one register access, or one memory access.
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:150: Step 5 ( WB , Slide 11 ) is reached only by lw (completes in 5 cycles):
- part7.md:362: Evaluating whether to merge Steps 4 and 5 of lw Suppose memory access takes 200 ps , ALU operation takes 200 ps , and register-file read or write takes 100 ps . A student proposes removing MDR and...

Best unmarked candidates:

- part7.md:125 (0.13, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);
- part7.md:102 (0.12, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...

### L14-12: Summary of Instruction Execution

Preview: [../../web-content/slides/L14-12.webp](../../web-content/slides/L14-12.webp). Content words: 50. Flags: check.

```text
Summary of Instruction Execution
Step Action for R-type Action for memory-reference Action for Action for
Step name instructions instructions branches jumps
Instruction fetch IR = Memory[PC]
1: IF PC = PC + 4
Instruction A = Reg [IR[25-21]]
2: ID decode/register fetch B = Reg [IR[20-16]]
ALUOut = PC + (sign-extend (IR[15-0]) << 2)
Execution, address ALUOut = A op B ALUOut = A + sign-extend if (A ==B) then PC = PC [31-28] II
3: EX computation, branch/ (IR[15-0]) PC = ALUOut (IR[25-0]<<2)
jump completion
Memory access or R-type Reg [IR[15-11]] = Load: MDR = Memory[ALUOut]
4: MEM completion ALUOut or
Store: Memory [ALUOut] = B
5: WB Memory read completion Load: Reg[IR[20-16]] = MDR
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:160: Slide 12 collects all five steps and all four instruction classes into one master RTL table:
- part7.md:280: Counting multicycle clock cycles and CPI for a 5-instruction loop Consider a five-instruction MIPS sequence running on the multicycle datapath: 1. lw t0, 0( s0) 2. add t1, t0, s1 3. sw t1, 4( s0)...

Best unmarked candidates:

- part7.md:333 (0.55, Active Datapath Walkthrough: Steps 1...): Given. Initial PC = 0x00400000 , s0 = 0x10010000 , Memory 0x10010008 = 0x0000002A . Two sequential instructions: lw...
- part7.md:125 (0.27, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-13: Multicycle Execution Step (1):

Preview: [../../web-content/slides/L14-13.webp](../../web-content/slides/L14-13.webp). Content words: 15. Flags: check.

```text
Multicycle Execution Step (1):
Instruction Fetch
IR = Memory[PC];
PC = PC + 4;
PC + 4
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:186: Slides 13 to 22 trace the active wires on the datapath for every single step and instruction class.

Best unmarked candidates:

- part7.md:116 (0.36, Steps 1 and 2: Shared Fetch and Decode): IR = Memory PC ; PC = PC + 4;
- part7.md:174 (0.20, Steps 3, 4 and 5: Branching by...): l14-five-steps-timeline The five multicycle execution steps (IF, ID, EX, MEM, WB) from Slides 6 to 12 showing why...

### L14-14: Multicycle Execution Step (2):

Preview: [../../web-content/slides/L14-14.webp](../../web-content/slides/L14-14.webp). Content words: 29.

```text
Multicycle Execution Step (2):
Instruction Decode & Register Fetch
A = Reg[IR[25-21]]; (A = Reg[rs])
B = Reg[IR[20-15]]; (B = Reg[rt])
ALUOut = (PC + sign-extend(IR[15-0]) << 2)
Branch
Reg[rs]
Target
Address
PC + 4
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:200: In Step 2 ( ID , Slide 14 ) , IR drives rs and rt into Registers to latch A and B , while PC (already PC + 4 ) and sign-extend(IR 15:0 ) << 2 feed the ALU to latch the speculative branch target in...

Best unmarked candidates:

- part7.md:491 (0.57, Control Signals Asserted in Every Step): - Step 2 ( ID , Slide 26 ): ALUSrcA = 0 , ALUSrcB = 11 , ALUOp = 00 ( add ). All write enables ( PCWrite ,...
- part7.md:125 (0.40, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-15: Multicycle Execution Step (3):

Preview: [../../web-content/slides/L14-15.webp](../../web-content/slides/L14-15.webp). Content words: 24. Flags: check.

```text
Multicycle Execution Step (3):
Memory Reference Instructions
ALUOut = A + sign-extend(IR[15-0]);
Reg[rs] Mem.
Address
PC + 4
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:212: In Step 3 ( EX ) , Slide 15 highlights memory-reference address calculation ( ALUOut = A + sign-extend(IR 15:0 ) ).

Best unmarked candidates:

- part7.md:220 (0.62, Active Datapath Walkthrough: Steps 1...): l14-step3-mem-rtype Active paths in Step 3 (Execution) for memory-reference address calculation (left, Slides 15 and...
- part7.md:125 (0.21, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-16: Multicycle Execution Step (3):

Preview: [../../web-content/slides/L14-16.webp](../../web-content/slides/L14-16.webp). Content words: 20. Flags: check.

```text
Multicycle Execution Step (3):
ALU Instruction (R-Type)
ALUOut = A op B
Reg[rs]
R-Type
Result
PC + 4
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:216: Slide 16 highlights R-type ALU execution ( ALUOut = A op B ). places both Step 3 ALU paths side by side.

Best unmarked candidates:

- part7.md:164 (0.18, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...
- part7.md:174 (0.17, Steps 3, 4 and 5: Branching by...): l14-five-steps-timeline The five multicycle execution steps (IF, ID, EX, MEM, WB) from Slides 6 to 12 showing why...

### L14-17: Multicycle Execution Step (3):

Preview: [../../web-content/slides/L14-17.webp](../../web-content/slides/L14-17.webp). Content words: 15. Flags: check.

```text
Multicycle Execution Step (3):
Branch Instructions
if (A == B) PC = ALUOut;
Branch
Reg[rs]
Target
Address
Branch
Target
Address
Reg[rt]
BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:228: Slide 17 highlights Step 3 for conditional branch beq : A and B enter the ALU for subtraction ( A - B ), and when Zero = 1 , the precomputed branch target already sitting in ALUOut overwrites PC .

Best unmarked candidates:

- part7.md:236 (0.59, Active Datapath Walkthrough: Steps 1...): l14-step3-branch-jump Active paths in Step 3 (Completion) for conditional branch beq (left, Slides 17 and 29) and...
- part7.md:164 (0.18, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...

### L14-18: Multicycle Execution Step (3):

Preview: [../../web-content/slides/L14-18.webp](../../web-content/slides/L14-18.webp). Content words: 24. Flags: check.

```text
Multicycle Execution Step (3):
Jump Instruction
PC = PC[31-28] concat (IR[25-0] << 2)
Branch
Reg[rs]
Target
Address
Jump
Address
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:232: Slide 18 highlights Step 3 for unconditional jump j : IR 25:0 shifts left by 2 to form 28 bits, concatenates with PC 31:28 (from PC + 4 ), and writes straight into PC without using the ALU....

Best unmarked candidates:

- part7.md:164 (0.18, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...
- part7.md:137 (0.16, Steps 3, 4 and 5: Branching by...): - Memory reference ( lw , sw ): compute the byte address into ALUOut : ALUOut = A + sign-extend(IR 15:0 ); - R-type...

### L14-19: Multicycle Execution Step (4):

Preview: [../../web-content/slides/L14-19.webp](../../web-content/slides/L14-19.webp). Content words: 23. Flags: check.

```text
Multicycle Execution Step (4):
Memory Access - Read (lw)
MDR = Memory[ALUOut];
Reg[rs] Mem.
Address
PC + 4
Mem. Reg[rt]
Data
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:244: In Step 4 ( MEM ) , Slide 19 traces memory read for lw ( MDR = Memory ALUOut ).

Best unmarked candidates:

- part7.md:252 (0.64, Active Datapath Walkthrough: Steps 1...): l14-step4-lw-sw Active paths in Step 4 (Memory Access) for load read lw (left, Slides 19 and 31) and store write sw...
- part7.md:164 (0.19, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...

### L14-20: Multicycle Execution Step (4):

Preview: [../../web-content/slides/L14-20.webp](../../web-content/slides/L14-20.webp). Content words: 19. Flags: check.

```text
Multicycle Execution Step (4):
Memory Access - Write (sw)
Memory[ALUOut] = B;
Reg[rs]
PC + 4
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:248: Slide 20 traces memory write for sw ( Memory ALUOut = B ), which completes sw in 4 cycles. shows both memory-access paths.

Best unmarked candidates:

- part7.md:164 (0.21, Steps 3, 4 and 5: Branching by...): Step Step name R-type Memory reference ( lw / sw ) Branch ( beq ) Jump ( j ) :- :- :- :- :- :- 1 ( IF ) Instruction...
- part7.md:174 (0.18, Steps 3, 4 and 5: Branching by...): l14-five-steps-timeline The five multicycle execution steps (IF, ID, EX, MEM, WB) from Slides 6 to 12 showing why...

### L14-21: Multicycle Execution Step (4):

Preview: [../../web-content/slides/L14-21.webp](../../web-content/slides/L14-21.webp). Content words: 22. Flags: check.

```text
Multicycle Execution Step (4):
ALU Instruction (R-Type)
Reg[IR[15:11]] = ALUOUT
Reg[rs]
R-Type
Result
PC + 4
Reg[rt]
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:260: Slide 21 traces Step 4 for R-type completion ( Reg IR 15:11 = ALUOut ), finishing R-type in 4 cycles.

Best unmarked candidates:

- part7.md:268 (0.59, Active Datapath Walkthrough: Steps 1...): l14-step45-wb Register write-back paths: R-type completion in Step 4 (left, Slides 21 and 33) and lw write-back in...
- part7.md:125 (0.20, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-22: Multicycle Execution Step (5):

Preview: [../../web-content/slides/L14-22.webp](../../web-content/slides/L14-22.webp). Content words: 25. Flags: check.

```text
Multicycle Execution Step (5):
Memory Read Completion (lw)
Reg[IR[20-16]] = MDR;
Reg[rs]
Mem.
Address
PC + 4
Mem. Reg[rt]
Data
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:264: Finally, Slide 22 traces Step 5 ( WB ) for lw write-back ( Reg IR 20:16 = MDR ), completing lw in 5 cycles. places both register write-back paths side by side.

Best unmarked candidates:

- part7.md:154 (0.27, Steps 3, 4 and 5: Branching by...): Reg IR 20:16 = MDR;
- part7.md:125 (0.20, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-23: Multicycle Datapath with Control - I

Preview: [../../web-content/slides/L14-23.webp](../../web-content/slides/L14-23.webp). Content words: 16. Flags: check.

```text
Multicycle Datapath with Control - I
… with control lines and
the ALU control block
added -not all control
lines are shown
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:432: Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an instruction. The finite-state machine that generates them belongs to the next chapter...
- part7.md:436: Slide 23 adds the first group of control lines and the ALU control block, which takes ALUOp and IR 5:0 . These lines are IorD , MemRead , MemWrite , IRWrite , RegDst , RegWrite , MemtoReg ,...

Best unmarked candidates:

- part7.md:456 (0.22, Complete Multicycle Datapath with...): draws the complete controlled datapath from Slide 24 .
- part7.md:450 (0.21, Complete Multicycle Datapath with...): Slide 24 finishes the complete multicycle MIPS datapath by adding three pieces for beq and j :

### L14-24: Multicycle Datapath with Control IINew gates

Preview: [../../web-content/slides/L14-24.webp](../../web-content/slides/L14-24.webp). Content words: 61. Flags: check.

```text
Multicycle Datapath with Control IINew gates
For the jump address New multiplexor
PCWriteCond PCSource
PCWrite ALUOp
IorD Outputs
ALUSrcB
MemRead
ALUSrcA
MemWrite Control
MemtoReg RegWrite
Op RegDst
IRWrite [5- 0]
0
M
Jump 1 u
Instruction [25- 0] 26 28 address [31-0] x
Shift
left 2 2
Instruction
[31-26]
PC 0 PC [31-28]
0
M Instruction Read
[25- 21] register 1 M
u Address u
x Read x
Instruction Read A Zero
1 Memory
[20- 16] register 2 data 1 1
0 ALU ALU ALUOut
MemData Registers
Instruction M Write result
Read B
[15- 0] Instruction u register data 2 0
Write Instruction [15- 11] x 1 M
Write 4
data register 1 u
data 2 x
Instruction 0 3
[15- 0] M
u
x
Memory 1
data 16 32 ALU
Sign Shift
register control
extend left 2
Instruction [5- 0]
Complete multicycle MIPS datapath (with branch and jump capability)
and showing the main control block and all control lines
BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:448: Slide 24 finishes the complete multicycle MIPS datapath by adding three pieces for beq and j :

Best unmarked candidates:

- part7.md:562 (0.57, Control Signals Asserted in Every Step): Given. Canonical Slide 24 multicycle datapath ( MemtoReg = 0 selects ALUOut , MemtoReg = 1 selects MDR ). Find. All...
- part7.md:555 (0.56, Control Signals Asserted in Every Step): Setting all multicycle control signals for two specific steps Using the canonical Slide 24 multicycle datapath ( ),...

### L14-25: Multicycle Control Step (1): Fetch

Preview: [../../web-content/slides/L14-25.webp](../../web-content/slides/L14-25.webp). Content words: 56. Flags: check.

```text
Multicycle Control Step (1): Fetch
IR = Memory[PC];
PC = PC + 4;
1
IRWrite
I Instruction I jmpaddr 28 32
1 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
2
0 0 32 5 5
0
MUX
1 RegDst
0 M
IorD 1U
PC
5 X ALUSrcA 010
Operation 0
X
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U
0X
WD ALU 0
ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X RegWrite
3
1 0 E
X ALUSrcB
immediate 16 32
T <<2 1
N
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:483: Slides 25 through 34 step through the exact control signal values for all 10 execution sub-steps. Remember one vital rule for don't-cares ( X ): any write-enable signal ( PCWrite , PCWriteCond ,...

Best unmarked candidates:

- part7.md:116 (0.14, Steps 1 and 2: Shared Fetch and Decode): IR = Memory PC ; PC = PC + 4;
- part7.md:555 (0.10, Control Signals Asserted in Every Step): Setting all multicycle control signals for two specific steps Using the canonical Slide 24 multicycle datapath ( ),...

### L14-26: Multicycle Control Step (2):

Preview: [../../web-content/slides/L14-26.webp](../../web-content/slides/L14-26.webp). Content words: 64. Flags: check.

```text
Multicycle Control Step (2):
Instruction Decode & Register Fetch
A = Reg[IR[25-21]]; (A = Reg[rs])
B = Reg[IR[20-15]]; (B = Reg[rt])
ALUOut = (PC + sign-extend(IR[15-0]) << 2);
0IRWrite
I Instruction I jmpaddr 28 32
0 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
X 0 1 RegDst 0 2
IorD 0 32 5 5 MUX
5 X ALUSrcA 010 1U
M
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U WD ALU X
0X ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
X 2X
3
RegWrite
0 0 E
X ALUSrcB
immediate 16 32
T <<2 3
N
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:489: - Step 2 ( ID , Slide 26 ): ALUSrcA = 0 , ALUSrcB = 11 , ALUOp = 00 ( add ). All write enables ( PCWrite , PCWriteCond , MemWrite , IRWrite , RegWrite ) and MemRead are 0 . Slide 26 repeats Slide...

Best unmarked candidates:

- part7.md:202 (0.62, Active Datapath Walkthrough: Steps 1...): In Step 2 ( ID , Slide 14 ) , IR drives rs and rt into Registers to latch A and B , while PC (already PC + 4 ) and...
- part7.md:125 (0.22, Steps 1 and 2: Shared Fetch and Decode): A = Reg IR 25:21 ; B = Reg IR 20:16 ; ALUOut = PC + (sign-extend(IR 15:0 ) << 2);

### L14-27: Multicycle Control Step (3):

Preview: [../../web-content/slides/L14-27.webp](../../web-content/slides/L14-27.webp). Content words: 61. Flags: check.

```text
Multicycle Control Step (3):
Memory Reference Instructions
ALUOut = A + sign-extend(IR[15-0]);
0
IRWrite
I Instruction I jmpaddr 28 32
0
PCWr*
R
rs rt
5
rd
I[25:0] <<2 CONCAT
2
X 32 5 5
0
MUX
1 RegDst
1 M
IorD 0 5 X ALUSrcA 010 1U
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U
0X
WD ALU
ALU
X
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X RegWrite
3
0 0 EX 32 ALUSrcB
immediate 16
T <<2 2
N
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:493: - Step 3 ( EX , Memory reference lw / sw , Slide 27 ): ALUSrcA = 1 , ALUSrcB = 10 , and ALUOp = 00 for add . All write enables and MemRead are 0 .
- part7.md:553: Setting all multicycle control signals for two specific steps Using the canonical Slide 24 multicycle datapath ( ), specify every control signal ( PCWrite , PCWriteCond , IorD , MemRead , MemWrite...

Best unmarked candidates:

- part7.md:434 (0.12, Multicycle Control Signals Across...): Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an...
- part7.md:438 (0.11, Complete Multicycle Datapath with...): Slide 23 adds the first group of control lines and the ALU control block, which takes ALUOp and IR 5:0 . These lines...

### L14-28: Multicycle Control Step (3):

Preview: [../../web-content/slides/L14-28.webp](../../web-content/slides/L14-28.webp). Content words: 56. Flags: check.

```text
Multicycle Control Step (3):
ALU Instruction (R-Type)
ALUOut = A op B;
0
IRWrite
I Instruction I jmpaddr 28 32
0 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
X 32
0 1 RegDst 1 2
IorD 0 5 5 MUX
5 X ALUSrcA ??? 1U
M
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U
0X
WD ALU X
ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X 3
RegWrite
0 0 E
X ALUSrcB
immediate 16 32
T
N
<<2 0
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:497: - Step 3 ( EX , R-type, Slide 28 ): ALUSrcA = 1 , ALUSrcB = 00 , and ALUOp = 10 so ALU control decodes funct bits IR 5:0 . All write enables and MemRead are 0 .

Best unmarked candidates:

- part7.md:434 (0.12, Multicycle Control Signals Across...): Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an...
- part7.md:555 (0.12, Control Signals Asserted in Every Step): Setting all multicycle control signals for two specific steps Using the canonical Slide 24 multicycle datapath ( ),...

### L14-29: Multicycle Control Step (3):

Preview: [../../web-content/slides/L14-29.webp](../../web-content/slides/L14-29.webp). Content words: 56. Flags: check.

```text
Multicycle Control Step (3):
Branch Instructions
if (A == B) PC = ALUOut;
0
IRWrite
1 if I Instruction I jmpaddr 28 32
Zero=1 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
X 32
0 1 RegDst 1 2
IorD 0 5 5 MUX
5 X ALUSrcA 011 1U
M
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U
0X
WD ALU 1
ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X 3
RegWrite
0 0 E
X ALUSrcB
immediate 16 32
T
N
<<2 0
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:501: - Step 3 ( EX , Branch beq , Slide 29 ): ALUSrcA = 1 , ALUSrcB = 00 , ALUOp = 01 to subtract A - B , PCWriteCond = 1 , PCSource = 01 and PCWrite = 0 . Note an erratum in Slide 29 's hidden control...
- part7.md:588: Tracing PC write-enable gating and PCSource across four cases Evaluate PCWr = PCWrite + ( PCWriteCond Zero ) and the value written into PC from for each case (assume PC = 0x00400010 before Step 1,...

Best unmarked candidates:

- part7.md:434 (0.12, Multicycle Control Signals Across...): Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an...
- part7.md:555 (0.12, Control Signals Asserted in Every Step): Setting all multicycle control signals for two specific steps Using the canonical Slide 24 multicycle datapath ( ),...

### L14-30: Multicycle Execution Step (3):

Preview: [../../web-content/slides/L14-30.webp](../../web-content/slides/L14-30.webp). Content words: 58. Flags: check.

```text
Multicycle Execution Step (3):
Jump Instruction
PC = PC[31-28] concat (IR[25-0] << 2);
0
IRWrite
I Instruction I jmpaddr 28 32
1
PCWr*
R
rs rt
5
rd
I[25:0] <<2 CONCAT
X 32 5 5
0
MUX
1 RegDst
X
2
M
IorD 0 5 X ALUSrcA XXX 1U
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory U WD ALU 2
RD R 0X ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X RegWrite
3
0 0 EX ALUSrcB
immediate 16 32
T <<2 X
N
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:505: - Step 3 ( EX , Jump j , Slide 30 ): PCWrite = 1 , PCSource = 10 ; ALU inputs ( ALUSrcA , ALUSrcB , ALUOp ) are all don't-cares ( X ) because the jump address bypasses the ALU.

Best unmarked candidates:

- part7.md:137 (0.12, Steps 3, 4 and 5: Branching by...): - Memory reference ( lw , sw ): compute the byte address into ALUOut : ALUOut = A + sign-extend(IR 15:0 ); - R-type...
- part7.md:102 (0.12, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...

### L14-31: Multicycle Control Step (4):

Preview: [../../web-content/slides/L14-31.webp](../../web-content/slides/L14-31.webp). Content words: 59. Flags: check.

```text
Multicycle Control Step (4):
Memory Access - Read (lw)
MDR = Memory[ALUOut];
IRWrite 0
I Instruction I jmpaddr 28 32
0 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
1 32
0 1 RegDst
X 2
IorD 0 5 5 MUX
5 X ALUSrcA XXX 1U
M
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory
RD R U
0X
WD ALU X
ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X RegWrite
3
1 0 E
X ALUSrcB
immediate 16 32
T
N
<<2 X
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:509: - Step 4 ( MEM , Load lw , Slide 31 ): MemRead = 1 and IorD = 1 ; all write enables are 0 , while MDR latches unconditionally.

Best unmarked candidates:

- part7.md:562 (0.13, Control Signals Asserted in Every Step): Given. Canonical Slide 24 multicycle datapath ( MemtoReg = 0 selects ALUOut , MemtoReg = 1 selects MDR ). Find. All...
- part7.md:434 (0.12, Multicycle Control Signals Across...): Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an...

### L14-32: Multicycle Execution Steps (4)

Preview: [../../web-content/slides/L14-32.webp](../../web-content/slides/L14-32.webp). Content words: 59. Flags: check.

```text
Multicycle Execution Steps (4)
Memory Access - Write (sw)
Memory[ALUOut] = B;
IRWrite 0
I Instruction I jmpaddr 28 32
0
PCWr*
R
rs rt
5
rd
I[25:0] <<2 CONCAT
1 32 5 5
0 1 RegDst
X
2
M
IorD 1 MUX
5 X ALUSrcA XXX 1U
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U
1X
ADDR M Registers RD1 U PCSource
D 1M A 1X Zero
Memory U WD ALU X
RD R 0X ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
X RegWrite
3
0 0 EX ALUSrcB
immediate 16 32
T <<2 X
N
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:513: - Step 4 ( MEM , Store sw , Slide 32 ): MemWrite = 1 , IorD = 1 ; MemRead = 0 and all other write enables are 0 .

Best unmarked candidates:

- part7.md:250 (0.15, Active Datapath Walkthrough: Steps 1...): Slide 20 traces memory write for sw ( Memory ALUOut = B ), which completes sw in 4 cycles. shows both memory-access...
- part7.md:102 (0.13, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...

### L14-33: Multicycle Control Step (4):

Preview: [../../web-content/slides/L14-33.webp](../../web-content/slides/L14-33.webp). Content words: 57. Flags: check.

```text
Multicycle Control Step (4):
ALU Instruction (R-Type)
Reg[Rd] = ALUOut
0
IRWrite
I Instruction I jmpaddr 28 32
0 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
2
X 32 5 5
0
MUX
1 RegDst
X M
IorD
0 5 1 ALUSrcA
XXX
1U
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U ADDR M U PCSource
1X 0M Registers RD1 1X Zero
Memory D A
RD R U
1X
WD ALU
ALU
X
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
1 RegWrite 3
0 1 EX 32 ALUSrcB
immediate 16
T <<2
N X
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:517: - Step 4 ( MEM , R-type completion, Slide 33 ): RegDst = 1 for rd , RegWrite = 1 , and under canonical Slide 24 mux polarity MemtoReg = 0 for ALUOut .

Best unmarked candidates:

- part7.md:525 (0.58, Control Signals Asserted in Every Step): Watch carefully for one mux-label erratum on Slide 33 and Slide 34 : on Slides 5, 23, 24 and 25 to 32, the MemtoReg...
- part7.md:434 (0.12, Multicycle Control Signals Across...): Unlike single-cycle control, a multicycle control unit drives different control values on each cycle of an...

### L14-34: Multicycle Execution Steps (5)

Preview: [../../web-content/slides/L14-34.webp](../../web-content/slides/L14-34.webp). Content words: 61. Flags: check.

```text
Multicycle Execution Steps (5)
Memory Read Completion (lw)
Reg[IR[20-16]] = MDR;
IRWrite 0
I Instruction I jmpaddr 28 32
0 R 5 I[25:0] <<2 CONCAT
PCWr* rs rt rd
X 32
0 1 RegDst
X 2
IorD 0 5 5 MUX
5 0 ALUSrcA XXX 1U
M
X
PC Operation 0
MemWrite RN1 RN2 WN 3
0M 0M
U ADDR M U PCSource
1X
D 0M Registers RD1 A 1X Zero
Memory
RD R U
1X
WD ALU X
ALU
OUT
WD RD2 B 0
MemRead MemtoReg 4 1M
U
2X
0 RegWrite 3
0
immediate 16
1 EX 32 ALUSrcB
T
N
<<2 X
D
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part7.md:521: - Step 5 ( WB , Load completion lw , Slide 34 ): RegDst = 0 for rt , RegWrite = 1 , and under canonical Slide 24 mux polarity MemtoReg = 1 for MDR .
- part7.md:625: Debugging an inverted MemtoReg signal on lw and add A hardware bug inverts the MemtoReg control line on the canonical Slide 24 multicycle datapath ( 0 = ALUOut , 1 = MDR ), so lw Step 5 drives...

Best unmarked candidates:

- part7.md:154 (0.17, Steps 3, 4 and 5: Branching by...): Reg IR 20:16 = MDR;
- part7.md:102 (0.15, The Five Execution Steps per...): 1. Instruction Fetch and PC Increment ( IF ) 2. Instruction Decode and Register Fetch ( ID ) 3. Execution, Memory...

### L14-35: Thank You!

Preview: [../../web-content/slides/L14-35.webp](../../web-content/slides/L14-35.webp). Content words: 9. Flags: skipped.

```text
Thank You!
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part7.md:31 (0.00, Sharing Functional Units and Adding...): shows this high-level architecture from Slide 4 .
- part7.md:499 (0.00, Control Signals Asserted in Every Step): - Step 3 ( EX , R-type, Slide 28 ): ALUSrcA = 1 , ALUSrcB = 00 , and ALUOp = 10 so ALU control decodes funct bits IR...

### L16-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L16-1.webp](../../web-content/slides/L16-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part8.md:1: In a single-cycle processor (see Single-Cycle Control Unit ), control signals stay fixed for an entire instruction. Pure combinational logic decodes the 6-bit opcode directly. In a multicycle...

Best unmarked candidates:

- part8.md:546 (0.01, Exception States 10 and 11): Even a bug-free processor encounters unexpected runtime events. An exception is an unscheduled internal event that...
- part8.md:397 (0.01, ROM versus PLA Realization and Area...): Given. n = 11 inputs (6 opcode, 1 Overflow , 4 state bits), s = 4 state bits, c = 19 control outputs, 4 next-state...

### L16-2: Today's Agenda

Preview: [../../web-content/slides/L16-2.webp](../../web-content/slides/L16-2.webp). Content words: 15.

```text
Today's Agenda
Multicycle Datapath Control
- FSM
- PLA
- Microprogram
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:5: Designing a multicycle control unit splits into two clear phases. First, we specify the cycle-by-cycle sequence of control signals for every instruction class. Second, we implement that...

Best unmarked candidates:

- part8.md:88 (0.05, Complete 10-State FSM and Control II...): l16-complete-fsm Caption: Complete 10-state multicycle control FSM from Slide 10, showing all five execution rows...
- part8.md:439 (0.04, Microinstructions and the 10-Line...): The 10-state MIPS FSM translates one-to-one into the 10-line microprogram table below:

### L16-3: Implementing Control

Preview: [../../web-content/slides/L16-3.webp](../../web-content/slides/L16-3.webp). Content words: 28. Flags: check.

```text
Implementing Control
Value of control signals is dependent upon:
- What instruction is being executed?
- Which step is being performed?
Use the information we have accumulated to specify a
finite state machine
- Specify the finite state machine graphically, or
- Use microprogramming
Implementation is then derived from the specification
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:7: Designing a multicycle control unit splits into two clear phases. First, we specify the cycle-by-cycle sequence of control signals for every instruction class. Second, we implement that...

Best unmarked candidates:

- part8.md:15 (0.08, Specifying Multicycle Control as a...): l16-moore-fsm-model Caption: Finite state machine structure from Slide 4: the next-state logic uses Current state...
- part8.md:13 (0.06, Specifying Multicycle Control as a...): A finite state machine consists of states, a next-state function , and an output function . A clocked current state...

### L16-4: Review: Finite State Machines

Preview: [../../web-content/slides/L16-4.webp](../../web-content/slides/L16-4.webp). Content words: 24. Flags: check.

```text
Review: Finite State Machines
Finite state machines (FSMs):
- A set of states
- Next state function is determined by current state and the input
- Output function is determined by current state and possibly input
Next
state
Next-state
Current state
function
Clock
Inputs
Output
Outputs
function
- We'll use a Moore machine - output based only on current state
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:11: A finite state machine consists of states, a next-state function , and an output function . A clocked current state register stores the active state across clock edges. The next-state function...

Best unmarked candidates:

- part8.md:70 (0.16, R-Type, Branch, and Jump States): Compare the three panels from left to right after leaving State 1. Follow the amber R-type path through two cycles...
- part8.md:9 (0.15, Specifying Multicycle Control as a...): Designing a multicycle control unit splits into two clear phases. First, we specify the cycle-by-cycle sequence of...

### L16-5: FSM Control: High-level View

Preview: [../../web-content/slides/L16-5.webp](../../web-content/slides/L16-5.webp). Content words: 51. Flags: check.

```text
FSM Control: High-level View
Asserted signals
shown inside Instruction decode/
Instruction fetch
state circles 0
Register fetch
Start MemRead 1
ALUSrcA = 0
IorD = 0
IRWrite ALUSrcA = 0
Start ALUSrcB = 01 ALUSrcB = 11
Instruction fetch/decode and register fetch
ALUOp = 00 ALUOp = 00
(Figure 5.37) PCWrite
PCSource = 00
(Op = 'JMP')
Memory access
R-type instructions Branch instruction Jump instruction
instructions
(Figure 5.39) (Figure 5.40) (Figure 5.41)
(Figure 5.38)
Memory reference FSM R-type FSM Branch FSM Jump FSM
(Figure 5.38) (Figure 5.39) (Figure 5.40) (Figure 5.41)
High-level view of FSM control
Instruction fetch and decode steps of every instruction is identical
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:27: Every MIPS instruction begins with the same two clock cycles before the controller branches on the opcode: 1. State 0 (Instruction Fetch, IF): Reads the instruction at Program Counter (PC) from...

Best unmarked candidates:

- part8.md:43 (0.60, Fetch, Decode, and Memory-Reference...): l16-fsm-fetch-mem Caption: Shared fetch and decode states (0 and 1) and the four-state memory-reference FSM fragment...
- part8.md:76 (0.09, Complete 10-State FSM and Control II...): Combining the shared fetch-decode pair with all four class fragments builds the complete 10-state FSM. Each...

### L16-6: FSM Control: Memory Reference

Preview: [../../web-content/slides/L16-6.webp](../../web-content/slides/L16-6.webp). Content words: 34.

```text
FSM Control: Memory Reference
From state 1
(Op = 'LW') or (Op = 'SW')
Memory address computation
2
ALUSrcA = 1
ALUSrcB = 10
ALUOp = 00
(Op = 'LW')
Memory Memory
access access
3 5
MemRead
MemWrite
IorD = 1
IorD = 1
Write-back step
4
RegWrite To state 0
MemtoReg = 1 (Figure 5.37)
RegDst = 0
FSM control for memory-reference
has 4 states
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:33: When Op is lw or sw , the FSM enters the four-state memory-reference subgraph: - State 2 (Memory Address Computation): Computes A + sign extend(IR 15:0 ) into ALUOut by asserting ALUSrcA = 1 ,...

Best unmarked candidates:

- part8.md:559 (0.55, Exception States 10 and 11): > Slide errata (L16-30 and L16-31): Two presentation errors appear in the exception slides and are corrected here: >...
- part8.md:29 (0.16, Fetch, Decode, and Memory-Reference...): Every MIPS instruction begins with the same two clock cycles before the controller branches on the opcode: 1. State...

### L16-7: FSM Control: R-type Instruction

Preview: [../../web-content/slides/L16-7.webp](../../web-content/slides/L16-7.webp). Content words: 26. Flags: check.

```text
FSM Control: R-type Instruction
From state 1
(Op = R-type)
Execution
6
ALUSrcA = 1
ALUSrcB = 00
ALUOp = 10
R-type completion
7
RegDst = 1
RegWrite
MemtoReg = 0
FSM control to implement R-type
instructions has 2 states To state 0
(Figure 5.37)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:51: The remaining three instruction classes branch from State 1 and finish in one or two cycles. - R-type ( add , sub , and , or , slt ): Takes two cycles after decode. State 6 (Execution) asserts...

Best unmarked candidates:

- part8.md:66 (0.61, R-Type, Branch, and Jump States): l16-fsm-rtype-branch-jump Caption: FSM fragments for R-type (States 6 and 7), branch completion (State 8), and jump...
- part8.md:86 (0.12, Complete 10-State FSM and Control II...): All ten states and transitions appear together in .

### L16-8: FSM Control: Branch Instruction

Preview: [../../web-content/slides/L16-8.webp](../../web-content/slides/L16-8.webp). Content words: 79. Flags: check.

```text
FSM Control: Branch Instruction
New gates New multiplexor
For the jump address
PCWriteCond PCSource
PCWrite
IorD Outputs
ALUOp F r o m s ta te 1
ALUSrcB
MemRead
ALUSrcA ( O p = 'B E Q ')
MemWrite Control
MemtoReg RegW rite
IRWrite Op
[5-0]
RegDst B r a n c h c o m p le ti o n
0
M 8
Jump 1u
Instruction [25- 0] 26 28 address[31-0] x
Shift
left 2 2 A L U S rc A = 1
Instruction
[31-26] A L U S rc B = 0 0
PC 0 PC[31-28]
0
M Instruction
[25- 21]
Read
register 1 M ALUO p = 01
u Address u
x
Instruction Read Read A x
Zero
P C W r it e C o n d
1 Memory
[20- 16] register 2 data 1 1
MemData 0 Registers
ALU ALU ALUOut P C S o u rc e = 0 1
Instruction M Write Read result
[15- 0] register data 2 B
Instruction u 0
Write Instruction [15- 11] x 4 1M
data 1 Write u
register data 2 x
Instruction 0 3
[15- 0] M
u
x
Memory 1 T o s ta te 0
data 16 32 ALU
register Sign Shift
control
( F ig u r e 5 .3 7 )
extend left 2
Instruction [5- 0]
Complete multicycle MIPS datapath (with branch and jump capability)
and showing the main control block and all control lines FSM control to implement branches has 1 state
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:56: - Conditional branch ( beq ): Takes only one cycle after decode because State 1 already computed the branch target in ALUOut . State 8 (Branch Completion) subtracts A - B using ALUSrcA = 1 ,...

Best unmarked candidates:

- part8.md:100 (0.10, Complete 10-State FSM and Control II...): l16-datapath-control-ii Caption: Multicycle MIPS datapath with Control II (Slide 14), showing the shared Memory, IR,...
- part8.md:78 (0.09, Complete 10-State FSM and Control II...): Instruction class State sequence Total cycles Final state writes :- :- :-: :- Load ( lw ) 0 -> 1 -> 2 -> 3 -> 4 5...

### L16-9: FSM Control: Jump Instruction

Preview: [../../web-content/slides/L16-9.webp](../../web-content/slides/L16-9.webp). Content words: 80. Flags: check.

```text
FSM Control: Jump Instruction
New gates New multiplexor
For the jump address
F rom s ta te 1
PCWriteCond PCSource
PCWrite ALUOp (O p = 'J ')
IorD Outputs
ALUSrcB
MemRead
ALUSrcA
MemWrite Control Ju m p co m p le tion
MemtoReg RegW rite
IRWrite Op
[5-0]
RegDst 9
0
M
Jump 1u
Instruction [25- 0] 26 28 address[31-0] x
Shift
left 2 2 P C W rite
Instruction
[31-26] P C S o u rc e = 1 0
PC 0 PC[31-28]
0
M Instruction Read
[25- 21] register 1 M
u Address u
x Read x
Instruction Read A Zero
1 Memory
[20- 16] register 2 data 1 1
MemData 0 ALU ALU ALUOut
Registers
Instruction M Write Read result
[15- 0] register data 2 B
Instruction u 0
Write Instruction [15- 11] x 4 1M
data 1 Write u
register data 2 x
Instruction 0 3
[15- 0] M
u
T o s ta te 0
x
Memory 1
(F ig u re 5 .3 7 )
data 16 32 ALU
Sign Shift
register control
extend left 2
Instruction [5- 0]
Complete multicycle MIPS datapath (with branch and jump capability)
FSM control to implement jumps has 1 state
and showing the main control block and all control lines
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:60: - Unconditional jump ( j ): Takes one cycle after decode. State 9 (Jump Completion) asserts PCWrite and PCSource = 10 , loading PC with PC 31:28 IR 25:0 00 . It then returns unconditionally to...

Best unmarked candidates:

- part8.md:100 (0.11, Complete 10-State FSM and Control II...): l16-datapath-control-ii Caption: Multicycle MIPS datapath with Control II (Slide 14), showing the shared Memory, IR,...
- part8.md:108 (0.10, Complete 10-State FSM and Control II...): Q1 (FSM State Trace). Trace the four-instruction sequence below through the 10-state multicycle FSM, assuming j Next...

### L16-10: FSM Control: Complete View

Preview: [../../web-content/slides/L16-10.webp](../../web-content/slides/L16-10.webp). Content words: 62. Flags: check.

```text
FSM Control: Complete View
Instruction decode/
Instruction fetch register fetch
IF 0
MemRead
ALUSrcA = 0
ID 1
IorD = 0 ALUSrcA = 0
Start IRWrite ALUSrcB = 11
ALUSrcB = 01 ALUOp = 00
ALUOp = 00
PCWrite
PCSource = 00
Memory address (Op = 'J')
Branch Jump
computation Execution completion completion
2 6 8 9
ALUSrcA = 1
ALUSrcA = 1 ALUSrcA =1 ALUSrcB = 00
EX ALUSrcB = 10
ALUOp = 00
ALUSrcB = 00 ALUOp = 01
PCWrite
PCSource = 10
ALUOp= 10 PCWriteCond
PCSource = 01
(Op = 'LW') Memory Memory
access access R-type completion
3 5 7 Labels on arcs are conditions
RegDst = 1 that determine next state
MEM MemRead
IorD = 1
MemWrite
IorD = 1
RegWrite
MemtoReg = 0
Write-back step
4
RegDst =0
WB RegWrite
MemtoReg=1
The complete FSM control for the multicycle MIPS datapath:
refer Multicycle Datapath with Control II
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:74: Combining the shared fetch-decode pair with all four class fragments builds the complete 10-state FSM. Each instruction class uses only the clock cycles it actually requires:

Best unmarked candidates:

- part8.md:144 (0.16, Complete 10-State FSM and Control II...): Answer. State 1 asserts ALUSrcA = 0 , ALUSrcB = 11 , ALUOp = 00 ; State 5 asserts MemWrite , IorD = 1 ; State 8...
- part8.md:100 (0.14, Complete 10-State FSM and Control II...): l16-datapath-control-ii Caption: Multicycle MIPS datapath with Control II (Slide 14), showing the shared Memory, IR,...

### L16-11: Question

Preview: [../../web-content/slides/L16-11.webp](../../web-content/slides/L16-11.webp). Content words: 31. Flags: check.

```text
Question
How many cycles will it take to execute this code?
lw $t2, 0($t3)
lw $t3, 4($t3)
beq $t2, $t3, Label #assume not equal
add $t5, $t2, $t3
sw $t5, 8($t3)
Label: ...
What is going on during the 8th cycle of execution?
In what cycle does the actual addition of $t2 and $t3 takes place? 11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:156: Consider the five-instruction MIPS fragment from Slide 11. Assume t2 and t3 hold unequal values so the beq branch is not taken:
- part8.md:158: Consider the five-instruction MIPS fragment from Slide 11. Assume t2 and t3 hold unequal values so the beq branch is not taken:

Best unmarked candidates:

- part8.md:108 (0.02, Complete 10-State FSM and Control II...): Q1 (FSM State Trace). Trace the four-instruction sequence below through the 10-state multicycle FSM, assuming j Next...
- part8.md:456 (0.02, Microinstructions and the 10-Line...): Dispatch ROM 1 (from State 1) Target label (State) Dispatch ROM 2 (from Mem1 , State 2) Target label (State) :- :-...

### L16-12: Example: Example: CPI in a multicycle CPU

Preview: [../../web-content/slides/L16-12.webp](../../web-content/slides/L16-12.webp). Content words: 33. Flags: check.

```text
Example: Example: CPI in a multicycle CPU
Assume
- The control design of the previous slide
- An instruction mix of 22% loads, 11% stores, 49% R-type operations,
16% branches, and 2% jumps
What is the CPI assuming each step requires 1 clock cycle?
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:187: Because instruction classes take 3, 4, or 5 cycles, overall cycles per instruction (CPI) is a weighted average (see Introduction and CPU Performance Measure ):

Best unmarked candidates:

- part8.md:625 (0.54, Quick Revision: Multicycle Control): Concept Key formula or rule Where :- :- :- Moore multicycle FSM ==Outputs depend only on Current state==; next state...
- part8.md:208 (0.23, Computing Multicycle CPI from an...): > Slide note (L16-12): The slide title prints "Example: Example: CPI in a multicycle CPU" with a duplicated...

### L16-13: Solution

Preview: [../../web-content/slides/L16-13.webp](../../web-content/slides/L16-13.webp). Content words: 9. Flags: check.

```text
Solution
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:204: Summing the column yields CPI = 1.10 + 0.44 + 1.96 + 0.48 + 0.06 = 4.04 . That beats a fixed 5-cycle-per-instruction design by nearly a full cycle per instruction. Compare execution time carefully...

Best unmarked candidates:

- part8.md:161 (0.01, Cycle-by-Cycle Execution Trace): mips lw t2, 0( t3) Cycles 1 to 5: States 0, 1, 2, 3, 4 (5 cycles) lw t3, 4( t3) Cycles 6 to 10: States 0, 1, 2, 3, 4...
- part8.md:120 (0.00, Complete 10-State FSM and Control II...): Given. Four sequential MIPS instructions ( add , sw , j , lw ) running on the 10-state multicycle FSM. Find. Total...

### L16-14: Multicycle Datapath with Control II

Preview: [../../web-content/slides/L16-14.webp](../../web-content/slides/L16-14.webp). Content words: 12. Flags: check.

```text
Multicycle Datapath with Control II
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:96: To wire this controller to the multicycle hardware, shows the Control II datapath. Around PC , it adds a 3-way PCSource multiplexor ( 00 for PC + 4 , 01 for ALUOut , 10 for jump address). It also...

Best unmarked candidates:

- part8.md:86 (0.18, Complete 10-State FSM and Control II...): All ten states and transitions appear together in .
- part8.md:88 (0.16, Complete 10-State FSM and Control II...): l16-complete-fsm Caption: Complete 10-state multicycle control FSM from Slide 10, showing all five execution rows...

### L16-15: FSM Control:

Preview: [../../web-content/slides/L16-15.webp](../../web-content/slides/L16-15.webp). Content words: 60. Flags: check.

```text
FSM Control:
Implementation PCW rite
PCW riteCond
IorD
M emRead
M emW rite
IRW rite
Control logic
M emtoReg
PCS ource
High-level view of FSM implementation:
ALUOp
Inputs to the combinational logic block are Outputs
ALUSrcB
the current state number and instruction ALUSrcA
opcode bits RegW rite
Outputs are the next state number and RegDst
control signals to be asserted for the
current state NS3
NS2
NS1
Inputs NS0
Op5 Op4 Op3 Op2 Op1 Op0 S3 S2 S1 S0
Instruction register State register
Four state bits are required for 10 states opcode field
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:247: Before synthesizing gates or lookup tables, we count the exact wires entering and leaving the control unit in . With 10 states ( 0 to 9 ), the state register needs 2 10 = 4 flip-flops ( S3..S0 )....
- part8.md:249: Before synthesizing gates or lookup tables, we count the exact wires entering and leaving the control unit in . With 10 states ( 0 to 9 ), the state register needs 2 10 = 4 flip-flops ( S3..S0 )....

Best unmarked candidates:

- part8.md:311 (0.25, Next-State Truth Tables and Boolean...): aligned NS0 &= ( S3 , S2 , S1 , S0 ) & + ( S3 , S2 ,S1 , S0 ) (Op5 , Op4 , Op3 , Op2 ,Op1 ,Op0) & + ( S3 , S2 ,S1 ,...
- part8.md:88 (0.15, Complete 10-State FSM and Control II...): l16-complete-fsm Caption: Complete 10-state multicycle control FSM from Slide 10, showing all five execution rows...

### L16-16: Logic Equation for Control Unit Instruction decode/

Preview: [../../web-content/slides/L16-16.webp](../../web-content/slides/L16-16.webp). Content words: 47. Flags: check.

```text
Logic Equation for Control Unit Instruction decode/
Instruction fetch register fetch
0
MemRead 1
ALUSrcA = 0
IorD = 0 ALUSrcA = 0
Start IRWrite ALUSrcB = 11
ALUSrcB = 01 ALUOp = 00
ALUOp = 00
PCWrite
PCSource = 00
Memory address (Op = 'J')
Branch Jump
computation Execution completion completion
2 6 8 9
ALUSrcA = 1
ALUSrcA = 1 ALUSrcA =1 ALUSrcB = 00
ALUSrcB = 10 PCWrite
ALUSrcB = 00 ALUOp = 01
ALUOp = 00 PCSource = 10
ALUOp= 10 PCWriteCond
PCSource = 01
(Op = 'LW') Memory Memory
access access R-type completion
3 5 7
RegDst = 1
MemRead MemWrite RegWrite
IorD = 1 IorD = 1 MemtoReg = 0
Write-back step
4
RegDst =0
RegWrite
MemtoReg=1
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:261: Expressing each active state from as a Boolean sum yields all 16 control equations and all 10 next-state indicators ( NextState0..NextState9 ). Notice the Moore structure directly: none of the 16...

Best unmarked candidates:

- part8.md:29 (0.15, Fetch, Decode, and Memory-Reference...): Every MIPS instruction begins with the same two clock cycles before the controller branches on the opcode: 1. State...
- part8.md:58 (0.12, R-Type, Branch, and Jump States): - Conditional branch ( beq ): Takes only one cycle after decode because State 1 already computed the branch target...

### L16-17: Truth Table for Next-State [.1]

Preview: [../../web-content/slides/L16-17.webp](../../web-content/slides/L16-17.webp). Content words: 12. Flags: check.

```text
Truth Table for Next-State [.1]
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:282: The state register stores the upcoming state as a 4-bit binary number NS3 NS2 NS1 NS0 , not ten one-hot wires. We encode States 0 through 9 in binary and OR every NextState indicator whose column...

Best unmarked candidates:

- part8.md:301 (0.21, Next-State Truth Tables and Boolean...): Reading the 1 entries down each column gives the four next-state equations: - NS3 = NextState8 + NextState9 - NS2 =...
- part8.md:309 (0.20, Next-State Truth Tables and Boolean...): Substituting binary state codes and MIPS opcodes ( lw = 100011 , sw = 101011 , jmp = 000010 ; see MIPS Instruction...

### L16-18: Truth Table for Next-State [..2]

Preview: [../../web-content/slides/L16-18.webp](../../web-content/slides/L16-18.webp). Content words: 12. Flags: check.

```text
Truth Table for Next-State [..2]
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:299: Reading the 1 entries down each column gives the four next-state equations: - NS3 = NextState8 + NextState9 - NS2 = NextState4 + NextState5 + NextState6 + NextState7 - NS1 = NextState2 +...

Best unmarked candidates:

- part8.md:286 (0.22, Next-State Truth Tables and Boolean...): Next state NS3 NS2 NS1 NS0 Active condition :- :-: :-: :-: :-: :- 0 ( 0000 ) 0 0 0 0 From States 4, 5, 7, 8, 9 1 (...
- part8.md:284 (0.22, Next-State Truth Tables and Boolean...): The state register stores the upcoming state as a 4-bit binary number NS3 NS2 NS1 NS0 , not ten one-hot wires. We...

### L16-19: Example of Combinational Circuit

Preview: [../../web-content/slides/L16-19.webp](../../web-content/slides/L16-19.webp). Content words: 16. Flags: check.

```text
Example of Combinational Circuit
NS0 = NextState1 + NextState3 + NextState5 + NextState7 + NextState9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:307: Substituting binary state codes and MIPS opcodes ( lw = 100011 , sw = 101011 , jmp = 000010 ; see MIPS Instruction Set ) yields literal gate expressions. For example, NS0 expands into five product...

Best unmarked candidates:

- part8.md:301 (0.22, Next-State Truth Tables and Boolean...): Reading the 1 entries down each column gives the four next-state equations: - NS3 = NextState8 + NextState9 - NS2 =...
- part8.md:265 (0.04, Control Block Interface and Logic...): Output signal Logic equation Output signal Logic equation :- :- :- :- PCWrite State0 + State9 ALUSrcB0 State0 +...

### L16-20: Truth Table for 16 Control Signals

Preview: [../../web-content/slides/L16-20.webp](../../web-content/slides/L16-20.webp). Content words: 12. Flags: check.

```text
Truth Table for 16 Control Signals
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:319: Two regular array structures can implement these 20 Boolean outputs: - Read Only Memory (ROM): A fixed lookup table addressed by all n input bits. It stores 2 n m bits for m outputs, even if most...

Best unmarked candidates:

- part8.md:284 (0.08, Next-State Truth Tables and Boolean...): The state register stores the upcoming state as a 4-bit binary number NS3 NS2 NS1 NS0 , not ten one-hot wires. We...
- part8.md:309 (0.08, Next-State Truth Tables and Boolean...): Substituting binary state codes and MIPS opcodes ( lw = 100011 , sw = 101011 , jmp = 000010 ; see MIPS Instruction...

### L16-21: FSM Control:

Preview: [../../web-content/slides/L16-21.webp](../../web-content/slides/L16-21.webp). Content words: 53. Flags: check.

```text
FSM Control:
PLA Implementation O p5
O p4
O p3
O p2
O p1
O p0
S3
S2
S1
Upper half is the AND plane that computes all the
products.
S0
The products are carried to the lower OR plane by PC W rite
the vertical lines. PC W riteCond
IorD
The sum terms for each output is given by M em Read
M em W rite
the corresponding horizontal line IR W rite
M em toR eg
PC Source1
e.g., IorD = S0.S1.S2.S3 + S0.S1.S2.S3
PC Source0
ALU O p1
ALU O p0
ALU SrcB 1
ALU SrcB 0
ALU SrcA
RegW rite
RegDst
NS 3
NS 2
NS 1
NS 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:325: Across all 20 outputs of our 10-state MIPS FSM, only 17 distinct product terms appear. In , the 10 inputs feed the AND plane to create 17 vertical product lines. The OR plane then taps those 17...

Best unmarked candidates:

- part8.md:108 (0.14, Complete 10-State FSM and Control II...): Q1 (FSM State Trace). Trace the four-instruction sequence below through the 10-state multicycle FSM, assuming j Next...
- part8.md:88 (0.12, Complete 10-State FSM and Control II...): l16-complete-fsm Caption: Complete 10-state multicycle control FSM from Slide 10, showing all five execution rows...

### L16-22: FSM Control: ROM Implementation

Preview: [../../web-content/slides/L16-22.webp](../../web-content/slides/L16-22.webp). Content words: 31. Flags: check.

```text
FSM Control: ROM Implementation
ROM (Read Only Memory)
- Values of memory locations are fixed ahead of time
A ROM can be used to implement a truth table
- If the address is m-bits, we can address 2m entries in the ROM
- Outputs are the bits of the entry the address points to
address output
0 0 0 0 0 1 1
m n
0 0 1 1 1 0 0
0 1 0 1 1 0 0
ROM m = 3 0 1 1 1 0 0 0
n = 4 1 0 0 0 0 0 0
1 0 1 0 0 0 1
1 1 0 0 1 1 0
1 1 1 0 1 1 1
The size of an m-input n-output ROM is 2m x n bits - such a ROM can
be thought of as an array of size 2m with each entry in the array being
n bits
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:337: Comparing hardware sizes across three realizations highlights the dramatic cost difference: 1. Unsplit ROM: Feeds all 10 inputs into one table for all 20 outputs. Size = 2 10 20 = 1 , 024 20 = 20...

Best unmarked candidates:

- part8.md:354 (0.58, ROM versus PLA Realization and Area...): l16-rom-vs-pla-split Caption: Comparing an unsplit ROM (20,480 bits), a split two-ROM design (4,352 bits), and a PLA...
- part8.md:321 (0.10, ROM versus PLA Realization and Area...): Two regular array structures can implement these 20 Boolean outputs: - Read Only Memory (ROM): A fixed lookup table...

### L16-23: FSM Control: ROM vs. PLA

Preview: [../../web-content/slides/L16-23.webp](../../web-content/slides/L16-23.webp). Content words: 50. Flags: check.

```text
FSM Control: ROM vs. PLA
First improve the ROM: break the table into two parts
- 4 state bits give the 16 output signals - 24 x 16 bits of ROM
- All 10 input bits give the 4 next state bits - 210 x 4 bits of ROM
- Total - 4.3 K bits of ROM
PLA is much smaller
- Can share product terms
- Only need entries that produce an active output
- Can take into account don't cares
PLA size = (#inputs x #product-terms) + (#outputs x #product-terms)
- FSM control PLA = (10x17)+(20x17) = 510 PLA cells
PLA cells usually about the size of a ROM cell (slightly bigger)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:342: 2. Split ROM (Moore rule): Because the 16 datapath outputs depend only on the 4 state bits, we split the lookup into two smaller ROMs: - Control-output ROM: 2 4 16 = 16 16 = 256 bits . -...

Best unmarked candidates:

- part8.md:321 (0.13, ROM versus PLA Realization and Area...): Two regular array structures can implement these 20 Boolean outputs: - Read Only Memory (ROM): A fixed lookup table...
- part8.md:329 (0.13, ROM versus PLA Realization and Area...): l16-pla-structure Caption: PLA implementation of the multicycle FSM (Slide 21): 10 inputs feed the upper AND plane...

### L16-24: Microprogramming Control [.1]

Preview: [../../web-content/slides/L16-24.webp](../../web-content/slides/L16-24.webp). Content words: 70. Flags: check.

```text
Microprogramming Control [.1]
Microprogramming is a method of specifying FSM control that resembles a programming
language - textual rather graphic
- This is appropriate when the FSM becomes very large, e.g., if the instruction set is large and/or
the number of cycles per instruction is large
- In such situations graphical representation becomes difficult as there may be thousands of
states and even more arcs joining them
- A microprogram is specification : implementation is by ROM or PLA
A microprogram is a sequence of microinstructions
- Each microinstruction has eight fields (label + 7 functional)
Label: used to control microcode sequencing
ALU control: specify operation to be done by ALU
SRC1: specify source for first ALU operand
SRC2: specify source for second ALU operand
Register control: specify read/write for register file
Memory: specify read/write for memory
PCWrite control: specify the writing of the PC
Sequencing: specify choice of next microinstruction
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:416: A 10-state MIPS FSM fits easily on one page, whereas a complex instruction set (CISC) processor can have hundreds of instructions and thousands of states. Drawing and debugging a graphical state...
- part8.md:418: A 10-state MIPS FSM fits easily on one page, whereas a complex instruction set (CISC) processor can have hundreds of instructions and thousands of states. Drawing and debugging a graphical state...

Best unmarked candidates:

- part8.md:424 (0.10, Microinstructions and the 10-Line...): Each MIPS microinstruction contains eight symbolic fields: - Label : Optional symbolic name targeted by dispatch...
- part8.md:9 (0.08, Specifying Multicycle Control as a...): Designing a multicycle control unit splits into two clear phases. First, we specify the cycle-by-cycle sequence of...

### L16-25: Microprogramming Control [..2]

Preview: [../../web-content/slides/L16-25.webp](../../web-content/slides/L16-25.webp). Content words: 45. Flags: check.

```text
Microprogramming Control [..2]
The Sequencing field value determines the execution order of the
microprogram
- value Seq : control passes to the sequentially next microinstruction
- value Fetch : branch to the first microinstruction to begin the next MIPS instruction,
i.e., the first microinstruction in the microprogram
- value Dispatch i : branch to a microinstruction based on control input and a dispatch
table entry (called dispatching):
Dispatching is implemented by means of creating a table, called dispatch table, whose
entries are microinstruction labels and which is indexed by the control input.
There may be multiple dispatch tables - the value Dispatch i in the sequencing field
indicates that the i th dispatch table is to be used.
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:422: Each MIPS microinstruction contains eight symbolic fields: - Label : Optional symbolic name targeted by dispatch tables, just like an assembly label. - ALU control : ALU operation ( Add , Subt ,...

Best unmarked candidates:

- part8.md:454 (0.12, Microinstructions and the 10-Line...): Two small dispatch tables (lookup ROMs indexed by Op 5:0 ) supply every non-sequential branch:
- part8.md:472 (0.09, Microsequencer Hardware and Address...): Sequencing field AddrCtl (MUX select) Next microprogram address :- :-: :- Fetch 0 ( 00 ) Constant 0 (start of Fetch...

### L16-26: Control Microprogram

Preview: [../../web-content/slides/L16-26.webp](../../web-content/slides/L16-26.webp). Content words: 64.

```text
Control Microprogram
ALU Register PCWrite
Label control SRC1 SRC2 control Memory control Sequencing
Fetch Add PC 4 Read PC ALU Seq
Add PC Extshft Read Dispatch 1
Mem1 Add A Extend Dispatch 2
The microprogram
LW2 Read ALU Seq corresponding to the FSM
SW2
Write MDR
Write ALU
Fetch
Fetch
control shown graphically
Rformat1 Func code A B Seq earlier
Write ALU Fetch
BEQ1 Subt A B ALUOut-cond Fetch
JUMP1 Jump address Fetch
Microprogram containing 10 microinstructions
Dispatch ROM 1
Op Opcode name Value Dispatch ROM 2
000000 R-format Rformat1
Op Opcode name Value
000010 jmp JUMP1
100011 lw LW2
000100 beq BEQ1
100011 lw Mem1 101011 sw SW2
101011 sw Mem1
Dispatch Table 1 Dispatch Table 2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:437: The 10-state MIPS FSM translates one-to-one into the 10-line microprogram table below:

Best unmarked candidates:

- part8.md:424 (0.19, Microinstructions and the 10-Line...): Each MIPS microinstruction contains eight symbolic fields: - Label : Optional symbolic name targeted by dispatch...
- part8.md:499 (0.12, Hardwired versus Microprogrammed...): Given. The 10-line MIPS microprogram table, Dispatch ROMs 1 and 2, and AddrCtl codes ( Fetch = 0 , Dispatch 1 = 1 ,...

### L16-27: Implementing the Microprogram

Preview: [../../web-content/slides/L16-27.webp](../../web-content/slides/L16-27.webp). Content words: 9. Flags: check.

```text
Implementing the Microprogram
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:464: To execute this table directly, we replace ad-hoc next-state gates with a structured microsequencer . The 4-bit state register acts as a microprogram counter indexing the Microcode Storage . Each...

Best unmarked candidates:

- part8.md:481 (0.50, Microsequencer Hardware and Address...): l16-microsequencer Caption: Microprogrammed control hardware and Address Select Logic (Slides 27 and 28): AddrCtl...
- part8.md:439 (0.11, Microinstructions and the 10-Line...): The 10-state MIPS FSM translates one-to-one into the 10-line microprogram table below:

### L16-28: Implementing the Address Select Logic

Preview: [../../web-content/slides/L16-28.webp](../../web-content/slides/L16-28.webp). Content words: 11. Flags: check.

```text
Implementing the Address Select Logic
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:468: Inside the Address Select Logic , AddrCtl drives a 4-to-1 multiplexor (MUX) choosing the next microprogram address from four sources:

Best unmarked candidates:

- part8.md:466 (0.18, Microsequencer Hardware and Address...): To execute this table directly, we replace ad-hoc next-state gates with a structured microsequencer . The 4-bit...
- part8.md:638 (0.09, Quick Revision: Multicycle Control): Term Also written as Defined at Card text :- :- :- :- finite state machine FSM l16-moore-fsm Sequential controller...

### L16-29: Microcode: Trade-offs

Preview: [../../web-content/slides/L16-29.webp](../../web-content/slides/L16-29.webp). Content words: 42. Flags: check.

```text
Microcode: Trade-offs
Specification advantages
- Easy to design and write
- Typically manufacturer designs architecture and microcode in parallel
Implementation advantages
- Easy to change since values are in memory (e.g., off-chip ROM)
Implementation disadvantages
- Control is implemented nowadays on same chip as processor so the advantage of
an off-chip ROM does not exist
- ROM is not fast
- There is little need to change the microcode as general-purpose computers are
used far more nowadays than computers designed for specific applications
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:489: Microprogramming and graphical FSMs are both specification methods , not opposing hardware technologies. Once compiled into a truth table, either specification can become a ROM, a PLA, or...

Best unmarked candidates:

- part8.md:485 (0.03, Microsequencer Hardware and Address...): Start at the green Microprogram Counter (State) in the middle and follow its arrow up into blue Microcode Storage ....
- part8.md:354 (0.02, ROM versus PLA Realization and Area...): l16-rom-vs-pla-split Caption: Comparing an unsplit ROM (20,480 bits), a split two-ROM design (4,352 bits), and a PLA...

### L16-30: Exception Handling

Preview: [../../web-content/slides/L16-30.webp](../../web-content/slides/L16-30.webp). Content words: 9. Flags: check.

```text
Exception Handling
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:542: Even a bug-free processor encounters unexpected runtime events. An exception is an unscheduled internal event that stops normal execution and transfers control to an Operating System (OS) handler....
- part8.md:544: Even a bug-free processor encounters unexpected runtime events. An exception is an unscheduled internal event that stops normal execution and transfers control to an Operating System (OS) handler....

Best unmarked candidates:

- part8.md:565 (0.82, Exception States 10 and 11): l16-fsm-exceptions Caption: Exception-handling states 10 (Undefined Instruction) and 11 (Arithmetic Overflow)...
- part8.md:559 (0.69, Exception States 10 and 11): > Slide errata (L16-30 and L16-31): Two presentation errors appear in the exception slides and are corrected here: >...

### L16-31: Multicycle Control FSM with Exception

Preview: [../../web-content/slides/L16-31.webp](../../web-content/slides/L16-31.webp). Content words: 12. Flags: check.

```text
Multicycle Control FSM with Exception
Handling
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:555: Adding these two behaviors produces State 10 for Undefined Instruction ( IntCause = 0 ) and State 11 for Arithmetic Overflow ( IntCause = 1 ). Both states assert the exact same PC - 4 , EPCWrite ,...

Best unmarked candidates:

- part8.md:583 (0.18, Datapath Additions and Multicycle...): l16-exception-hardware Caption: Datapath additions required for exception handling (Slide 32): EPC stores PC - 4...
- part8.md:581 (0.14, Datapath Additions and Multicycle...): These four additions appear together in .

### L16-32: Computer Architecture CS F342 BITS Pilani, Pilani Campus

Preview: [../../web-content/slides/L16-32.webp](../../web-content/slides/L16-32.webp). Content words: 7. Flags: check.

```text
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:573: Supporting States 10 and 11 requires four compact hardware additions to the Control II datapath: 1. 32-bit EPC register with write-enable EPCWrite , fed directly by the ALU output ( PC - 4 ). 2....

Best unmarked candidates:

- part8.md:253 (0.01, Control Block Interface and Logic...): l16-control-block-io Caption: High-level FSM control block from Slide 15: 6 opcode bits and 4 state register bits...
- part8.md:491 (0.00, Hardwired versus Microprogrammed...): Microprogramming and graphical FSMs are both specification methods , not opposing hardware technologies. Once...

### L16-33: Summary

Preview: [../../web-content/slides/L16-33.webp](../../web-content/slides/L16-33.webp). Content words: 55. Flags: check.

```text
Summary
Multicycle datapaths offer two great advantages over single-
cycle
- Functional units can be reused within a single instruction if they are
accessed in different cycles - reducing the need to replicate
expensive logic
- Instructions with shorter execution paths can complete quicker by
consuming fewer cycles
Modern computers, in fact, take the multicycle paradigm to a
higher level to achieve greater instruction throughput:
- Pipelining (next topic) where multiple instructions execute
simultaneously by having cycles of different instructions overlap in
the datapath
- The MIPS architecture was designed to be pipelined
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part8.md:591: To summarize the lecture, multicycle control follows a four-step engineering flow. First, we split instructions across 3 to 5 clock cycles to share hardware and match cycle counts to instruction...

Best unmarked candidates:

- part8.md:581 (0.09, Datapath Additions and Multicycle...): These four additions appear together in .
- part8.md:583 (0.07, Datapath Additions and Multicycle...): l16-exception-hardware Caption: Datapath additions required for exception handling (Slide 32): EPC stores PC - 4...

### L16-34: Thank You!

Preview: [../../web-content/slides/L16-34.webp](../../web-content/slides/L16-34.webp). Content words: 9. Flags: skipped.

```text
Thank You!
40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part8.md:223 (0.01, Computing Multicycle CPI from an...): Given. Dynamic mix: 25 % loads at 5 cycles, 15 % stores at 4 cycles, 40 % R-type at 4 cycles, 15 % branches at 3...
- part8.md:215 (0.01, Computing Multicycle CPI from an...): Q3 (Multicycle CPI vs Single-Cycle Speedup). A benchmark has the dynamic instruction mix below: - 25% loads at 5...

### L18-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L18-1.webp](../../web-content/slides/L18-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part9.md:1: The single-cycle processor of Single Cycle Datapath Implementation finishes one instruction in each long clock cycle. That cycle must be long enough for the slowest instruction, lw ( Single Cycle...

Best unmarked candidates:

- part9.md:355 (0.01, Data Hazards and Forwarding): The top row is add and the bottom row is sub , one cycle later. Start at the end of add 's EX box, at 6 ns, and...
- part9.md:319 (0.01, Solution 3: Delayed Branch): The three rows are beq , the add in the delay slot, and lw . Look at the first box of each row: they start at 0, 2...

### L18-2: Today's Agenda

Preview: [../../web-content/slides/L18-2.webp](../../web-content/slides/L18-2.webp). Content words: 19. Flags: check.

```text
Today's Agenda
MIPS Pipelined Architecture
- Multiple instructions are overlapped in execution
Datapath Design
Hazards
Control Design
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:5: The agenda slide lists four topics: how instructions overlap in execution, the design of the datapath, hazards, and the design of the control unit. The slides look at hazards before they build the...

Best unmarked candidates:

- part10.md:108 (0.03, Multiple-Clock-Cycle Diagrams and...): Slide 43 highlights three key architectural lessons from comparing the pipelined design against the multicycle...
- part9.md:57 (0.03, Single-Cycle versus Pipelined Timing): Find. The clock cycle of each design, the time each design needs for the three loads, and the speedup.

### L18-3: Pipelining

Preview: [../../web-content/slides/L18-3.webp](../../web-content/slides/L18-3.webp). Content words: 31. Flags: check.

```text
Pipelining
Start work ASAP!! Do not waste time!
6 PM 7 8 9 10 11 12 1 2 AM
Time
Task
order
Not pipelined
A
B
C
D
Assume 30 min. each task - wash, dry, fold, store - and that
separate tasks use separate hardware and so can be overlapped
6 PM 7 8 9 10 11 12 1 2 AM
Time
Task
order
A
Pipelined
B
C
D
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:9: Before any processor, the slides show the idea on a job everyone knows: doing the laundry. Keep one question in mind through this section: when work overlaps, what exactly gets faster?

Best unmarked candidates:

- part9.md:92 (0.11, Throughput, Latency and the Slowest...): Two words from the performance chapter carry the answer. Latency (response time) is the time from the start to the...
- part9.md:935 (0.10, Quick Revision: Pipelining, Hazards...): Pipelining in numbers Fact Value Where :- :- :- Slide 4 clocks single cycle ==8 ns==, pipelined ==2 ns== Timing One...

### L18-4: Pipelined vs. Single-Cycle Instruction Execution:

Preview: [../../web-content/slides/L18-4.webp](../../web-content/slides/L18-4.webp). Content words: 43. Flags: check.

```text
Pipelined vs. Single-Cycle Instruction Execution:
the Plan
Program
execution 2 4 6 8 10 12 14 16 18
order Time
Single-cycle
(in instructions)
Instruction Data
lw $1, 100($0) fetch
Reg ALU
access
Reg
Instruction Data
lw $2, 200($0) 8 ns fetch
Reg ALU
access
Reg
Instruction
lw $3, 300($0) 8 ns fetch
...
8 ns
Assume 2ns for memory access, ALU operation; 1ns for register access:
therefore, single cycle clock 8ns; pipelined clock cycle 2ns.
Program
execution 2 4 6 8 10 12 14
Time
order
Multiple (in instructions)
Instruction Data
lw $1, 100($0) Reg ALU Reg
instructions are fetch access
Pipelined
Instruction Data
overlapped in lw $2, 200($0) 2 ns fetch
Reg ALU
access
Reg
execution lw $3, 300($0) 2 ns
Instruction
Reg ALU
Data
Reg
fetch access
2 ns 2 ns 2 ns 2 ns 2 ns
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:39: Slide 4 applies the same overlap to three lw instructions. Watch two numbers: the length of the clock cycle, and the time at which the last load finishes.

Best unmarked candidates:

- part9.md:935 (0.55, Quick Revision: Pipelining, Hazards...): Pipelining in numbers Fact Value Where :- :- :- Slide 4 clocks single cycle ==8 ns==, pipelined ==2 ns== Timing One...
- part9.md:643 (0.54, The Five Stages on the Single-Cycle...): Slide 16 recalls the five steps of an instruction by the stage names used since slide 4: IF, ID, EX, MEM and WB. It...

### L18-5: Pipelining: Keep in Mind

Preview: [../../web-content/slides/L18-5.webp](../../web-content/slides/L18-5.webp). Content words: 28.

```text
Pipelining: Keep in Mind
Pipelining does not reduce latency of a single task, it
increases throughput of entire workload
Pipeline rate is limited by longest stage
- Potential speedup = number of pipeline stages
- Unbalanced lengths of pipeline stages reduces speedup
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:88: Slide 5 says in words what slide 4 showed in numbers. It answers two questions: what does pipelining speed up, and what limits it?

Best unmarked candidates:

- part9.md:935 (0.11, Quick Revision: Pipelining, Hazards...): Pipelining in numbers Fact Value Where :- :- :- Slide 4 clocks single cycle ==8 ns==, pipelined ==2 ns== Timing One...
- part9.md:11 (0.09, The Pipelining Idea): Before any processor, the slides show the idea on a job everyone knows: doing the laundry. Keep one question in mind...

### L18-6: MIPS Pipelining

Preview: [../../web-content/slides/L18-6.webp](../../web-content/slides/L18-6.webp). Content words: 46.

```text
MIPS Pipelining
What makes it easy with MIPS?
- All instructions are same length
So fetch and decode stages are similar for all instructions
- Just a few instruction formats
Simplifies instruction decode and makes it possible in one stage
- Memory operands appear only in load/stores
So memory access can be deferred to exactly one later stage
- Operands are aligned in memory
One data transfer instruction requires one memory access stage
R op rs rt rd shamt funct
I op rs rt 16 bit address
J op 26 bit address
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:179: A pipeline works best when every instruction goes through the same stages in the same order. Slide 6 lists four features of the MIPS instruction set, the instruction set of MIPS Instruction Set ,...

Best unmarked candidates:

- part9.md:33 (0.09, The Laundry Analogy): What pipelining improves Pipelining does not make one load faster: load A takes 2 hours in both timelines. It makes...
- part9.md:11 (0.08, The Pipelining Idea): Before any processor, the slides show the idea on a job everyone knows: doing the laundry. Keep one question in mind...

### L18-7: Pipelining MIPS

Preview: [../../web-content/slides/L18-7.webp](../../web-content/slides/L18-7.webp). Content words: 43. Flags: check.

```text
Pipelining MIPS
What makes it hard?
- Structural hazards: different instructions, at different stages, in the
pipeline want to use the same hardware resource
- Control hazards: succeeding instruction, to put into pipeline,
depends on the outcome of a previous branch instruction, already in
pipeline
- Data hazards: an instruction in the pipeline requires data to be
computed by a previous instruction still in the pipeline
Before actually building the pipelined datapath and control
we first briefly examine these potential hazards individually…
7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:223: The laundry never had to wait, but instructions sometimes do. This section names the three reasons why the next instruction cannot always start one cycle after the one in front of it.

Best unmarked candidates:

- part9.md:966 (0.12, Quick Revision: Pipelining, Hazards...): Term Also written as Defined at Card text :- :- :- :- pipelining pipelined execution l18a-pipelined-architecture...
- part9.md:263 (0.09, Control Hazards, Solution 1: Stall): A branch decides which instruction comes next. The pipeline wants to fetch a new instruction in every cycle, so it...

### L18-8: Structural Hazards

Preview: [../../web-content/slides/L18-8.webp](../../web-content/slides/L18-8.webp). Content words: 47.

```text
Structural Hazards
Structural hazard: inadequate hardware to simultaneously support all
instructions in the pipeline in the same clock cycle
- e.g., suppose single - instruction and data memory in pipeline below with one read port
Program
execution 2 4 6 8 10 12 14
Time
order
(in instructions)
Instruction Data
lw $1, 100($0) Reg ALU Reg
fetch access
Pipelined
Instruction Data
lw $2, 200($0) 2 ns fetch
Reg ALU
access
Reg
Hazard if single memory
Instruction Data
lw $3, 300($0) 2 ns Reg ALU Reg
fetch access
Instruction Data
lw $4, 400($0) Reg ALU Reg
2 ns fetch access
2 ns 2 ns 2 ns 2 ns 2 ns
MIPS was designed to be pipelined: structural hazards are easy to avoid!
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:245: The single-cycle datapath has two memories, one for instructions and one for data. Slide 8 asks what would happen with only one. The slide writes: inadequate hardware to simultaneously support all...
- part9.md:438: One memory for four loads Four instructions lw 1, 100( 0) , lw 2, 200( 0) , lw 3, 300( 0) and lw 4, 400( 0) are fetched one per cycle from cycle 1, as on slide 8. Instructions and data share one...

Best unmarked candidates:

- part9.md:241 (0.64, Pipeline Hazards): - Time runs to the right in 2 ns clock cycles. Cycle 1 is 0 to 2 ns, cycle 2 is 2 to 4 ns, and in general cycle c...
- part9.md:229 (0.10, Pipeline Hazards): Kind What goes wrong Example from the coming slides :- :- :- structural hazard Two instructions in different stages...

### L18-9: Control Hazards

Preview: [../../web-content/slides/L18-9.webp](../../web-content/slides/L18-9.webp). Content words: 51.

```text
Control Hazards
Control hazard: need to make a decision based on the result of a
previous instruction still executing in pipeline
Solution 1 Stall the pipeline
Program
execution 2 4 6 8 10 12 14 16
order Time
(in instructions)
Instruction
Reg ALU
Data
Reg Note that branch outcome is
add $4, $5, $6 fetch access computed in ID stage with
Instruction Data added hardware (later…)
beq $1, $2, 40 Reg ALU Reg
2ns fetch access
Instruction Data
lw $3, 300($0) bubble fetch
Reg ALU
access
Reg
4 ns 2ns
Pipeline stall
9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:261: A branch decides which instruction comes next. The pipeline wants to fetch a new instruction in every cycle, so it would have to fetch before the branch has decided. Slide 9 writes the problem as:...

Best unmarked candidates:

- part9.md:313 (0.57, Solution 3: Delayed Branch): The slide's program is beq 1, 2, 40 , then add 4, 5, 6 in the slot, then lw 3, 300( 0) . In slide 9 the add came...
- part9.md:485 (0.55, Reordering Code to Avoid a Stall): Branch costs over a whole loop A loop has 5 instructions: 4 ordinary instructions and, at the end, a beq that jumps...

### L18-10: Control Hazards

Preview: [../../web-content/slides/L18-10.webp](../../web-content/slides/L18-10.webp). Content words: 39. Flags: check.

```text
Control Hazards
Solution 2 Predict branch outcome Program
execution 2 4 6 8 10 12 14
- e.g., predict branch-not-taken order Time
(in instructions)
Instruction Data
add $4, $5, $6 fetch
Reg ALU
access
Reg
Instruction Data
beq $1, $2, 40 fetch
Reg ALU
access
Reg
2 ns
Instruction Data
lw $3, 300($0) fetch
Reg ALU
access
Reg
2 ns
Prediction success
Program
execution 2 4 6 8 10 12 14
order Time
(in instructions)
Instruction Data
add $4, $5 ,$6 Reg ALU Reg
fetch access
Instruction Data
beq $1, $2, 40 fetch
Reg ALU
access
Reg
2 ns
bubble bubble bubble bubble bubble
Instruction Data
Reg ALU Reg
or $7, $8, $9 fetch access
4 ns
Prediction failure: undo (=flush) lw 10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:279: Waiting costs a cycle on every branch, even when the branch is not taken. Slide 10 guesses instead. Predict branch not taken means: keep fetching the next instruction in order, as if the branch...

Best unmarked candidates:

- part9.md:265 (0.20, Control Hazards, Solution 1: Stall): The slide's program is add 4, 5, 6 , then beq 1, 2, 40 , then lw 3, 300( 0) . The beq compares 1 and 2 ; if they are...
- part9.md:267 (0.19, Control Hazards, Solution 1: Stall): The first solution is to stall. Nothing is fetched in cycle 3, because the pipeline does not yet know what to fetch;...

### L18-11: Control Hazards

Preview: [../../web-content/slides/L18-11.webp](../../web-content/slides/L18-11.webp). Content words: 50.

```text
Control Hazards
Solution 3 Delayed branch: always execute the sequentially next statement with
the branch executing after one instruction delay - compiler's job to find a
statement that can be put in the slot that is independent of branch outcome
- MIPS does this
Program
execution 2 4 6 8 10 12 14
order Time
(in instructions)
beq $1, $2, 40 Instruction Data
Reg ALU Reg
fetch access
add $4, $5, $6 Instruction Data
Reg ALU Reg
(d elayed branch slot) 2 ns fetch access
Instruction Data
lw $3, 300($0) Reg ALU Reg
2 ns fetch access
2 ns
Delayed branch beq is followed by add that is
independent of branch outcome
11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:307: Both earlier solutions lose a cycle in some case. Slide 11 puts the cycle after a branch to work instead.
- part9.md:483: Branch costs over a whole loop A loop has 5 instructions: 4 ordinary instructions and, at the end, a beq that jumps back to the first one. The loop runs 10 times, so the beq is taken 9 times and...

Best unmarked candidates:

- part9.md:265 (0.21, Control Hazards, Solution 1: Stall): The slide's program is add 4, 5, 6 , then beq 1, 2, 40 , then lw 3, 300( 0) . The beq compares 1 and 2 ; if they are...
- part9.md:269 (0.20, Control Hazards, Solution 1: Stall): l18a-control-stall Slide 9 redrawn: the pipeline stalls one cycle after beq until the branch outcome is known at the...

### L18-12: Data Hazards

Preview: [../../web-content/slides/L18-12.webp](../../web-content/slides/L18-12.webp). Content words: 55.

```text
Data Hazards
Data hazard: instruction needs data from the result of a previous
instruction still executing in pipeline
Solution Forward data if possible…
2 4 6 8 10
Time Instruction pipeline diagram:
shade indicates use -
add $s0, $t0, $t1 IF ID EX MEM WB left=write, right=read
P rogra m
e xe cution 2 4 6 8 10
order T im e
(in instructions)
Without forwarding - RED line -
a dd $s0 , $ t0 , $t1 IF ID EX MEM WB
data has to go back in time;
With forwarding - GREEN line -
data is available in time
sub $ t2, $s0 , $ t3 IF ID EX M EM WB
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:335: Instructions often use a result that the instruction just before them computed. Slide 12 shows that waiting for the register file would cost time, and how to avoid the wait. The slide's definition...

Best unmarked candidates:

- part9.md:385 (0.69, The Load-Use Data Hazard): Two mistakes about data hazards - "Every dependence needs a stall." It is tempting after the load case. But on slide...
- part9.md:241 (0.62, Pipeline Hazards): - Time runs to the right in 2 ns clock cycles. Cycle 1 is 0 to 2 ns, cycle 2 is 2 to 4 ns, and in general cycle c...

### L18-13: Data Hazards

Preview: [../../web-content/slides/L18-13.webp](../../web-content/slides/L18-13.webp). Content words: 45. Flags: check.

```text
Data Hazards
Forwarding may not be enough
- e.g., if an R-type instruction following a load uses the result of the
load - called load-use data hazard
2 4 6 8 10 12 14
P rogra m Time
execution
order
(in instructions)
lw $ s0 , 2 0($t1) IF ID EX MEM WB
Without a stall it is impossible
to provide input to the sub
instruction in time
sub $ t2 , $ s0 , $ t3 IF ID EX MEM WB
2 4 6 8 10 12 14
P rogra m Time
execution
order
(in instructions)
With a one-stage stall, forwarding
lw $ s0 , 2 0($t1) IF ID
can get the data to the sub
EX MEM WB
instruction in time
bubble bubble bubble bubble bubble
sub $ t2 , $ s0 , $ t3 IF ID EX MEM WB
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:363: Forwarding saved the sub above because the sum existed in time. Slide 13 shows a case where the value does not exist in time at all. The slide writes: Forwarding may not be enough .

Best unmarked candidates:

- part9.md:371 (0.76, The Load-Use Data Hazard): Slide 14 repeats slide 13 and adds a second panel with one stall. A row of bubbles takes the place sub had, and sub...
- part9.md:373 (0.71, The Load-Use Data Hazard): l18a-load-use Slides 13 and 14 redrawn: without a stall the loaded value would have to go back in time (top); one...

### L18-14: Data Hazards

Preview: [../../web-content/slides/L18-14.webp](../../web-content/slides/L18-14.webp). Content words: 44.

```text
Data Hazards
Forwarding may not be enough
- e.g., if an R-type instruction following a load uses the result of the
load - called load-use data hazard
2 4 6 8 10 12 14
P rogra m Time
execution
order
(in instructions)
lw $ s0 , 2 0($t1) IF ID EX MEM WB
Without a stall it is impossible
to provide input to the sub
instruction in time
sub $ t2 , $ s0 , $ t3 IF ID EX MEM WB
2 4 6 8 10 12 14
P rogra m Time
execution
order
(in instructions)
With a one-stage stall, forwarding
lw $ s0 , 2 0($t1) IF ID
can get the data to the sub
EX MEM WB
instruction in time
bubble bubble bubble bubble bubble
sub $ t2 , $ s0 , $ t3 IF ID EX MEM WB
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:369: Slide 14 repeats slide 13 and adds a second panel with one stall. A row of bubbles takes the place sub had, and sub follows one cycle later, so its EX moves to cycle 5, from 8 to 10 ns. Now the...
- part9.md:517: Hazards in a four-instruction chain The pipeline forwards results as on slides 12 to 14. It runs this code: text lw t1, 0( t0) add t2, t1, t3 sub t4, t2, t5 sw t4, 8( t0) - (a) List every register...

Best unmarked candidates:

- part9.md:341 (0.33, Data Hazards and Forwarding): The slide's case is add s0, t0, t1 followed by sub t2, s0, t3 .
- part9.md:367 (0.31, The Load-Use Data Hazard): The case is lw s0, 20( t1) followed by sub t2, s0, t3 . The loaded word comes out of the data memory at the end of...

### L18-15: Reordering Code to Avoid Pipeline Stall

Preview: [../../web-content/slides/L18-15.webp](../../web-content/slides/L18-15.webp). Content words: 25.

```text
Reordering Code to Avoid Pipeline Stall
(Software Solution)
Example:
lw $t0, 0($t1)
lw $t2, 4($t1)
Data hazard
sw $t2, 0($t1)
sw $t0, 4($t1)
Reordered code:
lw $t0, 0($t1)
lw $t2, 4($t1)
sw $t0, 4($t1) Interchanged
sw $t2, 0($t1)
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:390: The hardware answer to a load-use hazard costs a cycle. Slide 15 , titled a "Software Solution", shows that the compiler can often remove the stall for free by changing the order of instructions.
- part9.md:571: Moving a load to remove stalls The pipeline forwards results as on slides 12 to 14, and a store needs its data in EX. It runs: text lw t1, 0( t0) lw t2, 4( t0) add t3, t1, t2 sw t3, 12( t0) lw t4,...

Best unmarked candidates:

- part9.md:367 (0.54, The Load-Use Data Hazard): The case is lw s0, 20( t1) followed by sub t2, s0, t3 . The loaded word comes out of the data memory at the end of...
- part9.md:519 (0.25, Reordering Code to Avoid a Stall): Hazards in a four-instruction chain The pipeline forwards results as on slides 12 to 14. It runs this code: text lw...

### L18-16: Pipelined Datapath

Preview: [../../web-content/slides/L18-16.webp](../../web-content/slides/L18-16.webp). Content words: 50. Flags: check.

```text
Pipelined Datapath
We now move to actually building a pipelined datapath
First recall the 5 steps in instruction execution
1. Instruction Fetch & PC Increment (IF)
2. Instruction Decode and Register Read (ID)
3. Execution or calculate address (EX)
4. Memory access (MEM)
5. Write result into register (WB)
Review: single-cycle processor
- All 5 steps done in a single clock cycle
- Dedicated hardware required for each step
What happens if we break the execution into multiple cycles, but keep the extra
hardware? 16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:637: So far the pipeline was only a timing picture. This section builds the hardware that can hold five instructions at once, starting from the single-cycle datapath.

Best unmarked candidates:

- part9.md:695 (0.67, Pipeline Registers): Slide 19 answers slide 16's question. If the hardware is kept and execution is broken into cycles, we may be able to...
- part9.md:744 (0.19, Pipeline Registers): The pipelined datapath is the single-cycle datapath cut into five stages, with a pipeline register at each cut. Only...

### L18-17: Pipelined Datapath

Preview: [../../web-content/slides/L18-17.webp](../../web-content/slides/L18-17.webp). Content words: 10. Flags: check.

```text
Pipelined Datapath
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:653: Slide 17 draws the single-cycle datapath with its control signals and cuts it with four blue vertical lines into five stages. Each unit goes to the stage that uses it:

Best unmarked candidates:

- part9.md:683 (0.68, The Five Stages on the Single-Cycle...): l18a-five-stages The single-cycle datapath of Slides 17 and 18 in block form, cut into the five stages IF, ID, EX,...
- part9.md:687 (0.62, The Five Stages on the Single-Cycle...): Read the drawing from left to right, one stage band at a time, with the units that slide 17 puts in each band....

### L18-18: Review - Single-Cycle Datapath "Steps"

Preview: [../../web-content/slides/L18-18.webp](../../web-content/slides/L18-18.webp). Content words: 44.

```text
Review - Single-Cycle Datapath "Steps"
ADD
4 ADD
PC <<2
Instruction I
ADDR RD
32 16 32
5 5 5
Instruction
Memory RN1 RN2 WN
RD1 Zero
Register File ALU
WD
RD2 M
U ADDR
X
Data
E Memory RD M
U
16 X 32 X
T WD
N
D
IF ID EX MEM WB
Instruction Fetch Instruction Decode Execute/ Address Calc. Memory Access Write Back
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:667: Slide 18 draws the same datapath in block form, without control lines, under the title "Review: Single-Cycle Datapath Steps". Its labels are short:

Best unmarked candidates:

- part9.md:643 (0.10, The Five Stages on the Single-Cycle...): Slide 16 recalls the five steps of an instruction by the stage names used since slide 4: IF, ID, EX, MEM and WB. It...
- part9.md:657 (0.10, The Five Stages on the Single-Cycle...): Stage Units in it on slide 17 :- :- IF PC, instruction memory, PC adder (PC + 4) ID register file (read), sign...

### L18-19: Pipelined Datapath - Key Idea

Preview: [../../web-content/slides/L18-19.webp](../../web-content/slides/L18-19.webp). Content words: 37.

```text
Pipelined Datapath - Key Idea
What happens if we break the execution into multiple cycles,
but keep the extra hardware?
- Answer: We may be able to start executing a new instruction at each
clock cycle - pipelining
…but we shall need extra registers to hold data between cycles
- pipeline registers
19
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:691: When a new instruction starts every cycle, the unit on your left is already working for the next instruction. So each instruction must carry its own values with it.

Best unmarked candidates:

- part9.md:651 (0.22, The Five Stages on the Single-Cycle...): The slide ends with the question that leads to the pipeline: what happens if we break the execution into multiple...
- part9.md:744 (0.11, Pipeline Registers): The pipelined datapath is the single-cycle datapath cut into five stages, with a pipeline register at each cut. Only...

### L18-20: Pipelined Datapath

Preview: [../../web-content/slides/L18-20.webp](../../web-content/slides/L18-20.webp). Content words: 41. Flags: check.

```text
Pipelined Datapath
Pipeline registers wide enough to hold data coming in
ADD
4 ADD
64 bits 128 bits
PC <<2 97 bits 64 bits
Instruction I
ADDR RD
32 16 32
5 5 5
Instruction
Memory RN1 RN2 WN
RD1
Zero
Register File ALU
WD
RD2 M
U ADDR
X
Data
E Memory RD M
U
16 X 32 X
T WD
N
D
IF/ID ID/EX EX/MEM MEM/WB
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:699: Slide 20 adds the four registers to the datapath, with the note "Pipeline registers wide enough to hold data coming in". It prints their widths: 64, 128, 97 and 64 bits. Each width is the sum of...

Best unmarked candidates:

- part9.md:958 (0.70, Quick Revision: Pipelining, Hazards...): Pipeline registers - The four pipeline registers are IF/ID , ID/EX , EX/MEM and MEM/WB , each named after ==the two...
- part9.md:830 (0.59, The Corrected Datapath for Every...): Pipeline register Width on slide 20 (bits) New width = old width + 5 (bits) :- :-: :- IF/ID 64 64 , unchanged: the...

### L18-21: Pipelined Datapath

Preview: [../../web-content/slides/L18-21.webp](../../web-content/slides/L18-21.webp). Content words: 47. Flags: check.

```text
Pipelined Datapath
Pipeline registers wide enough to hold data coming in
ADD
4 ADD
64 bits 128 bits
PC <<2 97 bits 64 bits
Instruction I
ADDR RD
32 16 32
5 5 5
Instruction
Memory RN1 RN2 WN
RD1
Zero
Register File ALU
WD
RD2 M
U ADDR
X
Data
E Memory RD M
U
16 X 32 X
T WD
N
D
IF/ID ID/EX EX/MEM MEM/WB
Only data flowing right to left may cause hazard…, why?
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:735: Slide 21 asks a question: Only data flowing right to left may cause hazard..., why? Most values move left to right, from one pipeline register to the next, one stage per cycle. Such a value always...

Best unmarked candidates:

- part9.md:701 (0.30, Pipeline Registers): Slide 20 adds the four registers to the datapath, with the note "Pipeline registers wide enough to hold data coming...
- part9.md:958 (0.27, Quick Revision: Pipelining, Hazards...): Pipeline registers - The four pipeline registers are IF/ID , ID/EX , EX/MEM and MEM/WB , each named after ==the two...

### L18-22: IF for Load, Store, …

Preview: [../../web-content/slides/L18-22.webp](../../web-content/slides/L18-22.webp). Content words: 10. Flags: check.

```text
IF for Load, Store, …
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:746: Slides 22 to 30 follow one load and one store through the pipelined datapath, one stage per slide. Watching which pipeline register each value goes into shows a fault in the datapath of slide 20.
- part9.md:760: A load through the five stages 1. IF, cycle 1 ( Slide 22 , "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes 0x0040 0000 + 4 = 0x0040 0004 ....

Best unmarked candidates:

- part9.md:806 (0.13, A Store in Five Stages): A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30...
- part9.md:808 (0.11, A Store in Five Stages): Given. sw s0, 24( t1) with t1 = 1000 and s0 = 55. After IF and ID, which run as in steps 1 and 2 of the load, ID/EX...

### L18-23: ID for Load, Store, …

Preview: [../../web-content/slides/L18-23.webp](../../web-content/slides/L18-23.webp). Content words: 11. Flags: check.

```text
ID for Load, Store, …
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:760: A load through the five stages 1. IF, cycle 1 ( Slide 22 , "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes 0x0040 0000 + 4 = 0x0040 0004 ....

Best unmarked candidates:

- part9.md:806 (0.18, A Store in Five Stages): A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30...
- part9.md:748 (0.12, Load and Store, Stage by Stage): Slides 22 to 30 follow one load and one store through the pipelined datapath, one stage per slide. Watching which...

### L18-24: EX for Load

Preview: [../../web-content/slides/L18-24.webp](../../web-content/slides/L18-24.webp). Content words: 10. Flags: check.

```text
EX for Load
24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:760: A load through the five stages 1. IF, cycle 1 ( Slide 22 , "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes 0x0040 0000 + 4 = 0x0040 0004 ....

Best unmarked candidates:

- part9.md:385 (0.08, The Load-Use Data Hazard): Two mistakes about data hazards - "Every dependence needs a stall." It is tempting after the load case. But on slide...
- part9.md:255 (0.07, Structural Hazards): Each row is one load, shifted one 2 ns cycle to the right of the row above. Start at the MEM box of the first row...

### L18-25: MEM for Load

Preview: [../../web-content/slides/L18-25.webp](../../web-content/slides/L18-25.webp). Content words: 10. Flags: check.

```text
MEM for Load
25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:760: A load through the five stages 1. IF, cycle 1 ( Slide 22 , "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes 0x0040 0000 + 4 = 0x0040 0004 ....

Best unmarked candidates:

- part9.md:377 (0.08, The Load-Use Data Hazard): In the top panel, start at the end of the load's MEM box, at 8 ns. Follow the red arrow to the start of sub 's EX...
- part9.md:367 (0.07, The Load-Use Data Hazard): The case is lw s0, 20( t1) followed by sub t2, s0, t3 . The loaded word comes out of the data memory at the end of...

### L18-26: WB for Load

Preview: [../../web-content/slides/L18-26.webp](../../web-content/slides/L18-26.webp). Content words: 13. Flags: check.

```text
WB for Load
Wrong
register
number
26
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:760: A load through the five stages 1. IF, cycle 1 ( Slide 22 , "IF for Load, Store, ..."). The instruction memory is read at the PC, 0x0040 0000. The PC adder computes 0x0040 0000 + 4 = 0x0040 0004 ....
- part9.md:784: Step 5 wrote 55 into "the register whose number is on the write register input". Slide 26 asks where that number comes from, and the answer shows a bug.

Best unmarked candidates:

- part9.md:796 (0.56, The Wrong Write Register and the Fix...): l18a-write-register-fix The write register bug of Slide 26 (left) and the corrected datapath for the load of Slide...
- part9.md:892 (0.53, The Corrected Datapath for Every...): Which register the buggy datapath writes On the datapath of slide 26, before the fix, the write register input WN...

### L18-27: Corrected Datapath for Load

Preview: [../../web-content/slides/L18-27.webp](../../web-content/slides/L18-27.webp). Content words: 11. Flags: check.

```text
Corrected Datapath for Load
27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:792: Slide 27 , "Corrected Datapath for Load", carries the 5-bit write register number with the load. The number goes from IF/ID into ID/EX in cycle 2, into EX/MEM in cycle 3 and into MEM/WB in cycle...

Best unmarked candidates:

- part9.md:822 (0.76, The Corrected Datapath for Every...): Slide 27 fixed the datapath for one load. Slides 31 and 32 show the same bug and the same fix on the block datapath,...
- part9.md:841 (0.24, The Corrected Datapath for Every...): l18a-corrected-datapath The corrected datapath of Slide 32: the 5-bit destination register number travels through...

### L18-28: EX for Store

Preview: [../../web-content/slides/L18-28.webp](../../web-content/slides/L18-28.webp). Content words: 10. Flags: check.

```text
EX for Store
28
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:804: A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30 show what differs after that.
- part9.md:810: A store after ID 1. EX, cycle 3 ( Slide 28 , "EX for Store"). The ALU computes the address: 1000 + 24 = 1024 . Read data 2, the 55, passes from ID/EX into EX/MEM , because MEM needs it as the data...
- part9.md:853: What a store leaves in the pipeline registers The instruction sw t3, 20( t4) is at address 0x0040 0008. t4 is register 12 and holds 400. t3 is register 11 and holds 77. It runs on the corrected...

Best unmarked candidates:

- part9.md:407 (0.53, Reordering Code to Avoid a Stall): Method. Two rules count the cycles. First, by the pipeline time formula with k = 5 , a program of N instructions...
- part9.md:534 (0.04, Reordering Code to Avoid a Stall): Given. The four instructions above, fetched in order from cycle 1. An ALU result exists at the end of EX, a loaded...

### L18-29: MEM for Store

Preview: [../../web-content/slides/L18-29.webp](../../web-content/slides/L18-29.webp). Content words: 10. Flags: check.

```text
MEM for Store
29
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:810: A store after ID 1. EX, cycle 3 ( Slide 28 , "EX for Store"). The ALU computes the address: 1000 + 24 = 1024 . Read data 2, the 55, passes from ID/EX into EX/MEM , because MEM needs it as the data...

Best unmarked candidates:

- part9.md:806 (0.04, A Store in Five Stages): A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30...
- part9.md:748 (0.04, Load and Store, Stage by Stage): Slides 22 to 30 follow one load and one store through the pipelined datapath, one stage per slide. Watching which...

### L18-30: WB for Store

Preview: [../../web-content/slides/L18-30.webp](../../web-content/slides/L18-30.webp). Content words: 10. Flags: check.

```text
WB for Store
30
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:810: A store after ID 1. EX, cycle 3 ( Slide 28 , "EX for Store"). The ALU computes the address: 1000 + 24 = 1024 . Read data 2, the 55, passes from ID/EX into EX/MEM , because MEM needs it as the data...

Best unmarked candidates:

- part10.md:392 (0.12, Nine-Cycle Pipelined Execution and...): Two mistakes when tracing pipelined control registers - Confusing the stage that generates a control bit with the...
- part9.md:806 (0.06, A Store in Five Stages): A store shares IF and ID with the load, because those two stages are the same for every instruction. Slides 28 to 30...

### L18-31: Bug in the Datapath

Preview: [../../web-content/slides/L18-31.webp](../../web-content/slides/L18-31.webp). Content words: 37. Flags: check.

```text
Bug in the Datapath
IF/ID ID/EX EX/MEM MEM/WB
ADD
4 ADD
PC <<2
Instruction I
ADDR RD
32 16 32
5 5 5
Instruction
Memory RN1 RN2 WN
RD1
Register File ALU
WD
RD2 M
U ADDR
X
Data
E Memory RD M
U
16 X 32 X
T WD
N
D
Write register number comes from another later instruction!
31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:820: Slide 27 fixed the datapath for one load. Slides 31 and 32 show the same bug and the same fix on the block datapath, for every instruction that writes a register.
- part9.md:890: Which register the buggy datapath writes On the datapath of slide 26, before the fix, the write register input WN takes bits 20 to 16 (the rt field) of the instruction in IF/ID . This code is...

Best unmarked candidates:

- part9.md:671 (0.12, The Five Stages on the Single-Cycle...): Label Meaning :- :- RN1 , RN2 read register number 1 and 2: the two registers the register file reads WN write...
- part9.md:727 (0.10, Pipeline Registers): l18a-pipeline-registers The datapath of Slide 20 with the four pipeline registers IF/ID, ID/EX, EX/MEM and MEM/WB...

### L18-32: Corrected Datapath

Preview: [../../web-content/slides/L18-32.webp](../../web-content/slides/L18-32.webp). Content words: 42. Flags: check.

```text
Corrected Datapath
IF/ID ID/EX EX/MEM MEM/WB
ADD
ADD
4 64 bits 133 bits
102 bits 69 bits
<<2
PC
ADDR RD 5
RN1 RD1
32
ALU Zero
Instruction RN2
5
Memory Register
5
WN File RD2 M
WD U ADDR
X
Data
E Memory RD M
U
16 X 32 X
T WD
N
5 D
Destination register number is also passed through ID/EX, EX/MEM
and MEM/WB registers, which are now wider by 5 bits
32
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part9.md:826: Slide 32 is titled "Corrected Datapath". The slide writes: Destination register number is also passed through ID/EX, EX/MEM and MEM/WB registers, which are now wider by 5 bits . It prints the new...

Best unmarked candidates:

- part9.md:862 (0.69, The Corrected Datapath for Every...): Given. sw t3, 20( t4) at 0x0040 0008; rs is t4 = register 12, holding 400; rt is t3 = register 11, holding 77;...
- part9.md:855 (0.67, The Corrected Datapath for Every...): What a store leaves in the pipeline registers The instruction sw t3, 20( t4) is at address 0x0040 0008. t4 is...

### L18-33: Pipelined Example

Preview: [../../web-content/slides/L18-33.webp](../../web-content/slides/L18-33.webp). Content words: 30.

```text
Pipelined Example
Consider the following instruction sequence:
lw $t0, 10($t1)
sw $t3, 20($t4)
add $t5, $t6, $t7
sub $t8, $t9, $t10
33
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:1: In the first half of the pipelining lecture, we inserted four pipeline registers ( IF/ID , ID/EX , EX/MEM and MEM/WB ) between the five stages of the single-cycle MIPS instruction set datapath. We...
- part10.md:5: Watching one instruction travel through five stages is straightforward, yet a real pipeline holds up to five different instructions at once. Architects use two complementary views to keep every...
- part10.md:9: Slide 33 introduces a hazard-free four-instruction sequence to trace across the five stages: Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM) and Write-Back (WB):

Best unmarked candidates:

- part10.md:210 (0.12, Multiple-Clock-Cycle Diagrams and...): Register-file sharing and the structural hazard of 4-stage R-type Consider how the Register File is shared in a...
- part10.md:540 (0.11, Nine-Cycle Pipelined Execution and...): Debugging an unpipelined RegWrite wire Suppose a student forgets to pass RegWrite through ID/EX , EX/MEM and MEM/WB...

### L18-34: Single-Clock-Cycle Diagram: Clock Cycle 1

Preview: [../../web-content/slides/L18-34.webp](../../web-content/slides/L18-34.webp). Content words: 13. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 1
LW
34
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:22: In Clock Cycle 1 ( Slide 34 ), lw enters IF , fetching its instruction from Instruction Memory and latching PC + 4 plus the instruction into IF/ID .

Best unmarked candidates:

- part10.md:34 (0.78, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-1-3 Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw...
- part10.md:46 (0.26, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...

### L18-35: Single-Clock-Cycle Diagram: Clock Cycle 2

Preview: [../../web-content/slides/L18-35.webp](../../web-content/slides/L18-35.webp). Content words: 14. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 2
SW LW
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:26: In Clock Cycle 2 ( Slide 35 ), lw advances to ID (reading t1 and sign-extending 10 into ID/EX ) while sw enters IF .

Best unmarked candidates:

- part10.md:34 (0.26, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-1-3 Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw...
- part10.md:46 (0.26, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...

### L18-36: Single-Clock-Cycle Diagram: Clock Cycle 3

Preview: [../../web-content/slides/L18-36.webp](../../web-content/slides/L18-36.webp). Content words: 15. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 3
ADD SW LW
36
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:30: In Clock Cycle 3 ( Slide 36 ), lw reaches EX to compute t1 + 10 in the Arithmetic Logic Unit (ALU), sw enters ID to read t4 , t3 and sign-extend 20 , and add enters IF . This opening ramp-up while...

Best unmarked candidates:

- part10.md:46 (0.26, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...
- part10.md:82 (0.24, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-6-8 Single-clock-cycle pipeline drain snapshots for Clock Cycles 6, 7 and 8 from Slides 39 to 41 as...

### L18-37: Single-Clock-Cycle Diagram: Clock Cycle 4

Preview: [../../web-content/slides/L18-37.webp](../../web-content/slides/L18-37.webp). Content words: 16. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 4
SUB ADD SW LW
37
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:42: In Clock Cycle 4 ( Slide 37 ), all four instructions are inside the pipeline simultaneously: sub is in IF , add is in ID , sw is in EX computing t4 + 20 , and lw is in MEM reading Data Memory at...

Best unmarked candidates:

- part10.md:34 (0.25, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-1-3 Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw...
- part10.md:82 (0.24, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-6-8 Single-clock-cycle pipeline drain snapshots for Clock Cycles 6, 7 and 8 from Slides 39 to 41 as...

### L18-38: Single-Clock-Cycle Diagram: Clock Cycle 5

Preview: [../../web-content/slides/L18-38.webp](../../web-content/slides/L18-38.webp). Content words: 16. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 5
SUB ADD SW LW
38
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:54: Clock Cycle 5 ( Slide 38 ) reveals an essential hardware trick. lw reaches WB and writes its loaded word into t0 in the Register File, while sub is in ID reading t9 and t10 from that very same...

Best unmarked candidates:

- part10.md:210 (0.68, Multiple-Clock-Cycle Diagrams and...): Register-file sharing and the structural hazard of 4-stage R-type Consider how the Register File is shared in a...
- part10.md:46 (0.28, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...

### L18-39: Single-Clock-Cycle Diagram: Clock Cycle 6

Preview: [../../web-content/slides/L18-39.webp](../../web-content/slides/L18-39.webp). Content words: 15. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 6
SUB ADD SW
39
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:70: In Clock Cycle 6 ( Slide 39 ), sub enters EX , add passes through MEM with no memory access, and sw occupies WB with no register write.

Best unmarked candidates:

- part10.md:82 (0.77, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-6-8 Single-clock-cycle pipeline drain snapshots for Clock Cycles 6, 7 and 8 from Slides 39 to 41 as...
- part10.md:46 (0.29, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...

### L18-40: Single-Clock-Cycle Diagram: Clock Cycle 7

Preview: [../../web-content/slides/L18-40.webp](../../web-content/slides/L18-40.webp). Content words: 14. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 7
SUB ADD
40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:74: In Clock Cycle 7 ( Slide 40 ), sub passes through MEM while add writes t5 in WB .

Best unmarked candidates:

- part10.md:46 (0.29, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...
- part10.md:34 (0.25, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-1-3 Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw...

### L18-41: Single-Clock-Cycle Diagram: Clock Cycle 8

Preview: [../../web-content/slides/L18-41.webp](../../web-content/slides/L18-41.webp). Content words: 13. Flags: check.

```text
Single-Clock-Cycle Diagram: Clock Cycle 8
SUB
41
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:78: In Clock Cycle 8 ( Slide 41 ), sub writes t8 in WB and the four-instruction sequence completes. Emptying the remaining instructions out of the stages at the end of a sequence is called pipeline...

Best unmarked candidates:

- part10.md:46 (0.26, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycle-4 Single-clock-cycle datapath snapshot at Clock Cycle 4 from Slide 37: sub in IF, add in ID, sw in EX...
- part10.md:34 (0.25, Single-Clock-Cycle Walkthrough of a...): l18b-scc-cycles-1-3 Single-clock-cycle pipeline snapshots for Clock Cycles 1, 2 and 3 from Slides 34 to 36 as lw, sw...

### L18-42: Alternative View - Multiple-Clock-Cycle Diagram

Preview: [../../web-content/slides/L18-42.webp](../../web-content/slides/L18-42.webp). Content words: 37.

```text
Alternative View - Multiple-Clock-Cycle Diagram
CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8
Time axis
lw $t0, 10($t1) IM REG ALU DM REG
sw $t3, 20($t4) IM REG ALU DM REG
add $t5, $t6, $t7 IM REG ALU DM REG
sub $t8, $t9, $t10 IM REG ALU DM REG
42
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:90: Drawing eight separate datapath schematics takes too much space for quick analysis. Slide 42 replaces those eight snapshots with one compact multiple-clock-cycle pipeline diagram , where time runs...
- part10.md:128: Drawing a multiple-clock-cycle diagram and reading stage occupancy Consider five independent MIPS instructions entering an ideal 5-stage pipeline one per cycle starting at CC 1 : 1. add s0, t0, t1...

Best unmarked candidates:

- part10.md:176 (0.63, Multiple-Clock-Cycle Diagrams and...): Ideal pipeline cycles and effective CPI as instruction count grows An ideal 5-stage pipeline (no stalls) executes N...
- part10.md:13 (0.29, Single-Clock-Cycle Walkthrough of a...): lw t0, 10( t1) sw t3, 20( t4) add t5, t6, t7 sub t8, t9, t10

### L18-43: Notes

Preview: [../../web-content/slides/L18-43.webp](../../web-content/slides/L18-43.webp). Content words: 48. Flags: check.

```text
Notes
One significant difference in the execution of an R-type instruction
between multicycle and pipelined implementations:
- Register write-back for the R-type instruction is the 5th (the last write-back)
pipeline stage vs. the 4th stage for the multicycle implementation. Why?
- Think of structural hazards when writing to the register file…
The essential difference between the pipeline and multicycle
implementations is the insertion of pipeline registers to decouple the
5 stages
The CPI of an ideal pipeline (no stalls) is 1. Why?
As we develop control for the pipeline keep in mind that we are not
considering jump - should not be too hard to implement!
43
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:106: Slide 43 highlights three key architectural lessons from comparing the pipelined design against the multicycle design of Multicycle Datapath Implementation :
- part10.md:174: Ideal pipeline cycles and effective CPI as instruction count grows An ideal 5-stage pipeline (no stalls) executes N independent MIPS instructions in N + 4 clock cycles. - (a) Compute total clock...
- part10.md:208: Register-file sharing and the structural hazard of 4-stage R-type Consider how the Register File is shared in a 5-stage MIPS pipeline. - (a) In Clock Cycle 5 of Slide 38 , lw t0, 10( t1) writes t0...

Best unmarked candidates:

- part9.md:259 (0.05, Structural Hazards): The slide's last line is: MIPS was designed to be pipelined: structural hazards are easy to avoid! The datapath...
- part10.md:591 (0.04, Quick Revision: Pipeline Diagrams...): Term Also written as Defined at Card text :- :- :- :- single-clock-cycle pipeline diagram l18b-pipeline-diagrams...

### L18-44: Recall Single-Cycle Control - the Datapath

Preview: [../../web-content/slides/L18-44.webp](../../web-content/slides/L18-44.webp). Content words: 47. Flags: check.

```text
Recall Single-Cycle Control - the Datapath
0
M
u
x
ALU
Add 1
result
Add
Shift PCSrc
RegDst left 2
4 Branch
MemRead
Instruction [31 26] MemtoReg
Control
ALUOp
MemWrite
ALUSrc
RegWrite
Instruction [25 21] Read
Read register 1
PC Read
address
Instruction [20 16] data 1
Read
register 2 Zero
Instruction
0 Registers Read ALU ALU
[31- 0] 0 Read
M Write data 2 result Address 1
Instruction u register M data
u M
memory x u
Instruction [15 11] Write x
1 Data x
data 1 memory 0
Write
data
16 32
Instruction [15 0] Sign
extend ALU
control
Instruction [5 0]
44
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:242: Each pipeline stage reuses the functional units of the single-cycle datapath, so we reuse the same control signals and pass them down the pipeline beside each instruction's data.
- part10.md:246: Slide 44 , Slide 45 and Slide 46 recall the single-cycle datapath, the ALU control truth table and the 9 main control lines ( RegDst , ALUSrc , MemtoReg , RegWrite , MemRead , MemWrite , Branch ,...

Best unmarked candidates:

- part10.md:283 (0.11, From Single-Cycle Control to...): Instruction EX : RegDst EX : ALUOp1 EX : ALUOp0 EX : ALUSrc M : Branch M : MemRead M : MemWrite WB : RegWrite WB :...
- part10.md:275 (0.09, From Single-Cycle Control to...): Read across the five shaded stage columns from left to right. Grey IF and blue ID need no stage control bits because...

### L18-45: Recall Single-Cycle - ALU Control

Preview: [../../web-content/slides/L18-45.webp](../../web-content/slides/L18-45.webp). Content words: 57. Flags: check.

```text
Recall Single-Cycle - ALU Control
Instruction AluOp Instruction Funct Field Desired ALU control
opcode operation ALU action input ALUOp Funct field Operation
LW 00 load word xxxxxx add 010 ALUOp1 ALUOp0 F5 F4 F3 F2 F1 F0
SW 00 store word xxxxxx add 010 0 0 X X X X X X 010
Branch eq 01 branch eq xxxxxx subtract 110 0 1 X X X X X X 110
R-type 10 add 100000 add 010 1 X X X 0 0 0 0 010
R-type 10 subtract 100010 subtract 110 1 X X X 0 0 1 0 110
R-type 10 AND 100100 and 000 1 X X X 0 1 0 0 000
1 X X X 0 1 0 1 001
R-type 10 OR 100101 or 001
1 X X X 1 0 1 0 111
R-type 10 set on less 101010 set on less 111
Truth table for ALU control bits
45
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:250: Recall from Slide 45 how ALUOp and the 6-bit funct field produce the 3-bit ALU operation: ALUOp = 00 forces add ( 010 ) for lw and sw , while ALUOp = 01 forces sub ( 110 ) for beq . When ALUOp =...

Best unmarked candidates:

- part10.md:248 (0.59, From Single-Cycle Control to...): Slide 44 , Slide 45 and Slide 46 recall the single-cycle datapath, the ALU control truth table and the 9 main...
- part10.md:476 (0.57, Nine-Cycle Pipelined Execution and...): Given. ID/EX carries the 32-bit sign-extended IR 15:0 alongside ALUOp 1:0 ; ALU control truth table from Slide 45 ....

### L18-46: Recall Single-Cycle - Control Signals

Preview: [../../web-content/slides/L18-46.webp](../../web-content/slides/L18-46.webp). Content words: 75. Flags: check.

```text
Recall Single-Cycle - Control Signals
Effect of control bits
Signal Name Effect when deasserted Effect when asserted
RegDst The register destination number for the The register destination number for the
Write register comes from the rt field (bits 20-16) Write register comes from the rd field (bits 15-11)
RegWrite None The register on the Write register input is written
with the value on the Write data input
AlLUSrc The second ALU operand comes from the The second ALU operand is the sign-extended,
second register file output (Read data 2) lower 16 bits of the instruction
PCSrc The PC is replaced by the output of the adder The PC is replaced by the output of the adder
that computes the value of PC + 4 that computes the branch target
MemRead None Data memory contents designated by the address
input are put on the first Read data output
MemWrite None Data memory contents designated by the address
input are replaced by the value of the Write data input
MemtoReg The value fed to the register Write data input The value fed to the register Write data input
comes from the ALU comes from the data memory
Memto- Reg Mem Mem
Instruction RegDst ALUSrc Reg Write Read Write Branch ALUOp1 ALUp0
Determining
R-format 1 0 0 1 0 0 0 1 0
Control bits lw 0 1 1 1 1 0 0 0 0
sw X 1 X 0 0 1 0 0 0
beq X 0 X 0 0 0 1 0 1 46
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:254: Slide 46 reviews the effect of each control bit when 0 versus 1 . Note that PCSrc is computed in MEM as Branch AND Zero rather than driven directly by Main Control.

Best unmarked candidates:

- part10.md:248 (0.65, From Single-Cycle Control to...): Slide 44 , Slide 45 and Slide 46 recall the single-cycle datapath, the ALU control truth table and the 9 main...
- part10.md:283 (0.14, From Single-Cycle Control to...): Instruction EX : RegDst EX : ALUOp1 EX : ALUOp0 EX : ALUSrc M : Branch M : MemRead M : MemWrite WB : RegWrite WB :...

### L18-47: Pipeline Control

Preview: [../../web-content/slides/L18-47.webp](../../web-content/slides/L18-47.webp). Content words: 46. Flags: check.

```text
Pipeline Control
Initial design - motivated by single-cycle datapath control - use the
same control signals
Observe:
- No separate write signal for the PC as it is written every cycle Will be modified
by hazard detection
- No separate write signals for the pipeline registers as they are written every unit!!
cycle
- No separate read signal for instruction memory as it is read every clock cycle
- No separate read signal for register file as it is read every clock cycle
Need to set control signals during each pipeline stage
Since control signals are associated with components active during a
single pipeline stage, can group control lines into five groups
according to pipeline stage
47
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:258: Slide 47 adapts these single-cycle control lines to the 5-stage pipeline with four immediate simplifications (noting that hazard-detection hardware later overrides the PC and IF/ID write enables...

Best unmarked candidates:

- part10.md:271 (0.70, From Single-Cycle Control to...): l18b-pipeline-control-1 Pipelined datapath with Control I from Slides 47 and 48 showing where each single-cycle...
- part10.md:406 (0.66, Nine-Cycle Pipelined Execution and...): Given. The 9 control signals generated in ID ( RegDst , ALUOp1 , ALUOp0 , ALUSrc , Branch , MemRead , MemWrite ,...

### L18-48: Pipelined Datapath with Control - I

Preview: [../../web-content/slides/L18-48.webp](../../web-content/slides/L18-48.webp). Content words: 49. Flags: check.

```text
Pipelined Datapath with Control - I
PCSrc
0
M
u
x
1
IF/ID ID/EX EX/MEM MEM/WB
Add
Add
4 Add result
Branch
Shift
RegWrite left 2
Read
Instruction
MemWrite
PC Address register 1 Read
Read data 1
ALUSrc MemtoReg
register 2 Zero
Zero
Instruction
Registers Read ALU ALU
memory Write 0 Read
data 2 result Address 1
register M data
u M
Data u
Write x memory
data x
1
0
Write
data
Instruction
[15- 0] 16 6
Sign 32 ALU
extend MemRead
Same control
control
Instruction
signals as the [20- 16]
0
single-cycle Instruction
M
u
ALUOp
datapath
[15- 11] x
1
RegDst 48
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:267: Slide 48 places those same 9 single-cycle control signals onto the pipelined datapath, revealing that each control signal drives hardware in only one specific stage ( EX , MEM or WB ). maps each...

Best unmarked candidates:

- part9.md:705 (0.20, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...
- part9.md:727 (0.19, Pipeline Registers): l18a-pipeline-registers The datapath of Slide 20 with the four pipeline registers IF/ID, ID/EX, EX/MEM and MEM/WB...

### L18-49: Pipeline Control Signals

Preview: [../../web-content/slides/L18-49.webp](../../web-content/slides/L18-49.webp). Content words: 43. Flags: check.

```text
Pipeline Control Signals
There are five stages in the pipeline
- Instruction fetch / PC increment Nothing to control as instruction memory
- Instruction decode / register fetch read and PC write are always enabled
- Execution / address calculation
- Memory access
- Write back
Execution/Address Write-back
Calculation stage control Memory access stage stage control
lines control lines lines
Reg ALU ALU ALU Mem Mem Reg Mem
Instruction Dst Op1 Op0 Src Branch Read Write write to Reg
R-format 1 1 0 0 0 0 0 1 0
lw 0 0 0 1 0 1 0 1 1
sw X 0 0 1 0 0 1 0 X
beq X 0 1 0 1 0 0 0 X
49
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:279: Slide 49 therefore groups the 9 control signals into three stage bundles ( EX , M and WB ) for each instruction class:
- part10.md:434: Pipeline control bit strings for sw and beq Using the stage-grouped control table from Slide 49 : - (a) Write the exact 4-bit EX string ( RegDst , ALUOp1 , ALUOp0 , ALUSrc ), 3-bit M string (...

Best unmarked candidates:

- part10.md:301 (0.69, From Single-Cycle Control to...): l18b-control-groups-regs Grouping control lines by stage and passing them forward through pipeline registers (Slides...
- part10.md:339 (0.62, Nine-Cycle Pipelined Execution and...): In the trace, before<i> denotes older instructions already in the pipeline before lw (shown with zeroed control...

### L18-50: Pipeline Control Implementation

Preview: [../../web-content/slides/L18-50.webp](../../web-content/slides/L18-50.webp). Content words: 42. Flags: check.

```text
Pipeline Control Implementation
Pass control signals along just like the data - extend each pipeline register to hold
needed control bits for succeeding stages
WB
Instruction
Control M WB
EX M WB
IF/ID ID/EX EX/MEM MEM/WB
Note: The 6-bit funct field of the instruction required in the EX stage to generate ALU
control can be retrieved as the 6 least significant bits of the immediate field which is sign-
extended and passed from the IF/ID register to the ID/EX register
50
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:290: Why can Main Control in ID not wire MemRead or RegWrite straight to MEM and WB ? Because by the time an instruction decoded in ID reaches MEM two cycles later, or WB three cycles later, Main...
- part10.md:397: Counting control bits across all four pipeline registers In the pipelined MIPS datapath with Control II ( and ): - (a) List every control signal stored in IF/ID , ID/EX , EX/MEM and MEM/WB , and...
- part10.md:467: Retrieving funct in EX and generating the 3-bit ALU operation On Slide 50 and , ALU control operates in the EX stage rather than ID . - (a) How does ALU control receive the 6-bit funct field IR...

Best unmarked candidates:

- part10.md:321 (0.19, From Single-Cycle Control to...): Carry control bits beside data inside the pipeline registers Main Control decodes every instruction once in ID ,...
- part10.md:281 (0.18, From Single-Cycle Control to...): Slide 49 therefore groups the 9 control signals into three stage bundles ( EX , M and WB ) for each instruction class:

### L18-51: Pipelined Datapath with Control - II

Preview: [../../web-content/slides/L18-51.webp](../../web-content/slides/L18-51.webp). Content words: 50. Flags: check.

```text
Pipelined Datapath with Control - II
PCSrc
ID/EX
0
M
u WB
x EX/MEM
1
Control M WB
MEM/WB
EX M WB
IF/ID
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
MemtoReg
Read
Instruction
PC Address register 1 Read
Read data 1
register 2 Zero
Instruction
Registers Read ALU ALU
memory Write 0 Read
data 2 result Address data 1
register M
u Data M
Write x memory u
data x
1
0
Write
data
Control signals
Instruction 16 32 6
[15- 0] Sign ALU MemRead
emanate from
extend control
Instruction
the control [20- 16]
0 ALUOp
portions of the Instruction
M
u
x
pipeline registers [15- 11]
1
RegDst
51
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:309: Slide 51 integrates these control fields into the complete pipelined MIPS datapath with Control II . Every control wire now emanates directly from the matching pipeline register ( ID/EX for EX ,...
- part10.md:538: Debugging an unpipelined RegWrite wire Suppose a student forgets to pass RegWrite through ID/EX , EX/MEM and MEM/WB , and instead wires RegWrite directly from the Control unit in ID to the...

Best unmarked candidates:

- part9.md:705 (0.18, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...
- part9.md:727 (0.16, Pipeline Registers): l18a-pipeline-registers The datapath of Slide 20 with the four pipeline registers IF/ID, ID/EX, EX/MEM and MEM/WB...

### L18-52: Pipelined Execution and Control

Preview: [../../web-content/slides/L18-52.webp](../../web-content/slides/L18-52.webp). Content words: 26. Flags: check.

```text
Pipelined Execution and Control
Instruction sequence:
lw $10, 20($1)
sub $11, $2, $3
and $12, $4, $7
or $13, $6, $7
add $14, $8, $9
Label "before<i>" means ith
instruction before lw
52
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:325: Slide 52 through Slide 61 trace a five-instruction sequence across nine clock cycles ( Clock 1 to Clock 9 ), showing the exact WB , M and EX control bit strings and destination register numbers...

Best unmarked candidates:

- part10.md:502 (0.79, Nine-Cycle Pipelined Execution and...): Reading pipeline register contents and control bits at Clock Cycle 6 Consider the five-instruction sequence from...
- part10.md:384 (0.76, Nine-Cycle Pipelined Execution and...): l18b-control-trace-5-seq Nine-cycle pipelined execution and control trace from Slides 52 to 61 for the...

### L18-53: I F : lw $ 1 0 , 2 0 ( $ 1 ) ID : b e fo r e < 1 > E X : b e fo re < 2 > M E M : b e fo r e < 3 > W B : b e fo re < 4 >

Preview: [../../web-content/slides/L18-53.webp](../../web-content/slides/L18-53.webp). Content words: 48. Flags: check.

```text
I F : lw $ 1 0 , 2 0 ( $ 1 ) ID : b e fo r e < 1 > E X : b e fo re < 2 > M E M : b e fo r e < 3 > W B : b e fo re < 4 >
IF/ID ID/EX EX/MEM MEM/WB
0
M 00 00
u WB
x
1 000 000 00
Control M WB
0 0 0
0000 00 0
EX M WB 0
0 0
Add
Add
4 Add result
RegWrite
Branch
Shift
MemWrite
left 2
ALUSrc
MemtoReg
Read
Instruction
PC Address register 1 Read
Read data 1
register 2 Zero
Instruction
Registers Read ALU ALU
memory Write 0 Read
data 2 result Address 1
register M data
Data M
u
Write x memory u
data x
1
0
Write
data
Instruction
[15- 0] Sign ALU MemRead
extend control
Instruction
[20-16]
0 ALUOp
M
Instruction u
[15-11] x
C lo c k 1 1
RegDst
53
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:346: - Clock 1 ( Slide 53 ): lw 10, 20( 1) enters IF ; before<1> through before<4> occupy ID to WB .

Best unmarked candidates:

- part9.md:705 (0.07, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...
- part10.md:406 (0.06, Nine-Cycle Pipelined Execution and...): Given. The 9 control signals generated in ID ( RegDst , ALUOp1 , ALUOp0 , ALUSrc , Branch , MemRead , MemWrite ,...

### L18-54: IF : s u b $ 1 1 , $ 2 , $ 3 I D : lw $ 1 0 , 2 0 ( $ 1 ) E X : b e fo re < 1 > M E M : b e fo r e < 2 > W B : b e f o re < 3 >

Preview: [../../web-content/slides/L18-54.webp](../../web-content/slides/L18-54.webp). Content words: 51. Flags: check.

```text
IF : s u b $ 1 1 , $ 2 , $ 3 I D : lw $ 1 0 , 2 0 ( $ 1 ) E X : b e fo re < 1 > M E M : b e fo r e < 2 > W B : b e f o re < 3 >
IF/ID ID/EX EX/MEM MEM/WB
0
M 11 00
u WB
x
1 lw 010 000 00
Control M WB
0 0 0
0001 00 0
EX M WB 0
0 0
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
1
I nstruction MemtoReg
Read
register 1
PC Address Read $1
X data 1
Read
register 2 Zero
Instruction
Registers Read $X ALU ALU
memory Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
20 [15- 0] Sign 20 ALU MemRead
extend control
Instruction
10 [20-16] 10
0 ALUOp
M
Instruction u
X [15-11] X x
C lo c k 2 1
RegDst
54
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:350: - Clock 2 ( Slide 54 ): sub 11, 2, 3 enters IF ; lw decodes in ID , generating WB = 11 , M = 010 , EX = 0001 , reading 1 , sign-extending 20 , and passing destination candidate 10 ( rt ) into ID/EX .

Best unmarked candidates:

- part10.md:283 (0.06, From Single-Cycle Control to...): Instruction EX : RegDst EX : ALUOp1 EX : ALUOp0 EX : ALUSrc M : Branch M : MemRead M : MemWrite WB : RegWrite WB :...
- part9.md:705 (0.06, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...

### L18-55: IF : a n d $ 1 2 , $ 4 , $ 5 ID : s u b $ 1 1 , $ 2 , $ 3 E X : lw $ 1 0 , . . . M E M : b e fo r e < 1 > W B : b e fo r e < 2 >

Preview: [../../web-content/slides/L18-55.webp](../../web-content/slides/L18-55.webp). Content words: 51. Flags: check.

```text
IF : a n d $ 1 2 , $ 4 , $ 5 ID : s u b $ 1 1 , $ 2 , $ 3 E X : lw $ 1 0 , . . . M E M : b e fo r e < 1 > W B : b e fo r e < 2 >
IF/ID ID/EX EX/MEM MEM/WB
0
M 10 11
u WB
x
1 sub 000 010 00
Control M WB
0 0 0
1100 00 0
EX M WB 0
1 0
Add
Add
4 Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
2
I nstruction MemtoReg
Read
PC Address register 1 Read $2 $1
3 Read data 1
register 2 Zero
Instruction
Registers Read $3 ALU ALU
memory Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
X [15-0] Sign X 20 ALU MemRead
extend control
Instruction
X [20-16] X 10
0 ALUOp
M
Instruction u
11 [15-11] 11 x
C lo c k 3 1
RegDst
55
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:354: - Clock 3 ( Slide 55 ): and 12, 4, 5 enters IF , while sub decodes in ID with WB = 10 , M = 000 , EX = 1100 , reading 2 , 3 and rd = 11 . Meanwhile lw executes in EX using EX = 0001 so ALUSrc = 1...

Best unmarked candidates:

- part10.md:337 (0.51, Nine-Cycle Pipelined Execution and...): Watch for two source-operand print errata in the slides for the third instruction ( and ): Slide 52 lists it as and...
- part10.md:406 (0.06, Nine-Cycle Pipelined Execution and...): Given. The 9 control signals generated in ID ( RegDst , ALUOp1 , ALUOp0 , ALUSrc , Branch , MemRead , MemWrite ,...

### L18-56: IF : o r $ 1 3 , $ 6 , $ 7 ID : a n d $ 1 2 , $ 2 , $ 3 E X : sub $1 1, . . . M E M : lw $ 1 0 , . . . W B : b e fo r e < 1 >

Preview: [../../web-content/slides/L18-56.webp](../../web-content/slides/L18-56.webp). Content words: 49. Flags: check.

```text
IF : o r $ 1 3 , $ 6 , $ 7 ID : a n d $ 1 2 , $ 2 , $ 3 E X : sub $1 1, . . . M E M : lw $ 1 0 , . . . W B : b e fo r e < 1 >
IF/ID ID/EX EX/MEM MEM/WB
0
M 10 10
u WB
x
1 and 000 000 11
Control M WB
1 0 0
1100 10 1
EX M WB 0
0 0
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
4
Instruction MemtoReg
Read
register 1
PC Address Read $4 $2
5 data 1
Read
register 2 Zero
Instruction
Registers Read $5 $3 ALU ALU
memory Write 0 Address Read
data 2 result 1
register M data
u Data M
Write x u
memory x
data 1
0
Write
data
Instruction
X [15-0] Sign X ALU MemRead
extend control
Instruction
X [20-16] X
0 ALUOp
M 10
Instruction u
12 [15-11] 12 11 x
C lo c k 4 1
RegDst
56
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:358: - Clock 4 ( Slide 56 ): or 13, 6, 7 enters IF , and and decodes in ID reading 4 , 5 and rd = 12 . Meanwhile sub executes in EX using EX = 1100 to compute 2 - 3 with RegDst = 1 picking 11 , and lw...

Best unmarked candidates:

- part10.md:337 (0.52, Nine-Cycle Pipelined Execution and...): Watch for two source-operand print errata in the slides for the third instruction ( and ): Slide 52 lists it as and...
- part9.md:705 (0.07, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...

### L18-57: IF : a dd $ 1 4 , $ 8 , $ 9 ID : o r $ 1 3 , $ 6 , $ 7 E X : and $12, . . . M E M : sub $1 1, . . . W B : lw $ 1 0 , . . .

Preview: [../../web-content/slides/L18-57.webp](../../web-content/slides/L18-57.webp). Content words: 50. Flags: check.

```text
IF : a dd $ 1 4 , $ 8 , $ 9 ID : o r $ 1 3 , $ 6 , $ 7 E X : and $12, . . . M E M : sub $1 1, . . . W B : lw $ 1 0 , . . .
IF/ID ID/EX EX/MEM MEM/WB
0
M 10 10
u WB
x
1 or 000 000 10
Control M WB
1 0 1
1100 10 0
EX M WB 1
0 0
Add
Add
4 Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
6
MemtoReg
Read
Instruction
PC Address register 1 Read $6 $4
7 Read data 1
register 2 Zero
Instruction $5
Registers Read $7 ALU ALU
memory 10 Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
X [15-0] Sign X ALU MemRead
extend control
Instruction
X [20-16] X
0 ALUOp
M 11 10
Instruction u
13 [15-11] 13 12 x
C lo c k 5 1
RegDst
57
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:362: - Clock 5 ( Slide 57 ): All five instructions are now active: add 14, 8, 9 is in IF , or is in ID with rd = 13 , and and is in EX computing 4 & 5 with rd = 12 . In the final two stages, sub passes...

Best unmarked candidates:

- part10.md:337 (0.52, Nine-Cycle Pipelined Execution and...): Watch for two source-operand print errata in the slides for the third instruction ( and ): Slide 52 lists it as and...
- part9.md:705 (0.07, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...

### L18-58: I F : a fte r< 1 > ID : a d d $ 1 4 , $ 8 , $ 9 E X : or $13 , . . . M E M : and $12, . . . W B : su b $ 1 1 , . . .

Preview: [../../web-content/slides/L18-58.webp](../../web-content/slides/L18-58.webp). Content words: 50. Flags: check.

```text
I F : a fte r< 1 > ID : a d d $ 1 4 , $ 8 , $ 9 E X : or $13 , . . . M E M : and $12, . . . W B : su b $ 1 1 , . . .
IF/ID ID/EX EX/MEM MEM/WB
0
M 10 10
u WB
x
1 add 000 000 10
Control M WB
1 0 1
1100 10 0
EX M WB 0
0 0
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
8
Instruction MemtoReg
Read
register 1
PC Address Read $8 $6
9 data 1
Read
register 2 Zero
Instruction
Registers Read $9 $7 ALU ALU
memory 11 Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
X [15-0] Sign X ALU MemRead
extend control
Instruction
X [20-16] X
0 ALUOp
M 12 11
Instruction u
14 [15-11] 14 13 x
C lo c k 6 1
RegDst
58
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:366: - Clock 6 ( Slide 58 ): after<1> enters IF , add decodes in ID with rd = 14 , and or executes 6 7 in EX with rd = 13 . Meanwhile and passes MEM with M = 000 and dest 12 , while sub writes its ALU...
- part10.md:500: Reading pipeline register contents and control bits at Clock Cycle 6 Consider the five-instruction sequence from Slide 52 ( lw 10, 20( 1) , sub 11, 2, 3 , and 12, 4, 5 , or 13, 6, 7 , add 14, 8, 9...

Best unmarked candidates:

- part9.md:705 (0.07, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...
- part10.md:406 (0.07, Nine-Cycle Pipelined Execution and...): Given. The 9 control signals generated in ID ( RegDst , ALUOp1 , ALUOp0 , ALUSrc , Branch , MemRead , MemWrite ,...

### L18-59: I F : a fte r < 2 > I D : a fte r< 1 > E X : add $ 14, . . . M E M : or $ 1 3 , . . . W B: and $1 2, . . .

Preview: [../../web-content/slides/L18-59.webp](../../web-content/slides/L18-59.webp). Content words: 50. Flags: check.

```text
I F : a fte r < 2 > I D : a fte r< 1 > E X : add $ 14, . . . M E M : or $ 1 3 , . . . W B: and $1 2, . . .
IF/ID ID/EX EX/MEM MEM/WB
0
M 00 10
u WB
x
1 000 000 10
Control M WB
1 0 1
0000 10 0
EX M WB 0
0 0
Add
Add
4 Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
MemtoReg
Read
Instruction
PC Address register 1 Read $8
Read data 1
register 2 Zero
Instruction $9
Registers Read ALU ALU
memory 12 Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
[15-0] Sign ALU MemRead
extend control
Instruction
[20-16]
0 ALUOp
M 13 12
Instruction u
[15-11] 14 x
C lo c k 7 1
RegDst
59
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:370: - Clock 7 ( Slide 59 ): add executes 8 + 9 in EX ( rd = 14 ); or passes MEM ( M = 000 , dest 13 ); and writes 12 in WB ( WB = 10 ).

Best unmarked candidates:

- part10.md:509 (0.07, Nine-Cycle Pipelined Execution and...): Given. Five-instruction sequence starting with lw 10 in CC 1 , followed by sub 11 ( CC 2 ), and 12 ( CC 3 ), or 13 (...
- part9.md:705 (0.07, Pipeline Registers): Pipeline register Fields it holds, from the stage on its left Why a later stage needs them :- :- :- IF/ID...

### L18-60: I F : a fte r < 3 > I D : a fte r< 2 > E X : a fte r < 1 > M E M : add $14, . . . W B : or $ 13 , . . .

Preview: [../../web-content/slides/L18-60.webp](../../web-content/slides/L18-60.webp). Content words: 49. Flags: check.

```text
I F : a fte r < 3 > I D : a fte r< 2 > E X : a fte r < 1 > M E M : add $14, . . . W B : or $ 13 , . . .
IF/ID ID/EX EX/MEM MEM/WB
0
M 00 00
u WB
x
1 000 000 10
Control M WB
0 0 1
0000 00 0
EX M WB 0
0 0
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
Instruction MemtoReg
Read
PC Address register 1
Read
data 1
Read
register 2 Zero
Instruction
Registers Read ALU ALU
memory 13 Write 0 Read
data 2 result Address 1
register M data
u Data M
Write x memory u
data x
1
0
Write
data
Instruction
[15-0] Sign ALU MemRead
extend control
Instruction
[20-16]
0 ALUOp
M 14 13
Instruction u
[15-11] x
C lo c k 8 1
RegDst
60
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:374: - Clock 8 ( Slide 60 ): add passes MEM ( M = 000 , dest 14 ); or writes 13 in WB ( WB = 10 ).

Best unmarked candidates:

- part10.md:502 (0.07, Nine-Cycle Pipelined Execution and...): Reading pipeline register contents and control bits at Clock Cycle 6 Consider the five-instruction sequence from...
- part10.md:509 (0.07, Nine-Cycle Pipelined Execution and...): Given. Five-instruction sequence starting with lw 10 in CC 1 , followed by sub 11 ( CC 2 ), and 12 ( CC 3 ), or 13 (...

### L18-61: Pipelined Execution and Control

Preview: [../../web-content/slides/L18-61.webp](../../web-content/slides/L18-61.webp). Content words: 51. Flags: check.

```text
Pipelined Execution and Control
I F : a ft e r < 4 > I D : a fte r < 3 > E X : a f te r < 2 > M E M : a f te r < 1 > W B: add $1 4, . . .
IF/ID ID/EX EX/MEM MEM/WB
0
M 00 00
u WB
x
1 000 000 00
Control M WB
0 0 1
0000 00 0
EX M WB 0
0 0
Add
4 Add
Add result
RegWrite
Shift Branch
MemWrite
left 2
ALUSrc
Instruction MemtoReg
Read
PC Address register 1 Read
Read data 1
register 2 Zero
Instruction
Registers Read ALU ALU
memory 14 Write 0 Read
data 2 result Address data 1
register M M
u Data
Write x memory u
data x
1 0
Write
data
Instruction
[15-0] Sign ALU MemRead
extend control
Instruction
[20-16]
0 ALUOp
M 14
Instruction u
[15-11] x
C lo c k 9 1
RegDst
61
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part10.md:378: - Clock 9 ( Slide 61 ): add writes 14 in WB ( WB = 10 ), completing all five instructions in 9 clock cycles!

Best unmarked candidates:

- part10.md:327 (0.68, Nine-Cycle Pipelined Execution and...): Slide 52 through Slide 61 trace a five-instruction sequence across nine clock cycles ( Clock 1 to Clock 9 ), showing...
- part10.md:376 (0.21, Nine-Cycle Pipelined Execution and...): - Clock 8 ( Slide 60 ): add passes MEM ( M = 000 , dest 14 ); or writes 13 in WB ( WB = 10 ).

### L18-62: Thank You!

Preview: [../../web-content/slides/L18-62.webp](../../web-content/slides/L18-62.webp). Content words: 9. Flags: skipped.

```text
Thank You!
62
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part10.md:294 (0.00, From Single-Cycle Control to...): - IF/ID : 0 control bits (control is generated during ID from IR 31:26 ). - ID/EX : 9 control bits ( EX = 4 bits, M...
- part10.md:321 (0.00, From Single-Cycle Control to...): Carry control bits beside data inside the pipeline registers Main Control decodes every instruction once in ID ,...
