# Slide coverage audit

Generated 2026-12-06 by `node web-app/scripts/slide-audit.ts` from the `{slides:...}` markers in `web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. Rerunning it regenerates every column except Verdict, which is kept per slide.

How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.

Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide's content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.

| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |
|---|---|---|---|---|---|---|---|
| L21-1 | Computer Architecture (CS F342) | 116 | part11.md:1 | 0% | 46% | check |  |
| L21-2 | Today's Agenda | 141 | part11.md:16 | 24% | 82% | check |  |
| L21-3 | Revisiting Hazards | 206 | part11.md:16 | 25% | 65% | check |  |
| L21-4 | Data Hazards and Forwarding | 510 | part11.md:20, part11.md:957 | 67% | 93% |  |  |
| L21-5 | Software Solution | 536 | part11.md:67, part11.md:102 | 71% | 88% |  |  |
| L21-6 | Hardware Solution: Forwarding | 229 | part11.md:157 | 54% | 88% | check |  |
| L21-7 | Pipelined Datapath with Control II (as before) | 538 | part11.md:167 | 37% | 78% | check |  |
| L21-8 | Hazard Detection | 669 | part11.md:179 | 69% | 94% |  |  |
| L21-9 | Data Forwarding | 591 | part11.md:221 | 58% | 92% | check |  |
| L21-10 | Forwarding Hardware | 69 | part11.md:249 | 30% | 70% | check |  |
| L21-11 | Forwarding Hardware: Multiplexor Control | 601 | part11.md:261 | 70% | 88% |  |  |
| L21-12 | Data Hazard: Detection and Forwarding | 467 | part11.md:280, part11.md:489, part11.md:760 | 61% | 85% |  |  |
| L21-13 | Data Hazard: Detection and Forwarding | 786 | part11.md:299, part11.md:804, part11.md:907 | 74% | 92% |  |  |
| L21-14 | Forwarding Hardware with Control | 562 | part11.md:353 | 72% | 89% |  |  |
| L21-15 | Forwarding | 121 | part11.md:379, part11.md:436 | 38% | 77% | check |  |
| L21-16 | or $4, $4, $2 and $4 , $2, $5 sub $ 2 , $ 1 , $ 3 b e fo re < 1 > b e fo re < 2 > | 287 | part11.md:407 | 41% | 76% | check |  |
| L21-17 | a dd $9 , $ 4, $2 or $ 4 , $ 4, $ 2 a nd $4 , $ 2, $5 sub $ 2, . . . b e fo r e < 1 > | 290 | part11.md:407 | 40% | 70% | check |  |
| L21-18 | a fte r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $ 4, . . . sub $ 2 , . . . | 290 | part11.md:407 | 41% | 72% | check |  |
| L21-19 | a f te r < 2 > a f te r < 1 > a dd $9 , $ 4, $2 or $4, . . . and $4, . . . | 276 | part11.md:407 | 41% | 72% | check |  |
| L21-20 | Data Hazards and Stalls | 579 | part11.md:528 | 58% | 92% | check |  |
| L21-21 | Pipelined Datapath with Control II (as before) | 540 | part11.md:167, part11.md:558 | 47% | 86% | check |  |
| L21-22 | Hazard Detection Logic to Stall | 375 | part11.md:566, part11.md:707, part11.md:880 | 63% | 90% |  |  |
| L21-23 | Mechanics of Stalling | 859 | part11.md:584, part11.md:859 | 58% | 89% | check |  |
| L21-24 | Hazard Detection Unit ID/EX.MemRead | 499 | part11.md:600 | 51% | 88% | check |  |
| L21-25 | Stalling Resolves a Hazard | 576 | part11.md:614 | 43% | 89% | check |  |
| L21-26 | Stall/Bubble in the Pipeline | 93 | part11.md:624 | 33% | 75% | check |  |
| L21-27 | Stall/Bubble in the Pipeline | 94 | part11.md:628 | 33% | 75% | check |  |
| L21-28 | Stalling | 130 | part11.md:640 | 33% | 80% | check |  |
| L21-29 | a nd $ 4, $2 , $ 5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo re < 2 > b e fo re < 3 > | 359 | part11.md:670 | 44% | 78% | check |  |
| L21-30 | or $4, $4, $2 a nd $4 , $ 2, $5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo r e < 2 > | 385 | part11.md:670 | 45% | 76% | check |  |
| L21-31 | or $4 , $ 4, $2 a nd $ 4, $2 , $ 5 b u b b le lw $ 2 , . . . b e fo r e < 1 > | 366 | part11.md:670 | 45% | 75% | check |  |
| L21-32 | add $9, $4, $2 or $4, $4, $2 and $4, $2, $5 b u b b le lw $ 2 , . . . | 370 | part11.md:670 | 47% | 78% | check |  |
| L21-33 | a f te r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $4 , . . . b u b b le | 367 | part11.md:670 | 44% | 72% | check |  |
| L21-34 | a f te r < 2 > a ft e r < 1 > add $9, $4, $2 or $4, . . . a nd $ 4 , . . . | 358 | part11.md:670 | 43% | 68% | check |  |
| L21-35 | Control (or Branch) Instructions PCSrc | 658 | part12.md:1, part12.md:5, part12.md:7 | 30% | 87% | check |  |
| L21-36 | Control (or Branch) Hazards | 603 | part12.md:11 | 41% | 92% | check |  |
| L21-37 | Predicting Branch-not-taken: | 471 | part12.md:27 | 53% | 94% | check |  |
| L21-38 | Optimizing the Pipeline to Reduce | 873 | part12.md:97, part12.md:99 | 51% | 86% | check |  |
| L21-39 | Flushing on Misprediction | 447 | part12.md:107 | 29% | 90% | check |  |
| L21-40 | Optimized Datapath for Branch | 451 | part12.md:111 | 43% | 90% | check |  |
| L21-41 | Reducing Branch Delay | 270 | part12.md:123 | 52% | 88% | check |  |
| L21-42 | Example: Branch Taken | 70 | part12.md:137 | 18% | 73% | check |  |
| L21-43 | Example: Branch Taken | 70 | part12.md:141 | 36% | 73% | check |  |
| L21-44 | Data Hazards for Branches | 406 | part12.md:206, part12.md:210 | 65% | 91% |  |  |
| L21-45 | Data Hazards for Branches | 258 | part12.md:229 | 75% | 91% |  |  |
| L21-46 | Data Hazards for Branches | 232 | part12.md:247 | 73% | 90% |  |  |
| L21-47 | Simple Example: Comparing Performance | 552 | part12.md:301, part12.md:303 | 49% | 91% | check |  |
| L21-48 | Simple Example: Comparing Performance | 575 | part12.md:310, part12.md:327 | 65% | 93% |  |  |
| L21-49 | Thank You! | 60 |  |  | 67% | skipped |  |
| L25-1 | Computer Architecture (CS F342) | 116 | part13.md:1 | 0% | 46% | check |  |
| L25-2 | Today's Agenda | 165 | part13.md:5 | 53% | 84% | check |  |
| L25-3 | Delayed Branch Technique | 231 | part13.md:9, part13.md:66 | 75% | 85% |  |  |
| L25-4 | Static Prediction | 320 | part13.md:54 | 85% | 88% |  |  |
| L25-5 | Dynamic prediction: 1-bit Predictor | 418 | part13.md:106 | 68% | 85% |  |  |
| L25-6 | Dynamic prediction:1-bit Predictor | 657 | part13.md:124, part13.md:272 | 79% | 94% |  |  |
| L25-7 | Dynamic prediction: 2-bit Predictor | 284 | part13.md:173 | 58% | 92% | check |  |
| L25-8 | 2-bit Predictor Statistics | 182 | part13.md:333 | 71% | 86% |  |  |
| L25-9 | 2-bit Predictor Statistics | 185 | part13.md:358 | 56% | 83% | check |  |
| L25-10 | n-bit Predictors | 354 | part13.md:379 | 69% | 77% |  |  |
| L25-11 | Correlating Predictors | 751 | part13.md:476 | 63% | 88% |  |  |
| L25-12 | Correlating Predictors | 504 | part13.md:488 | 70% | 90% |  |  |
| L25-13 | Correlating Predictors: Simple Example | 375 | part13.md:525 | 57% | 90% | check |  |
| L25-14 | Correlating Predictors: Impact of Ignoring | 432 | part13.md:552 | 37% | 90% | check |  |
| L25-15 | Correlating Predictors: | 750 | part13.md:579 | 58% | 83% | check |  |
| L25-16 | Correlating Predictors: (m,n) Predictors | 609 | part13.md:691 | 50% | 88% | check |  |
| L25-17 | (2,2) Correlating Branch Predictors | 55 | part13.md:701 | 33% | 67% | check |  |
| L25-18 | (2, 1) Correlating Branch Predictors | 201 | part13.md:705 | 47% | 88% | check |  |
| L25-19 | Example of (2,2) Correlating Predictor | 57 | part13.md:718 | 33% | 67% | check |  |
| L25-20 | Accuracy of Correlating Predictors [..2] | 285 | part13.md:732 | 84% | 89% |  |  |
| L25-21 | Example: BHT Size | 457 | part13.md:765 | 65% | 92% |  |  |
| L25-22 | Tournament Predictors | 357 | part13.md:850 | 76% | 88% |  |  |
| L25-23 | Tournament Predictor in Alpha 21264 | 394 | part13.md:856 | 74% | 90% |  |  |
| L25-24 | Tournament Predictor in Alpha 21264 | 476 | part13.md:873 | 76% | 84% |  |  |
| L25-25 | Tournament Predictor in Alpha 21264 | 111 | part13.md:890 | 80% | 87% |  |  |
| L25-26 | 8x2 GPT | 158 | part13.md:924 | 80% | 84% |  |  |
| L25-27 | 8x2 GPT | 150 | part13.md:980 | 63% | 83% |  |  |
| L25-28 | 8x2 GPT | 155 | part13.md:980 | 64% | 84% |  |  |
| L25-29 | Branch Outcome 8x2 GPT | 169 | part13.md:980 | 65% | 85% |  |  |
| L25-30 | Branch Outcome 8x2 GPT | 167 | part13.md:980 | 64% | 84% |  |  |
| L25-31 | Branch Outcome 8x2 GPT | 175 | part13.md:989 | 67% | 85% |  |  |
| L25-32 | Branch Outcome 8x2 GPT | 177 | part13.md:989 | 64% | 86% |  |  |
| L25-33 | Branch Outcome 8x2 GPT | 175 | part13.md:989 | 62% | 85% |  |  |
| L25-34 | Branch Outcome 8x2 GPT | 183 | part13.md:999 | 71% | 86% |  |  |
| L25-35 | Branch Outcome 8x2 GPT | 184 | part13.md:999 | 71% | 86% |  |  |
| L25-36 | Branch Outcome 8x2 GPT | 182 | part13.md:999 | 70% | 85% |  |  |
| L25-37 | % of predictions from local predictor in | 188 | part13.md:1065 | 75% | 94% |  |  |
| L25-38 | Accuracy of Branch Prediction | 225 | part13.md:1086 | 81% | 94% |  |  |
| L25-39 | Accuracy v. Size (SPEC89) | 214 | part13.md:1111 | 46% | 89% | check |  |
| L25-40 | Branch Target Buffer [.1] | 173 | part13.md:1133 | 64% | 86% |  |  |
| L25-41 | Branch Target Buffer [..2] | 110 | part13.md:1139 | 79% | 86% |  |  |
| L25-42 | Branch Target Buffer […3] | 45 | part13.md:1156 | 50% | 67% | check |  |
| L25-43 | Thank You! | 60 |  |  | 67% | skipped |  |
| L30-1 | Computer Architecture (CS F342) | 116 | part14.md:1 | 0% | 46% | check |  |
| L30-2 | Today's Agenda | 206 | part14.md:5 | 50% | 85% | check |  |
| L30-3 | Memory Hierarchy | 517 | part14.md:9 | 80% | 92% |  |  |
| L30-4 | Locality | 229 | part14.md:39 | 80% | 90% |  |  |
| L30-5 | Memories: Review | 448 | part14.md:68, part14.md:105 | 78% | 90% |  |  |
| L30-6 | SRAM Cell | 436 | part14.md:83 | 65% | 85% |  |  |
| L30-7 | Cache Memory | 108 | part14.md:147 | 71% | 86% |  |  |
| L30-8 | Cache Design Parameters | 205 | part14.md:167 | 84% | 92% |  |  |
| L30-9 | Cache memory: Mapping Function | 355 | part14.md:182 | 73% | 81% |  |  |
| L30-10 | Mapping Function from Main to Cache | 260 | part14.md:195 | 65% | 91% |  |  |
| L30-11 | Direct Mapped Cache | 205 | part14.md:211 | 72% | 90% |  |  |
| L30-12 | Cache Mapping Example [.1] | 148 | part14.md:244 | 54% | 92% | check |  |
| L30-13 | Direct Mapping Example [..2] | 155 | part14.md:261, part14.md:312 | 86% | 93% |  |  |
| L30-14 | Direct Mapping Example […3] | 166 | part14.md:261 | 83% | 90% |  |  |
| L30-15 | Direct Mapping Example [….4] | 179 | part14.md:261 | 84% | 90% |  |  |
| L30-16 | Direct Mapping Example [……5] | 217 | part14.md:261 | 85% | 91% |  |  |
| L30-17 | Direct Mapping Example [……6] | 191 | part14.md:261 | 88% | 94% |  |  |
| L30-18 | Direct Mapping Cache Operation | 215 | part14.md:367 | 52% | 78% | check |  |
| L30-19 | Exercise-1 | 296 | part14.md:387 | 68% | 91% |  |  |
| L30-20 | Direct Mapped Cache: Address Subdivision | 317 | part14.md:423, part14.md:472 | 52% | 65% | check |  |
| L30-21 | DECStation 3100 Cache(MIPS R2000 processor) | 265 | part14.md:444 | 71% | 91% |  |  |
| L30-22 | Hit and Miss | 684 | part14.md:507 | 65% | 78% |  |  |
| L30-23 | Cache Read Hit/Miss | 538 | part14.md:529 | 72% | 91% |  |  |
| L30-24 | Cache Write Hit/Miss | 716 | part14.md:582 | 63% | 94% |  |  |
| L30-25 | Direct Mapped Cache: Taking Advantage of | 381 | part14.md:697 | 65% | 82% |  |  |
| L30-26 | Direct Mapped Cache: Taking Advantage of | 566 | part14.md:728 | 76% | 93% |  |  |
| L30-27 | Direct Mapped Cache: Taking Advantage of | 516 | part14.md:813 | 63% | 93% |  |  |
| L30-28 | Exercise-2 | 342 | part14.md:845 | 81% | 93% |  |  |
| L30-29 | Improving Cache Performance by Increasing | 589 | part14.md:944 | 75% | 89% |  |  |
| L30-30 | Measuring and Improving Cache Performance | 382 | part14.md:1027 | 76% | 91% |  |  |
| L30-31 | Example | 445 | part14.md:1064, part14.md:1159 | 67% | 90% |  |  |
| L30-32 | Solution | 506 | part14.md:1084 | 46% | 95% | check |  |
| L30-33 | Solution (cont.) | 454 | part14.md:1097 | 53% | 92% | check |  |
| L30-34 | Solution (cont.) | 533 | part14.md:1106, part14.md:1200 | 82% | 93% |  |  |
| L30-35 | Direct Mapping Cache Limitation | 320 | part15.md:1, part15.md:7 | 68% | 87% |  |  |
| L30-36 | Fully Associative Mapping | 171 | part15.md:29 | 84% | 89% |  |  |
| L30-37 | Address Split up: Fully Associative Mapping | 134 | part15.md:37 | 65% | 90% |  |  |
| L30-38 | Fully Associative Cache Organization | 58 | part15.md:69 | 63% | 75% |  |  |
| L30-39 | Set Associative Mapping | 224 | part15.md:90 | 50% | 89% | check |  |
| L30-40 | Address Split up: 2-way Set Associative | 131 | part15.md:102, part15.md:163 | 90% | 90% |  |  |
| L30-41 | K-Way Set Associative Cache Organization | 61 | part15.md:142 | 67% | 78% |  |  |
| L30-42 | Decreasing Miss Rates with Associative Block | 621 | part15.md:216 | 73% | 88% |  |  |
| L30-43 | Decreasing Miss Rates with Associative Block | 285 | part15.md:231 | 36% | 80% | check |  |
| L30-44 | Spectrum of Associativity | 111 | part15.md:239 | 60% | 80% |  |  |
| L30-45 | Associativity Example | 417 | part15.md:260 | 64% | 94% |  |  |
| L30-46 | Solution | 372 | part15.md:272 | 42% | 88% | check |  |
| L30-47 | Solution (cont.) | 423 | part15.md:288 | 60% | 88% |  |  |
| L30-48 | Solution (cont.) | 339 | part15.md:306 | 55% | 91% | check |  |
| L30-49 | Implementation of a Set-Associative Cache A d dr es s | 275 | part15.md:342 | 52% | 61% | check |  |
| L30-50 | Performance with Set-Associative Caches | 279 | part15.md:380 | 55% | 77% | check |  |
| L30-51 | Replacement Policy | 324 | part15.md:413, part15.md:431 | 86% | 95% |  |  |
| L30-52 | Multilevel Caches | 269 | part15.md:472 | 74% | 85% |  |  |
| L30-53 | Decreasing Miss Penalty with Multilevel | 713 | part15.md:485 | 60% | 90% | check |  |
| L30-54 | Multi-Level Cache: Example | 221 | part15.md:502 | 67% | 89% |  |  |
| L30-55 | Solution | 467 | part15.md:529 | 65% | 87% |  |  |
| L30-56 | Local vs. Global Miss Rates | 681 | part15.md:569, part15.md:623 | 76% | 91% |  |  |
| L30-57 | Multilevel On-Chip Caches | 121 | part15.md:714 | 57% | 71% | check |  |
| L30-58 | 3-Level Cache Organization | 770 | part15.md:718, part15.md:739 | 83% | 85% |  |  |
| L30-59 | Sources of Misses (3C's) | 598 | part15.md:777, part15.md:803 | 83% | 89% |  |  |
| L30-60 | Cache Design Trade-offs | 283 | part15.md:789 | 81% | 88% |  |  |
| L30-61 | Reducing Misses via a "Victim Cache" | 481 | part15.md:955 | 77% | 92% |  |  |
| L30-62 | Victim Cache Architecture | 74 | part15.md:967, part15.md:985 | 30% | 70% | check |  |
| L30-63 | Reducing Misses by Hardware Prefetching of | 491 | part15.md:1025 | 78% | 88% |  |  |
| L30-64 | Reducing Miss Penalty: | 542 | part15.md:1038 | 63% | 90% |  |  |
| L30-65 | Reduce Miss Penalty: | 566 | part15.md:1056, part15.md:1078 | 69% | 94% |  |  |
| L30-66 | Reduce Miss Penalty: Non-blocking Caches to | 656 | part15.md:1106 | 75% | 95% |  |  |
| L30-67 | Way Prediction | 466 | part15.md:1130, part15.md:1148 | 70% | 91% |  |  |
| L30-68 | Inclusive vs. Exclusive Caches | 78 | part15.md:1178, part15.md:1222 | 33% | 75% | check |  |
| L30-69 | Thank You! | 60 |  |  | 67% | skipped |  |
| L37-1 | Computer Architecture (CS F342) | 116 | part16.md:1 | 0% | 46% | check |  |
| L37-2 | Next… | 194 | part16.md:5 | 46% | 88% | check |  |
| L37-3 | Recall from Pipelining Review | 483 | part16.md:9 | 60% | 90% | check |  |
| L37-4 | Instruction Level Parallelism | 377 | part16.md:40 | 62% | 82% |  |  |
| L37-5 | Instruction-Level Parallelism (ILP) | 535 | part16.md:53 | 59% | 86% | check |  |
| L37-6 | Loop-Level Parallelism | 482 | part16.md:78 | 50% | 86% | check |  |
| L37-7 | Data Dependence and Hazards | 452 | part16.md:94 | 63% | 82% |  |  |
| L37-8 | ILP and Data Dependencies | 519 | part16.md:125 | 49% | 80% | check |  |
| L37-9 | Name Dependence #1: Anti-dependence | 446 | part16.md:143 | 71% | 87% |  |  |
| L37-10 | Name Dependence #2: Output dependence | 515 | part16.md:161, part16.md:207 | 70% | 89% |  |  |
| L37-11 | Program Correctness Properties | 159 | part16.md:273 | 29% | 76% | check |  |
| L37-12 | Exception Behavior | 266 | part16.md:277, part16.md:297 | 61% | 90% |  |  |
| L37-13 | Data Flow | 325 | part16.md:327 | 67% | 87% |  |  |
| L37-14 | Example: Control Dependence Violation | 182 | part16.md:347, part16.md:383 | 68% | 89% |  |  |
| L37-15 | Control Dependence | 363 | part16.md:374 | 76% | 89% |  |  |
| L37-16 | Software Techniques - Example | 379 | part16.md:419 | 69% | 91% |  |  |
| L37-17 | FP Loop: Where are the Hazards? | 283 | part16.md:448 | 72% | 89% |  |  |
| L37-18 | FP Loop Showing Stalls | 437 | part16.md:472, part16.md:503 | 50% | 89% | check |  |
| L37-19 | Revised FP Loop Minimizing Stalls | 422 | part16.md:546, part16.md:590 | 62% | 86% |  |  |
| L37-20 | Unroll Loop Four Times (Straightforward way) | 441 | part16.md:636 | 87% | 91% |  |  |
| L37-21 | Unrolled Loop Detail | 390 | part16.md:702, part16.md:718 | 49% | 86% | check |  |
| L37-22 | Unrolled Loop that Minimizes Stalls | 300 | part16.md:763, part16.md:835 | 87% | 90% |  |  |
| L37-23 | Five Loop Unrolling Decisions | 757 | part16.md:987 | 56% | 82% | check |  |
| L37-24 | Three different effects limit the Gains from | 449 | part16.md:999, part16.md:1009 | 80% | 93% |  |  |
| L37-25 | Overcoming Data Hazards with Dynamic Scheduling | 65 | part17.md:1 | 63% | 75% |  |  |
| L37-26 | Why Dynamic Scheduling…? | 327 | part17.md:7 | 83% | 90% |  |  |
| L37-27 | Advantages of Dynamic Scheduling | 532 | part17.md:40 | 84% | 96% |  |  |
| L37-28 | HW Schemes: Instruction Parallelism | 489 | part17.md:52, part17.md:705 | 80% | 94% |  |  |
| L37-29 | Dynamic Scheduling | 307 | part17.md:87 | 77% | 91% |  |  |
| L37-30 | A Dynamic Algorithm: Tomasulo's | 410 | part17.md:108 | 69% | 92% |  |  |
| L37-31 | Tomasulo Algorithm | 538 | part17.md:123, part17.md:676 | 72% | 93% |  |  |
| L37-32 | Tomasulo Organization | 208 | part17.md:135 | 75% | 88% |  |  |
| L37-33 | Reservation Station Components | 514 | part17.md:157, part17.md:614 | 76% | 93% |  |  |
| L37-34 | Three Stages of Tomasulo Algorithm | 588 | part17.md:182, part17.md:566 | 70% | 91% |  |  |
| L37-35 | Example | 167 | part17.md:233 | 64% | 80% |  |  |
| L37-36 | Latencies | 139 | part17.md:254 | 67% | 87% |  |  |
| L37-37 | Instruction stream Tomasulo Example | 399 | part17.md:258 | 94% | 97% |  |  |
| L37-38 | Tomasulo Example Cycle 1 | 336 | part17.md:303 | 23% | 96% | check |  |
| L37-39 | Tomasulo Example Cycle 2 | 384 | part17.md:309 | 20% | 97% | check |  |
| L37-40 | Tomasulo Example Cycle 3 | 481 | part17.md:313 | 76% | 97% |  |  |
| L37-41 | Tomasulo Example Cycle 4 | 425 | part17.md:313 | 76% | 97% |  |  |
| L37-42 | Tomasulo Example Cycle 5 | 434 | part17.md:313 | 77% | 97% |  |  |
| L37-43 | Tomasulo Example Cycle 6 | 458 | part17.md:313 | 77% | 97% |  |  |
| L37-44 | Tomasulo Example Cycle 7 | 460 | part17.md:387 | 25% | 97% | check |  |
| L37-45 | Tomasulo Example Cycle 8 | 408 | part17.md:395 | 43% | 97% | check |  |
| L37-46 | Tomasulo Example Cycle 9 | 408 | part17.md:395 | 43% | 97% | check |  |
| L37-47 | Tomasulo Example Cycle 10 | 452 | part17.md:395 | 46% | 97% | check |  |
| L37-48 | Tomasulo Example Cycle 11 | 463 | part17.md:395 | 47% | 97% | check |  |
| L37-49 | Tomasulo Example Cycle 12 | 401 | part17.md:395 | 46% | 97% | check |  |
| L37-50 | Tomasulo Example Cycle 13 | 401 | part17.md:395 | 46% | 97% | check |  |
| L37-51 | Tomasulo Example Cycle 14 | 401 | part17.md:395 | 46% | 97% | check |  |
| L37-52 | Tomasulo Example Cycle 15 | 445 | part17.md:395 | 48% | 97% | check |  |
| L37-53 | Tomasulo Example Cycle 16 | 423 | part17.md:395 | 50% | 97% | check |  |
| L37-54 | skip a couple of cycles | 42 | part17.md:427 | 50% | 67% | check |  |
| L37-55 | Tomasulo Example Cycle 55 | 387 | part17.md:431 | 6% | 97% | check |  |
| L37-56 | Tomasulo Example Cycle 56 | 432 | part17.md:435 | 20% | 97% | check |  |
| L37-57 | Tomasulo Example Cycle 57 | 462 | part17.md:439, part17.md:470 | 83% | 97% |  |  |
| L37-58 | Tomasulo's Algorithm details | 566 | part17.md:744 | 63% | 93% |  |  |
| L37-59 | Tomasulo Drawbacks | 366 | part17.md:788 | 83% | 95% |  |  |
| L37-60 | Tomasulo Loop Example | 225 | part18.md:1, part18.md:5 | 77% | 94% |  |  |
| L37-61 | Loop Example | 481 | part18.md:60 | 61% | 94% |  |  |
| L37-62 | Loop Example Cycle 1 | 355 | part18.md:84 | 32% | 95% | check |  |
| L37-63 | Loop Example Cycle 2 | 389 | part18.md:94 | 53% | 95% | check |  |
| L37-64 | Loop Example Cycle 3 | 441 | part18.md:94 | 58% | 95% | check |  |
| L37-65 | Loop Example Cycle 4 | 432 | part18.md:94 | 52% | 95% | check |  |
| L37-66 | Loop Example Cycle 5 | 425 | part18.md:94 | 53% | 95% | check |  |
| L37-67 | Loop Example Cycle 6 | 457 | part18.md:94 | 57% | 95% | check |  |
| L37-68 | Loop Example Cycle 7 | 535 | part18.md:94 | 59% | 96% | check |  |
| L37-69 | Loop Example Cycle 8 | 464 | part18.md:94 | 53% | 95% | check |  |
| L37-70 | Loop Example Cycle 9 | 514 | part18.md:128 | 19% | 95% | check |  |
| L37-71 | Loop Example Cycle 10 | 518 | part18.md:134, part18.md:241, part18.md:493 | 68% | 95% |  |  |
| L37-72 | Loop Example Cycle 11 | 490 | part18.md:150 | 32% | 95% | check |  |
| L37-73 | Loop Example Cycle 12 | 497 | part18.md:158, part18.md:312 | 50% | 95% | check |  |
| L37-74 | Loop Example Cycle 13 | 494 | part18.md:164 | 48% | 95% | check |  |
| L37-75 | Loop Example Cycle 14 | 503 | part18.md:164 | 48% | 95% | check |  |
| L37-76 | Loop Example Cycle 15 | 492 | part18.md:164 | 49% | 96% | check |  |
| L37-77 | Loop Example Cycle 16 | 467 | part18.md:164 | 48% | 95% | check |  |
| L37-78 | Loop Example Cycle 17 | 474 | part18.md:193 | 16% | 96% | check |  |
| L37-79 | Loop Example Cycle 18 | 476 | part18.md:201 | 58% | 96% | check |  |
| L37-80 | Loop Example Cycle 19 | 470 | part18.md:201 | 59% | 96% | check |  |
| L37-81 | Loop Example Cycle 20 | 536 | part18.md:201 | 62% | 96% |  |  |
| L37-82 | Why can Tomasulo overlap iterations of | 307 | part18.md:369 | 75% | 88% |  |  |
| L37-83 | Tomasulo's scheme offers 2 major advantages | 563 | part18.md:389 | 65% | 84% |  |  |
| L37-84 | What about Precise Interrupts? | 217 | part18.md:419 | 74% | 84% |  |  |
| L37-85 | Precise Interrupts | 593 | part18.md:431 | 79% | 94% |  |  |
| L37-86 | Relationship between precise interrupts | 399 | part18.md:525 | 69% | 89% |  |  |
| L37-87 | Summary | 404 | part18.md:593 | 91% | 96% |  |  |
| L37-88 | Thank You! | 60 |  |  | 67% | skipped |  |
| L42-1 | Adv. Computer Architecture (CS | 120 | part19.md:1 | 14% | 43% | check |  |
| L42-2 | Outline | 171 | part19.md:7 | 77% | 91% |  |  |
| L42-3 | Speculation for greater ILP | 385 | part19.md:11 | 86% | 92% |  |  |
| L42-4 | Speculation for greater ILP | 347 | part19.md:28 | 56% | 82% | check |  |
| L42-5 | Adding Speculation to Tomasulo | 412 | part19.md:50 | 59% | 92% | check |  |
| L42-6 | Reorder Buffer (ROB) | 518 | part19.md:62 | 80% | 88% |  |  |
| L42-7 | Reorder Buffer Entry | 479 | part19.md:82 | 78% | 94% |  |  |
| L42-8 | Reorder Buffer operation | 482 | part19.md:105 | 80% | 89% |  |  |
| L42-9 | Recall: 4 Steps of Speculative Tomasulo | 737 | part19.md:128 | 75% | 93% |  |  |
| L42-10 | Speculative Tomasulo Example | 119 | part19.md:163 | 76% | 90% |  |  |
| L42-11 | Tomasulo With Reorder buffer: | 215 | part19.md:209 | 57% | 93% | check |  |
| L42-12 | Tomasulo With Reorder buffer: | 247 | part19.md:232 | 27% | 94% | check |  |
| L42-13 | Tomasulo With Reorder buffer: | 278 | part19.md:236 | 72% | 94% |  |  |
| L42-14 | Tomasulo With Reorder buffer: | 339 | part19.md:236 | 74% | 95% |  |  |
| L42-15 | Tomasulo With Reorder buffer: | 356 | part19.md:236 | 74% | 95% |  |  |
| L42-16 | Tomasulo With Reorder buffer: | 358 | part19.md:236 | 74% | 95% |  |  |
| L42-17 | Tomasulo With Reorder buffer: | 349 | part19.md:236 | 76% | 95% |  |  |
| L42-18 | Tomasulo With Reorder buffer: | 374 | part19.md:236, part19.md:346 | 79% | 95% |  |  |
| L42-19 | Notes | 326 | part19.md:388, part19.md:414 | 68% | 86% |  |  |
| L42-20 | Avoiding Memory Hazards | 679 | part19.md:445, part19.md:460 | 63% | 83% |  |  |
| L42-21 | Exceptions and Interrupts | 500 | part19.md:488, part19.md:501 | 76% | 89% |  |  |
| L42-22 | Getting CPI < 1: | 599 | part19.md:558 | 73% | 88% |  |  |
| L42-23 | Getting CPI below 1 | 636 | part19.md:576 | 79% | 90% |  |  |
| L42-24 | Issuing Multiple Instructions/Cycle | 332 | part19.md:590 | 70% | 85% |  |  |
| L42-25 | Scheduling Static Multiple Issue | 245 | part19.md:613, part19.md:648 | 60% | 76% |  |  |
| L42-26 | MIPS with Static Dual Issue | 46 | part19.md:625 | 57% | 71% | check |  |
| L42-27 | Thank You! | 60 |  |  | 67% | skipped |  |

## Details

### L21-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L21-1.webp](../../web-content/slides/L21-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part11.md:1: A pipeline works on up to five instructions at once, each one in a different step. Sometimes an instruction needs a result that an instruction ahead of it has not stored yet. The Lecture 18 notes,...

Best unmarked candidates:

- part11.md:233 (0.01, Forwarding Paths and the ALU Input...): Read the rows with the instruction timing. sub 's ALU result enters EX/MEM at the end of CC3, so EX/MEM holds it...
- part11.md:53 (0.00, Finding the Dependences on Slide 4): Check. The slide draws each dependence as an arrow from sub 's write in CC5 to the reader's read. The arrows to and...

### L21-2: Today's Agenda

Preview: [../../web-content/slides/L21-2.webp](../../web-content/slides/L21-2.webp). Content words: 17. Flags: check.

```text
Today's Agenda
MIPS Pipelined Hazards
- Hazard Detection
- Forwarding to resolve Hazards
- Pipeline Stalls
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:16: Slide 2 lists what this half of the lecture covers: how hardware detects a hazard, how it forwards a value to remove the hazard, and how it stalls the pipeline when forwarding is not enough. Slide...

Best unmarked candidates:

- part11.md:604 (0.07, How the Hardware Stalls): l21a-hazard-detection-datapath Slide 24: the pipelined datapath with both the forwarding unit and the hazard...
- part11.md:530 (0.05, Load-Use Hazards and the Hazard...): Forwarding works because an ALU result exists at the end of EX. A load is different: its value comes out of data...

### L21-3: Revisiting Hazards

Preview: [../../web-content/slides/L21-3.webp](../../web-content/slides/L21-3.webp). Content words: 20. Flags: check.

```text
Revisiting Hazards
So far our datapath and control have ignored hazards
We shall revisit data hazards and control hazards and
enhance our datapath and control to handle them in
hardware…
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:16: Slide 2 lists what this half of the lecture covers: how hardware detects a hazard, how it forwards a value to remove the hazard, and how it stalls the pipeline when forwarding is not enough. Slide...

Best unmarked candidates:

- part11.md:604 (0.06, How the Hardware Stalls): l21a-hazard-detection-datapath Slide 24: the pipelined datapath with both the forwarding unit and the hazard...
- part11.md:169 (0.06, The Hardware Solution: Forwarding): To build both steps we need the pipelined datapath with control, which slide 7 shows again "as before". Its side...

### L21-4: Data Hazards and Forwarding

Preview: [../../web-content/slides/L21-4.webp](../../web-content/slides/L21-4.webp). Content words: 43.

```text
Data Hazards and Forwarding
Problem with starting an instruction before previous are finished:
- Data dependencies that go backward in time - called data hazards
Time (in clock cycles)
Value of CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8 CC 9
$2 = 10 before sub; register $2: 10 10 10 10 10/- 20 - 20 - 20 - 20 - 20
$2 = -20 after sub Program
execution
order
(in instructions)
sub $2, $1, $3 IM Reg DM Reg
sub $2, $1, $3
and $12, $2, $5 and $12, $2, $5 IM Reg DM Reg
or $13, $6, $2
add $14, $2, $2
sw $15, 100($2) or $13, $6, $2 IM Reg DM Reg
add $14, $2, $2 IM Reg DM Reg
sw $15, 100($2) IM Reg DM Reg
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:20: Before fixing anything, we need to see exactly which instructions get a wrong value, and why. Two words help. An instruction has a dependence on an earlier one when it reads a register that the...
- part11.md:957: Every dependence in a chain A program runs on the five stage pipeline, whose register file is written in the first half of a cycle and read in the second half. text lw 8, 0( 4) add 9, 8, 5 sub 10,...

Best unmarked candidates:

- part11.md:159 (0.59, The Hardware Solution: Forwarding): Nops cost a clock cycle each, and the hardware can do better. Look at slide 4 again. sub computes -20 in its ALU in...
- part11.md:92 (0.58, The Software Solution: Reorder or...): The two grey rows are the nops: they pass through every stage and change nothing. Start at the Reg box of sub in CC5...

### L21-5: Software Solution

Preview: [../../web-content/slides/L21-5.webp](../../web-content/slides/L21-5.webp). Content words: 48.

```text
Software Solution
Have compiler guarantee never any data hazards!
- By rearranging instructions to insert independent instructions between
instructions that would otherwise have a data hazard between them, or if such
rearrangement is not possible, insert nops
sub $2, $1, $3 sub $2, $1, $3
lw $10, 40($3) nop
slt $5, $6, $7 nop
and $12, $2, $5 or and $12, $2, $5
or $13, $6, $2 or $13, $6, $2
add $14, $2, $2 add $14, $2, $2
sw $15, 100($2) sw $15, 100($2)
Such compiler solutions may not always be possible, and nops slow
the machine down
MIPS: nop = "no operation" = 00…0 (32bits) = sll $0, $0, 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:67: The compiler sees the whole program before it runs, so it can keep each reader far enough from its writer. Slide 5 asks for exactly that: the compiler guarantees that no data hazard is ever left...
- part11.md:102: Spacing a load chain with nops A pipeline has no forwarding. Its register file is written in the first half of a clock cycle and read in the second half. It must run these five instructions: text...

Best unmarked candidates:

- part11.md:28 (0.21, Finding the Dependences on Slide 4): text sub 2, 1, 3 and 12, 2, 5 or 13, 6, 2 add 14, 2, 2 sw 15, 100( 2)
- part11.md:1016 (0.11, Quick Revision: Data Hazards,...): When a dependence is a hazard - In this pipeline a reader at distance 1 or 2 from its writer meets a data hazard; a...

### L21-6: Hardware Solution: Forwarding

Preview: [../../web-content/slides/L21-6.webp](../../web-content/slides/L21-6.webp). Content words: 24. Flags: check.

```text
Hardware Solution: Forwarding
Idea: use intermediate data, do not wait for result to be
finally written to the destination register. Two steps:
1. Detect data hazard
2. Forward intermediate data to resolve hazard
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:157: Nops cost a clock cycle each, and the hardware can do better. Look at slide 4 again. sub computes -20 in its ALU in CC3, and from then on the value sits inside the pipeline. Only the register file...

Best unmarked candidates:

- part11.md:177 (0.31, The Hardware Solution: Forwarding): In short, a reader at distance 1 or 2 from its writer meets a data hazard. The compiler can space the two apart with...
- part11.md:171 (0.26, The Hardware Solution: Forwarding): Part of slide 7 Where it is What it does here :- :- :- RegWrite the WB field It is 1 when the instruction will write...

### L21-7: Pipelined Datapath with Control II (as before)

Preview: [../../web-content/slides/L21-7.webp](../../web-content/slides/L21-7.webp). Content words: 51. Flags: check.

```text
Pipelined Datapath with Control II (as before)
PCSrc
ID/EX
0
M
u WB
x EX/ME M
1
Control M WB
ME M/WB
EX M WB
IF/ID
Add
Add
4 Add
result
RegW rite
Branch
Shift
left 2
MemWrite
ALUSrc
MemtoReg
Read
Instruction
PC Address register 1
Read
data 1
Read
register 2 Zero
Instruction
Registers Read ALU ALU
memory W rite 0 Read
data 2 result Address 1
register M data
Data M
u
memory u
W rite x
data x
1
0
Write
data
Instruction
16 32 6
[15- 0] Sign ALU
Control signals
M emRead
extend control
emanate from Instruction
[20- 16]
0
the control
ALUOp
M
Instruction u
portions of the [15- 11]
1
x
pipeline registers RegDst
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:167: To build both steps we need the pipelined datapath with control, which slide 7 shows again "as before". Its side note says that control signals come from the control parts of the pipeline...

Best unmarked candidates:

- part11.md:560 (0.53, Why Forwarding Cannot Fix a Load-Use...): Slide 21 shows the datapath of slide 7 again. The field to look at now is MemRead , in the M field of ID/EX. It is 1...
- part11.md:357 (0.09, The Datapath with the Forwarding Unit): l21a-datapath-forwarding Slide 14: the pipelined datapath with the forwarding unit and its control wires; branch...

### L21-8: Hazard Detection

Preview: [../../web-content/slides/L21-8.webp](../../web-content/slides/L21-8.webp). Content words: 49.

```text
Hazard Detection
Hazard conditions:
1a. EX/MEM.RegisterRd = ID/EX.RegisterRs
1b. EX/MEM.RegisterRd = ID/EX.RegisterRt
2a. MEM/WB.RegisterRd = ID/EX.RegisterRs
2b. MEM/WB.RegisterRd = ID/EX.RegisterRt
- e.g., in the earlier example, first hazard between sub $2, $1, $3 and
and $12, $2, $5 is detected when the and is in EX stage and the
sub is in MEM stage because
EX/MEM.RegisterRd = ID/EX.RegisterRs = $2 (1a)
Whether to forward also depends on:
- If the later instruction is going to write a register - if not, no need to forward, even if there is
register number match as in conditions above
- If the destination register of the later instruction is $0 - in which case
there is no need to forward value ($0 is always 0 and never overwritten)
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:179: To forward, the hardware must notice in every clock cycle that the instruction in EX needs a value that is still on its way to the register file. This section builds that test, the multiplexors...

Best unmarked candidates:

- part11.md:333 (0.26, The Forwarding Rules: EX Hazard and...): text if ( MEM/WB.RegWrite and (MEM/WB.RegisterRd != 0) and not ( EX/MEM.RegWrite and (EX/MEM.RegisterRd != 0) and...
- part11.md:570 (0.22, The Stall Condition): text if ( ID/EX.MemRead // H1: if the instruction in EX is a load ... and ( (ID/EX.RegisterRt = IF/ID.RegisterRs) //...

### L21-9: Data Forwarding

Preview: [../../web-content/slides/L21-9.webp](../../web-content/slides/L21-9.webp). Content words: 53. Flags: check.

```text
Data Forwarding
Plan:
- Allow inputs to the ALU not just from ID/EX, but also later pipeline registers, and
- Use multiplexors and control signals to choose appropriate inputs to ALU
Time (in clock cycles)
CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8 CC 9
Value of register $2 : 10 10 10 10 10/-20 -20 -20 -20 -20
Value of EX/MEM : X X X -20 X X X X X
Value of MEM/WB : X X X X -20 X X X X
Program
execution order
(in instructions)
sub $2, $1, $3 IM Reg DM Reg
sub $2, $1, $3 and $12, $2, $5 IM Reg DM Reg
and $12, $2, $5
or $13, $6, $2 or $13, $6, $2 IM Reg DM Reg
add $14, $2, $2
sw $15, 100($2) add $14, $2, $2 IM Reg DM Reg
sw $15, 100($2) IM Reg DM Reg
Dependencies between pipelines move forward in time
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:221: Once a hazard is found, the right value must reach the ALU. Slide 9's plan has two parts. First, let the ALU take its inputs not only from ID/EX but also from the later pipeline registers, EX/MEM...

Best unmarked candidates:

- part11.md:28 (0.17, Finding the Dependences on Slide 4): text sub 2, 1, 3 and 12, 2, 5 or 13, 6, 2 add 14, 2, 2 sw 15, 100( 2)
- part11.md:76 (0.12, The Software Solution: Reorder or...): text sub 2, 1, 3 nop nop and 12, 2, 5 or 13, 6, 2 add 14, 2, 2 sw 15, 100( 2)

### L21-10: Forwarding Hardware

Preview: [../../web-content/slides/L21-10.webp](../../web-content/slides/L21-10.webp). Content words: 10. Flags: check.

```text
Forwarding Hardware
10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:249: Slide 10 shows the hardware in the EX stage, before and after forwarding. Before, each ALU input came straight from ID/EX. After, a 3-input multiplexor sits in front of each ALU input. The upper...

Best unmarked candidates:

- part11.md:263 (0.54, Forwarding Paths and the ALU Input...): Slide 11 gives the meaning of each select value; slide 10 prints the same codes beside its drawing.
- part11.md:357 (0.07, The Datapath with the Forwarding Unit): l21a-datapath-forwarding Slide 14: the pipelined datapath with the forwarding unit and its control wires; branch...

### L21-11: Forwarding Hardware: Multiplexor Control

Preview: [../../web-content/slides/L21-11.webp](../../web-content/slides/L21-11.webp). Content words: 43.

```text
Forwarding Hardware: Multiplexor Control
Mux control Source Explanation
ForwardA = 00 ID/EX The first ALU operand comes from the register file
ForwardA = 10 EX/MEM The first ALU operand is forwarded from prior ALU result
ForwardA = 01 MEM/WB The first ALU operand is forwarded from data memory
or an earlier ALU result
ForwardB = 00 ID/EX The second ALU operand comes from the register file
ForwardB = 10 EX/MEM The second ALU operand is forwarded from prior ALU result
ForwardB = 01 MEM/WB The second ALU operand is forwarded from data memory
or an earlier ALU result
Depending on the selection in the rightmost multiplexor
(see datapath with control diagram)
11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:261: Slide 11 gives the meaning of each select value; slide 10 prints the same codes beside its drawing.

Best unmarked candidates:

- part11.md:365 (0.59, The Datapath with the Forwarding Unit): Input or output Where it comes from or goes What it means :- :- :- Rs and Rt numbers of the instruction in EX ID/EX...
- part11.md:1021 (0.18, Quick Revision: Data Hazards,...): The forwarding unit Select value Source Where :- :- :- 00 ==ID/EX== (the register file) Multiplexors 10 ==EX/MEM==...

### L21-12: Data Hazard: Detection and Forwarding

Preview: [../../web-content/slides/L21-12.webp](../../web-content/slides/L21-12.webp). Content words: 33.

```text
Data Hazard: Detection and Forwarding
Forwarding unit determines multiplexor control according to the
following rules:
1. EX hazard
if ( EX/MEM.RegWrite // if there is a write…
and ( EX/MEM.RegisterRd ≠ 0 ) // to a non-$0 register…
and ( EX/MEM.RegisterRd = ID/EX.RegisterRs ) ) // which matches, then… ForwardA = 10
if ( EX/MEM.RegWrite // if there is a write…
and ( EX/MEM.RegisterRd ≠ 0 ) // to a non-$0 register…
and ( EX/MEM.RegisterRd = ID/EX.RegisterRt ) ) // which matches, then… ForwardB = 10
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:280: The forwarding unit turns the four conditions and the two extra tests into values of ForwardA and ForwardB. Slide 12 gives the rule for a hazard with the instruction one ahead. It is called an EX...
- part11.md:489: A result written to register zero The pipeline has the forwarding unit of slides 12 and 13. Before the code runs, 1 = 5, 2 = 6 and 4 = 9. text add 0, 1, 2 sub 3, 0, 4 - (a) Give ForwardA, ForwardB...
- part11.md:760: What the bubble carries The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on slide 31, a bubble keeps the register numbers of the instruction it stands in for, and...

Best unmarked candidates:

- part11.md:438 (0.56, Forwarding, Clock by Clock): Both ALU inputs forwarded at once The pipeline has the forwarding unit of slides 12 to 14. Before the code runs, 1 =...
- part11.md:806 (0.55, The Stalling Example, CC2 to CC7): Slide 13's test after a stall The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on...

### L21-13: Data Hazard: Detection and Forwarding

Preview: [../../web-content/slides/L21-13.webp](../../web-content/slides/L21-13.webp). Content words: 39.

```text
Data Hazard: Detection and Forwarding
2. MEM hazard
if ( MEM/WB.RegWrite // if there is a write…
and ( MEM/WB.RegisterRd ≠ 0 ) // to a non-$0 register…
and ( EX/MEM.RegisterRd ≠ ID/EX.RegisterRs ) // and not already a register match
// with earlier pipeline register…
and ( MEM/WB.RegisterRd = ID/EX.RegisterRs ) ) // but match with later pipeline
register, then…
ForwardA = 01
if ( MEM/WB.RegWrite // if there is a write…
and ( MEM/WB.RegisterRd ≠ 0 ) // to a non-$0 register…
and ( EX/MEM.RegisterRd ≠ ID/EX.RegisterRt ) // and not already a register match
// with earlier pipeline register…
and ( MEM/WB.RegisterRd = ID/EX.RegisterRt ) ) // but match with later pipeline
register, then…
ForwardB = 01
This check is necessary, e.g., for sequences such as add $1, $1, $2; add $1, $1, $3; add $1, $1, $4;
(array summing?), where an earlier pipeline (EX/MEM) register has more recent data 13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:299: Slide 13 gives the rule for a hazard with the instruction two ahead. It is called a MEM hazard , because the value comes from MEM/WB, just after that instruction's MEM stage.
- part11.md:804: Slide 13's test after a stall The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on slide 31, a bubble keeps the register numbers of the instruction it stands in...
- part11.md:907: A load and an ALU write to the same register The pipeline has the forwarding unit and the hazard detection unit of slide 24. Before the code runs, 5 = 7 and 6 = 8, and the load reads the word 100....

Best unmarked candidates:

- part11.md:1021 (0.63, Quick Revision: Data Hazards,...): The forwarding unit Select value Source Where :- :- :- 00 ==ID/EX== (the register file) Multiplexors 10 ==EX/MEM==...
- part11.md:683 (0.52, The Stalling Example, CC2 to CC7): In CC5 the bubble sits in EX/MEM with destination 5, so slide 13's test and the complete test of the correction...

### L21-14: Forwarding Hardware with Control

Preview: [../../web-content/slides/L21-14.webp](../../web-content/slides/L21-14.webp). Content words: 46.

```text
Forwarding Hardware with Control
Called forwarding unit, not hazard detection unit,
Note: so far we have only ID/EX
because once data is forwarded there is no hazard!
handled forwarding to R-type WB
EX/MEM
instructions…! Control M WB
MEM/WB
IF/ID EX M WB
M
Instruction
u
x
Registers
Instruction Data
PC ALU
memory memory M
u
M x
u
x
IF/ID.RegisterRs Rs
IF/ID.RegisterRt Rt
IF/ID.RegisterRt Rt
M EX/MEM.RegisterRd
IF/ID.RegisterRd Rd u
x
Forwarding MEM/WB.RegisterRd
unit
Datapath with forwarding hardware and control wires - certain details,
e.g., branching hardware, are omitted to simplify the drawing
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:353: Slide 14 puts the forwarding unit into the whole pipeline, which answers one question: where do the unit's inputs come from? redraws it.

Best unmarked candidates:

- part11.md:602 (0.64, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...
- part11.md:608 (0.59, How the Hardware Stalls): Start at the hazard detection unit at the top left and find its four inputs: ID/EX.MemRead from the M field,...

### L21-15: Forwarding

Preview: [../../web-content/slides/L21-15.webp](../../web-content/slides/L21-15.webp). Content words: 13. Flags: check.

```text
Forwarding
Execution
example:
sub $2, $1, $3
and $4, $2, $5
or $4, $4, $2
add $9, $4, $2
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:379: Slides 15 to 19 run the forwarding rules on a short program and show the datapath in each clock cycle. Watch which multiplexor input each cycle picks, and which rule picks it.
- part11.md:436: Both ALU inputs forwarded at once The pipeline has the forwarding unit of slides 12 to 14. Before the code runs, 1 = 12 and 2 = 3, and no earlier instruction writes these registers. text add 3, 1,...

Best unmarked candidates:

- part11.md:422 (0.61, Forwarding, Clock by Clock): l21a-forwarding-trace Slides 15 to 19: which instruction is in each stage in CC3 to CC6, with the forwards into EX...
- part11.md:181 (0.13, The Forwarding Unit): To forward, the hardware must notice in every clock cycle that the instruction in EX needs a value that is still on...

### L21-16: or $4, $4, $2 and $4 , $2, $5 sub $ 2 , $ 1 , $ 3 b e fo re < 1 > b e fo re < 2 >

Preview: [../../web-content/slides/L21-16.webp](../../web-content/slides/L21-16.webp). Content words: 29. Flags: check.

```text
or $4, $4, $2 and $4 , $2, $5 sub $ 2 , $ 1 , $ 3 b e fo re < 1 > b e fo re < 2 >
ID/EX
10 10
WB
EX/MEM
sub $2, $1, $3 Control M WB
MEM/WB
and $4, $2, $5 IF/ID EX M WB
or $4, $4, $2
add $9, $4, $2 2 $2 $1
M
I n str u ctio n
5 u
x
Registers
Instruction Data
PC ALU
memory memory M
$5 $3
u
M x
u
x
2 1
5 3
M
4 2 u
x
Forwarding
unit
C lo c k 3
16
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:407: Cycle In EX (Rs, Rt) In MEM (destination) In WB (destination) ForwardA ForwardB Why :- :- :- :- :-: :-: :- CC3 ( Slide 16 ) sub (1, 3) before<1> before<2> 00 00 Nothing ahead writes 1 or 3 . CC4 (...

Best unmarked candidates:

- part11.md:405 (0.52, Forwarding, Clock by Clock): In CC3 ( Slide 16 ), sub is in EX. Its sources are 1 and 3 , and the two instructions ahead, before<1> and before<2>...
- part11.md:227 (0.07, Forwarding Paths and the ALU Input...): Clock cycle CC1 CC2 CC3 CC4 CC5 CC6 to CC9 :- :-: :-: :-: :-: :-: :-: 2 in the register file 10 10 10 10 10, then...

### L21-17: a dd $9 , $ 4, $2 or $ 4 , $ 4, $ 2 a nd $4 , $ 2, $5 sub $ 2, . . . b e fo r e < 1 >

Preview: [../../web-content/slides/L21-17.webp](../../web-content/slides/L21-17.webp). Content words: 30. Flags: check.

```text
a dd $9 , $ 4, $2 or $ 4 , $ 4, $ 2 a nd $4 , $ 2, $5 sub $ 2, . . . b e fo r e < 1 >
ID/EX
10 10
WB
EX/MEM
sub $2, $1, $3 10
Control M WB
and $4, $2, $5 MEM/WB
or $4, $4, $2 IF/ID EX M WB
add $9, $4, $2
4 $4 $2
M
I nstr uction
6 u
x
Registers
Instruction Data
PC ALU
memory M
memory $2 $5
u
M x
u
x
2 2
6 5
M 2
4 4 u
x
Forwarding
unit
C lo c k 4
17
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:407: Cycle In EX (Rs, Rt) In MEM (destination) In WB (destination) ForwardA ForwardB Why :- :- :- :- :-: :-: :- CC3 ( Slide 16 ) sub (1, 3) before<1> before<2> 00 00 Nothing ahead writes 1 or 3 . CC4 (...

Best unmarked candidates:

- part11.md:405 (0.53, Forwarding, Clock by Clock): In CC3 ( Slide 16 ), sub is in EX. Its sources are 1 and 3 , and the two instructions ahead, before<1> and before<2>...
- part11.md:227 (0.07, Forwarding Paths and the ALU Input...): Clock cycle CC1 CC2 CC3 CC4 CC5 CC6 to CC9 :- :-: :-: :-: :-: :-: :-: 2 in the register file 10 10 10 10 10, then...

### L21-18: a fte r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $ 4, . . . sub $ 2 , . . .

Preview: [../../web-content/slides/L21-18.webp](../../web-content/slides/L21-18.webp). Content words: 29. Flags: check.

```text
a fte r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $ 4, . . . sub $ 2 , . . .
ID/EX
10 10
WB
EX/MEM
sub $2, $1, $3 Control M WB
10
MEM/WB
and $4, $2, $5 0
EX M WB
or $4, $4, $2
IF/ID
add $9, $4, $2 4 $4 $4
M
In s tru ctio n
2 u
x
Registers
2 Data
Instruction ALU
PC memory
memory M
$2 $2
u
M x
u
x
4 4
2 2
M 4
2
u
9 4
x
Forwarding
unit
C lo c k 5
18
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:407: Cycle In EX (Rs, Rt) In MEM (destination) In WB (destination) ForwardA ForwardB Why :- :- :- :- :-: :-: :- CC3 ( Slide 16 ) sub (1, 3) before<1> before<2> 00 00 Nothing ahead writes 1 or 3 . CC4 (...

Best unmarked candidates:

- part11.md:227 (0.08, Forwarding Paths and the ALU Input...): Clock cycle CC1 CC2 CC3 CC4 CC5 CC6 to CC9 :- :-: :-: :-: :-: :-: :-: 2 in the register file 10 10 10 10 10, then...
- part11.md:1033 (0.06, Quick Revision: Data Hazards,...): The load-use stall - Stall when == ID/EX.MemRead == is 1 and ID/EX.RegisterRt equals IF/ID.RegisterRs or...

### L21-19: a f te r < 2 > a f te r < 1 > a dd $9 , $ 4, $2 or $4, . . . and $4, . . .

Preview: [../../web-content/slides/L21-19.webp](../../web-content/slides/L21-19.webp). Content words: 29. Flags: check.

```text
a f te r < 2 > a f te r < 1 > a dd $9 , $ 4, $2 or $4, . . . and $4, . . .
ID/EX
10
WB
EX/MEM
sub $2, $1, $3 Control M WB
10
MEM/WB
and $4, $2, $5 1
or $4, $4, $2 IF/ID EX M WB
add $9, $4, $2 $4
M
In s tru ctio n
u
x
Registers
4 Data
Instruction ALU
PC memory
memory $2 M
u
M x
u
x
4
2
M 4 4
9 u
x
Forwarding
unit
C lo c k 6
19
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:407: Cycle In EX (Rs, Rt) In MEM (destination) In WB (destination) ForwardA ForwardB Why :- :- :- :- :-: :-: :- CC3 ( Slide 16 ) sub (1, 3) before<1> before<2> 00 00 Nothing ahead writes 1 or 3 . CC4 (...

Best unmarked candidates:

- part11.md:1033 (0.06, Quick Revision: Data Hazards,...): The load-use stall - Stall when == ID/EX.MemRead == is 1 and ID/EX.RegisterRt equals IF/ID.RegisterRs or...
- part11.md:333 (0.06, The Forwarding Rules: EX Hazard and...): text if ( MEM/WB.RegWrite and (MEM/WB.RegisterRd != 0) and not ( EX/MEM.RegWrite and (EX/MEM.RegisterRd != 0) and...

### L21-20: Data Hazards and Stalls

Preview: [../../web-content/slides/L21-20.webp](../../web-content/slides/L21-20.webp). Content words: 48. Flags: check.

```text
Data Hazards and Stalls
Load word can still cause a hazard:
- An instruction tries to read a register following a load instruction that writes to the same register
Time (in clock cycles)
Program CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8 CC 9
execution
lw $2, 20($1) order
(in instructions)
and $4, $2, $5 lw $2, 20($1) IM R eg DM Reg
or $8, $2, $6
add $9, $4, $2
Slt $1, $6, $7 and $4, $2, $5 IM Reg DM R eg
or $8, $2, $6 IM Reg DM Reg
As even a pipeline
dependency goes
backward in time add $9, $4, $2 IM Reg DM Reg
forwarding will not
solve the hazard slt $1, $6, $7 IM Reg DM Reg
- Therefore, we need a hazard detection unit to stall the pipeline after the load instruction
20
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:528: Forwarding works because an ALU result exists at the end of EX. A load is different: its value comes out of data memory at the end of MEM, one stage later. Slide 20 shows that this is one cycle...

Best unmarked candidates:

- part11.md:582 (0.56, The Stall Condition): On slide 20 the test fires in CC3. lw is in EX, with ID/EX.MemRead = 1 and ID/EX.RegisterRt = 2. and 4, 2, 5 is in...
- part11.md:701 (0.53, The Stalling Example, CC2 to CC7): Three mistakes about stalls - Saying that the stalled and is fetched again. Slide 26 draws it that way, so it...

### L21-21: Pipelined Datapath with Control II (as before)

Preview: [../../web-content/slides/L21-21.webp](../../web-content/slides/L21-21.webp). Content words: 51. Flags: check.

```text
Pipelined Datapath with Control II (as before)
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
left 2
MemWrite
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
Instruction 16 32 6
[15-0]
Control signals
Sign ALU MemRead
extend control
emanate from Instruction
[20-16]
the control 0
M
ALUOp
portions of the Instruction u
[15-11] x
1
pipeline registers RegDst
21
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:167: To build both steps we need the pipelined datapath with control, which slide 7 shows again "as before". Its side note says that control signals come from the control parts of the pipeline...
- part11.md:558: Slide 21 shows the datapath of slide 7 again. The field to look at now is MemRead , in the M field of ID/EX. It is 1 only for a load. So while a load is in EX, ID/EX.MemRead = 1 tells the hardware...

Best unmarked candidates:

- part11.md:357 (0.09, The Datapath with the Forwarding Unit): l21a-datapath-forwarding Slide 14: the pipelined datapath with the forwarding unit and its control wires; branch...
- part11.md:365 (0.08, The Datapath with the Forwarding Unit): Input or output Where it comes from or goes What it means :- :- :- Rs and Rt numbers of the instruction in EX ID/EX...

### L21-22: Hazard Detection Logic to Stall

Preview: [../../web-content/slides/L21-22.webp](../../web-content/slides/L21-22.webp). Content words: 30.

```text
Hazard Detection Logic to Stall
Hazard detection unit implements the following check if to stall
if ( ID/EX.MemRead // if the instruction in the EX stage is a load…
and ( ( ID/EX.RegisterRt = IF/ID.RegisterRs ) // and the destination register
or ( ID/EX.RegisterRt = IF/ID.RegisterRt ) ) ) // matches either source register
// of the instruction in the ID stage, then…
// stall the pipeline
22
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:566: The hardware must catch the load and its user while the user is still in ID. Once the user enters EX, it is too late to hold it back. So the hazard detection unit looks at two instructions: the...
- part11.md:707: Two loads in a row The pipeline has the forwarding unit and the hazard detection unit of slide 24. It runs: text lw 2, 0( 1) lw 3, 4( 2) add 4, 3, 2 or 5, 4, 3 - (a) In which clock cycles does the...
- part11.md:880: A stall on a field that is not a source The hazard detection unit of slide 22 sees this program. In addi , Rs is the source and Rt is the destination. text lw 2, 0( 1) addi 2, 3, 5 Does the unit...

Best unmarked candidates:

- part11.md:602 (0.22, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...
- part11.md:608 (0.17, How the Hardware Stalls): Start at the hazard detection unit at the top left and find its four inputs: ID/EX.MemRead from the M field,...

### L21-23: Mechanics of Stalling

Preview: [../../web-content/slides/L21-23.webp](../../web-content/slides/L21-23.webp). Content words: 65. Flags: check.

```text
Mechanics of Stalling
If the check to stall verifies, then the pipeline needs to stall only 1 clock
cycle after the load as after that the forwarding unit can resolve the
dependency
What the hardware does to stall the pipeline 1 cycle:
- Does not let the IF/ID register change (disable write!) - this will cause the instruction
in the ID stage to repeat, i.e., stall
- Therefore, the instruction, just behind, in the IF stage must be stalled as well - so
hardware does not let the PC change (disable write!) - this will cause the instruction
in the IF stage to repeat, i.e., stall
- Changes all the EX, MEM and WB control fields in the ID/EX pipeline register to 0, so
effectively the instruction just behind the load becomes a nop - a bubble is said to
have been inserted into the pipeline
Note that we cannot turn that instruction into an nop by 0-ing all the bits in the instruction
itself - recall nop = 00…0 (32 bits) - because it has already been decoded and control
signals generated
23
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:584: Holding an instruction back for a clock cycle is called a stall . Slide 23 says one stall cycle after the load is enough, because after it the forwarding unit can deliver the value. With one...
- part11.md:859: A stall that forgets the PC Run the program of slide 28 ( lw 2, 20( 1) , and 4, 2, 5 , or 4, 4, 2 , add 9, 4, 2 , slt 1, 6, 7 ) on a faulty hazard detection unit. In the stall cycle it sets...

Best unmarked candidates:

- part11.md:685 (0.09, The Stalling Example, CC2 to CC7): Check. The slides mark the stall in their own way. Slide 30 shows 00 entering the control fields of ID/EX in CC3,...
- part11.md:701 (0.09, The Stalling Example, CC2 to CC7): Three mistakes about stalls - Saying that the stalled and is fetched again. Slide 26 draws it that way, so it...

### L21-24: Hazard Detection Unit ID/EX.MemRead

Preview: [../../web-content/slides/L21-24.webp](../../web-content/slides/L21-24.webp). Content words: 41. Flags: check.

```text
Hazard Detection Unit ID/EX.MemRead
Hazard
detection
unit ID/EX
IF/IDWrite
WB
EX/MEM
M
Control u M WB
x MEM/WB
0
IF/ID EX M WB
PCWrite M
Instruction
u
x
Registers
Instruction Data
PC ALU
memory memory M
u
M x
u
x
IF/ID.RegisterRs
IF/ID.RegisterRt
IF/ID.RegisterRt Rt M EX/MEM.RegisterRd
IF/ID.RegisterRd Rd u
x
ID/EX.RegisterRt Rs Forwarding MEM/WB.RegisterRd
Rt unit
Datapath with forwarding hardware, the hazard detection unit and
controls wires - certain details, e.g., branching hardware are omitted
to simplify the drawing 24
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:600: Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt , IF/ID.RegisterRs and IF/ID.RegisterRt . Its outputs are PCWrite to the PC,...

Best unmarked candidates:

- part11.md:709 (0.59, The Stalling Example, CC2 to CC7): Two loads in a row The pipeline has the forwarding unit and the hazard detection unit of slide 24. It runs: text lw...
- part11.md:909 (0.57, The Stalling Example, CC2 to CC7): A load and an ALU write to the same register The pipeline has the forwarding unit and the hazard detection unit of...

### L21-25: Stalling Resolves a Hazard

Preview: [../../web-content/slides/L21-25.webp](../../web-content/slides/L21-25.webp). Content words: 46. Flags: check.

```text
Stalling Resolves a Hazard
Same instruction sequence as before for which forwarding by itself
could not resolve the hazard: Program Time (inclock cycles)
execution CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8 CC 9 CC 10
order
(ininstructions)
DM Reg
lw $2, 20($1) lw$2, 20($1) IM Reg
and $4, $2, $5
or $8, $2, $6
and$4, $2, $5 IM Reg Reg DM Reg
add $9, $4, $2
Slt $1, $6, $7
or $8, $2, $6 IM IM Reg DM Reg
bubble
add$9, $4, $2 IM Reg DM Reg
slt $1, $6, $7 IM Reg DM Reg
Hazard detection unit inserts a 1-cycle bubble in the pipeline, after
which all pipeline register dependencies go forward so then the
forwarding unit can handle them and there are no more hazards 25
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:614: Slides 25 to 34 show what the stall does to a program, first on the multiple clock cycle diagram and then in the datapath, cycle by cycle. Watch where the bubble is, and which instructions wait.

Best unmarked candidates:

- part11.md:681 (0.58, The Stalling Example, CC2 to CC7): Collected: one stall, in CC3. The forwards are from MEM/WB in CC5 and from EX/MEM in CC6 and CC7. slt is fetched in...
- part11.md:646 (0.13, The Stalling Example, CC2 to CC7): text lw 2, 20( 1) and 4, 2, 5 or 4, 4, 2 add 9, 4, 2 slt 1, 6, 7

### L21-26: Stall/Bubble in the Pipeline

Preview: [../../web-content/slides/L21-26.webp](../../web-content/slides/L21-26.webp). Content words: 12. Flags: check.

```text
Stall/Bubble in the Pipeline
Stall inserted
here
26
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:624: Slide 26 draws the stall in a simple way. It adds a row, "and becomes nop": the copy of and that was in ID in CC3 turns into the bubble, shown as clouds over EX, MEM and WB in CC4 to CC6. The real...

Best unmarked candidates:

- part11.md:632 (0.77, The Bubble on the Pipeline Diagram): l21a-stall-bubble-views Slides 26 and 27: the same one-cycle stall drawn as an extra nop row (a) and as instructions...
- part11.md:701 (0.54, The Stalling Example, CC2 to CC7): Three mistakes about stalls - Saying that the stalled and is fetched again. Slide 26 draws it that way, so it...

### L21-27: Stall/Bubble in the Pipeline

Preview: [../../web-content/slides/L21-27.webp](../../web-content/slides/L21-27.webp). Content words: 12. Flags: check.

```text
Stall/Bubble in the Pipeline
Or, more
accurately… 27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:628: Slide 27, "Or, more accurately", corrects the picture: and is not fetched a second time. and stays in ID for CC3 and CC4, which the slide labels "stalled in ID". or stays in IF for CC3 and CC4:...

Best unmarked candidates:

- part11.md:701 (0.54, The Stalling Example, CC2 to CC7): Three mistakes about stalls - Saying that the stalled and is fetched again. Slide 26 draws it that way, so it...
- part11.md:622 (0.21, The Bubble on the Pipeline Diagram): Count the cost. Without the stall, 5 instructions take 5 + 4 = 9 cycles. The stall adds one: 9 + 1 = 10 cycles, and...

### L21-28: Stalling

Preview: [../../web-content/slides/L21-28.webp](../../web-content/slides/L21-28.webp). Content words: 15. Flags: check.

```text
Stalling
Execution
example:
lw $2, 20($1)
and $4, $2, $5
or $4, $4, $2
add $9, $4, $2
Slt $1, $6, $7
28
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:640: Slides 28 to 34 follow both units through the datapath of slide 24, one clock cycle per slide. The program has one change from slide 20: its third instruction is now or 4, 4, 2 . So add 9, 4, 2...

Best unmarked candidates:

- part11.md:861 (0.73, The Stalling Example, CC2 to CC7): A stall that forgets the PC Run the program of slide 28 ( lw 2, 20( 1) , and 4, 2, 5 , or 4, 4, 2 , add 9, 4, 2 ,...
- part11.md:689 (0.68, The Stalling Example, CC2 to CC7): l21a-stalling-trace Slides 28 to 34: which instruction is in each stage in CC2 to CC7, with the stall, the bubble...

### L21-29: a nd $ 4, $2 , $ 5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo re < 2 > b e fo re < 3 >

Preview: [../../web-content/slides/L21-29.webp](../../web-content/slides/L21-29.webp). Content words: 36. Flags: check.

```text
a nd $ 4, $2 , $ 5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo re < 2 > b e fo re < 3 >
Hazard
ID/EX.MemRead
detection
1 unit ID/EX
X
11
WB
IF /ID W rite
EX/MEM
M
Control u M WB
x MEM/WB
0
IF/ID EX M WB
1 $1
P C W rite
M
Instructio n
X u
x
Registers
Instruction Data
PC ALU
memory memory M
$X
u
M x
u
x
1
lw $2, 20($1) X
and $4, $2, $5 2
M
or $4, $4, $2 u
x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
unit
Slt $1, $6, $7
C lo c k 2
29
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:668 (0.56, The Stalling Example, CC2 to CC7): In CC2 ( Slide 29 ), lw is in ID and before<1> is in EX. before<1> is not a load, so H1 fails and nothing stalls. In...
- part11.md:602 (0.09, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...

### L21-30: or $4, $4, $2 a nd $4 , $ 2, $5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo r e < 2 >

Preview: [../../web-content/slides/L21-30.webp](../../web-content/slides/L21-30.webp). Content words: 38. Flags: check.

```text
or $4, $4, $2 a nd $4 , $ 2, $5 lw $ 2 , 2 0 ( $ 1 ) b e fo re < 1 > b e fo r e < 2 >
ID/EX.RegisterRt
Hazard
ID/EX.MemRead
detection
2
unit ID/EX
5
00 11
WB
I F /ID W rite
EX/MEM
M
Control u M WB
x MEM/WB
0
IF/ID EX M WB
$2 $1
P C W rite
2
M
I n stru ctio n
5 u
x
Registers
Instruction Data
PC ALU
memory memory M
$5 $X
u
M x
u
x
2 1
lw $2, 20($1) 5 X
and $4, $2, $5 2 M
or $4, $4, $2 4 u
x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
Slt $1, $6, $7
unit
C lo c k 3
30
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:668 (0.57, The Stalling Example, CC2 to CC7): In CC2 ( Slide 29 ), lw is in ID and before<1> is in EX. before<1> is not a load, so H1 fails and nothing stalls. In...
- part11.md:602 (0.10, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...

### L21-31: or $4 , $ 4, $2 a nd $ 4, $2 , $ 5 b u b b le lw $ 2 , . . . b e fo r e < 1 >

Preview: [../../web-content/slides/L21-31.webp](../../web-content/slides/L21-31.webp). Content words: 40. Flags: check.

```text
or $4 , $ 4, $2 a nd $ 4, $2 , $ 5 b u b b le lw $ 2 , . . . b e fo r e < 1 >
Hazard
ID/EX.MemRead
detection
2 unit ID/EX
5
10 00
WB
IF /ID W rite
EX/MEM
M
11
Control u M WB
x MEM/WB
0
IF/ID EX M WB
2 $2 $2
P C W rite
M
I ns tru c tio n
5 u
x
Registers
Data
Instruction ALU
PC memory
memory $5 $5 M
u
M x
u
x
2 2
lw $2, 20($1) 5 5
and $4, $2, $5 M 2
4 4 u
or $4, $4, $2 x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
unit
Slt $1, $6, $7
C lo c k 4
31
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:762 (0.55, The Stalling Example, CC2 to CC7): What the bubble carries The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on slide...
- part11.md:806 (0.53, The Stalling Example, CC2 to CC7): Slide 13's test after a stall The pipeline has the forwarding unit and the hazard detection unit of slide 24. As on...

### L21-32: add $9, $4, $2 or $4, $4, $2 and $4, $2, $5 b u b b le lw $ 2 , . . .

Preview: [../../web-content/slides/L21-32.webp](../../web-content/slides/L21-32.webp). Content words: 36. Flags: check.

```text
add $9, $4, $2 or $4, $4, $2 and $4, $2, $5 b u b b le lw $ 2 , . . .
Hazard
ID/EX.MemRead
detection
4
unit ID/EX
2
10 10
I F /ID W rite
WB
EX/MEM
M 0
Control u M WB
x MEM/WB
0
11
IF/ID EX M WB
P C W rite
4 $4 $2
M
Ins truction
2 u
x
Registers
2 Data
Instruction ALU
PC memory
memory $2 $5 M
u
M x
u
x
4 2
lw $2, 20($1) 2 5
and $4, $2, $5 M 2
or $4, $4, $2 4 4 u
x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
unit
Slt $1, $6, $7
C lo c k 5
32
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:602 (0.10, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...
- part11.md:1033 (0.09, Quick Revision: Data Hazards,...): The load-use stall - Stall when == ID/EX.MemRead == is 1 and ID/EX.RegisterRt equals IF/ID.RegisterRs or...

### L21-33: a f te r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $4 , . . . b u b b le

Preview: [../../web-content/slides/L21-33.webp](../../web-content/slides/L21-33.webp). Content words: 39. Flags: check.

```text
a f te r < 1 > add $9, $4, $2 or $4, $4, $2 a nd $4 , . . . b u b b le
Hazard
ID/EX.MemRead
detection
4
unit ID/EX
2
10 10
WB
IF / ID W rite
EX/MEM
M 10
Control u M WB
x MEM/WB
0
0
IF/ID EX M WB
P C W rit e
4 $4 $4
M
I ns truc t io n
2 u
x
Registers
Data
Instruction ALU
PC memory
memory $2 $2 M
u
M x
u
x
4 4
lw $2, 20($1) 2 2
and $4, $2, $5 M 4
9 4 u
or $4, $4, $2 x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
unit
Slt $1, $6, $7
C lo c k 6
33
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:602 (0.09, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...
- part11.md:1033 (0.08, Quick Revision: Data Hazards,...): The load-use stall - Stall when == ID/EX.MemRead == is 1 and ID/EX.RegisterRt equals IF/ID.RegisterRs or...

### L21-34: a f te r < 2 > a ft e r < 1 > add $9, $4, $2 or $4, . . . a nd $ 4 , . . .

Preview: [../../web-content/slides/L21-34.webp](../../web-content/slides/L21-34.webp). Content words: 40. Flags: check.

```text
a f te r < 2 > a ft e r < 1 > add $9, $4, $2 or $4, . . . a nd $ 4 , . . .
Hazard
ID/EX.MemRead
detection
unit ID/EX
10 10
WB
I F/ IDW r ite
EX/MEM
M 10
Control u M WB
x MEM/WB
0
1
IF/ID EX M WB
$4
PC W rite
M
In s tr uc t io n
u
x
Registers
4 Data
Instruction ALU
PC memory
memory $2 M
u
M x
u
x
4
lw $2, 20($1) 2
and $4, $2, $5 M 4 4
or $4, $4, $2 9 u
x
add $9, $4, $2 ID/EX.RegisterRt Forwarding
unit
Slt $1, $6, $7
C lo c k 7
34
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:670: Cycle IF ID EX MEM WB Stall ForwardA, ForwardB Why :- :- :- :- :- :- :-: :-: :- CC2 ( Slide 29 ) and lw before<1> before<2> before<3> no 00, 00 No load in EX. CC3 ( Slide 30 ) or and lw before<1>...

Best unmarked candidates:

- part11.md:602 (0.09, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...
- part11.md:1033 (0.08, Quick Revision: Data Hazards,...): The load-use stall - Stall when == ID/EX.MemRead == is 1 and ID/EX.RegisterRt equals IF/ID.RegisterRs or...

### L21-35: Control (or Branch) Instructions PCSrc

Preview: [../../web-content/slides/L21-35.webp](../../web-content/slides/L21-35.webp). Content words: 54. Flags: check.

```text
Control (or Branch) Instructions PCSrc
ID/EX
0
M
u WB
x EX/MEM
1
Control M WB
MEM/WB
The branch decision is not IF/ID
EX M WB
made till the MEM stage - so
what instructions, if at all, Add
Add
should we insert into the 4 Add result
RegWrite
Branch
pipeline following the branch Shift
left 2
MemWrite
ALUSrc
instructions?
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
Instruction 16 32 6
[15-0]
Control signals
Sign ALU MemRead
extend control
emanate from Instruction
[20-16]
the control 0
M
ALUOp
portions of the Instruction u
[15-11] x
1
pipeline registers RegDst
35
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:1: In the first half of this lecture (see Pipelined Hazards ), we resolved data hazards with forwarding and load-use stalls. A second hazard class arises from branch and jump instructions. A control...
- part12.md:5: In our five-stage Microprocessor without Interlocked Pipeline Stages (MIPS) pipeline (Lecture 18 on the Lectures 1 to 20 page), control signals come from pipeline registers. Look at where branch...
- part12.md:7: In our five-stage Microprocessor without Interlocked Pipeline Stages (MIPS) pipeline (Lecture 18 on the Lectures 1 to 20 page), control signals come from pipeline registers. Look at where branch...

Best unmarked candidates:

- part12.md:19 (0.55, Why Branches Stall or Flush the...): l21b-branch-in-mem-datapath Caption: Unoptimized five-stage pipeline from Slides 35 and 36: the branch target adder...
- part11.md:171 (0.08, The Hardware Solution: Forwarding): Part of slide 7 Where it is What it does here :- :- :- RegWrite the WB field It is 1 when the instruction will write...

### L21-36: Control (or Branch) Hazards

Preview: [../../web-content/slides/L21-36.webp](../../web-content/slides/L21-36.webp). Content words: 49. Flags: check.

```text
Control (or Branch) Hazards
Problem with branches in the pipeline we have so far
- The branch decision is not made till the MEM stage - so what instructions, if at all,
should we insert into the pipeline following the branch instructions?
Possible solution: stall the pipeline till branch decision is known
- Not efficient, slow the pipeline significantly!
Another solution: predict the branch outcome
- e.g., always predict branch-not-taken - continue with next sequential instructions
- If the prediction is wrong have to flush the pipeline behind the branch - discard
instructions already fetched or decoded - and continue execution at the branch
target
36
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:11: Two basic hardware strategies handle this three-cycle uncertainty: - Always stall: Hold fetch until the branch decision finishes in MEM. That inserts three wasted cycles on every branch, taken or...

Best unmarked candidates:

- part12.md:9 (0.10, Why Branches Stall or Flush the...): In our five-stage Microprocessor without Interlocked Pipeline Stages (MIPS) pipeline (Lecture 18 on the Lectures 1...
- part12.md:452 (0.10, Quick Revision: Control Hazards and...): Term Also written as Defined at Card text :- :- :- :- control hazard branch hazard l21b-pipelined-hazards Pipeline...

### L21-37: Predicting Branch-not-taken:

Preview: [../../web-content/slides/L21-37.webp](../../web-content/slides/L21-37.webp). Content words: 49. Flags: check.

```text
Predicting Branch-not-taken:
Mis-prediction delay
Program Time (in clock cycles)
execution CC 1 CC 2 CC 3 CC 4 CC 5 CC 6 CC 7 CC 8 CC 9
order
(in instructions)
40 beq $1, $3, 7 IM Reg DM Reg
44 and $12, $2, $5 IM Reg DM Reg
48 or $13, $6, $2 IM Reg DM Reg
52 add $14, $2, $2 IM Reg DM Reg
72 lw $4, 50($7) IM Reg DM Reg
The outcome of branch taken (prediction wrong) is decided only when
beq is in the MEM stage, so the following three sequential instructions
already in the pipeline have to be flushed and execution resumes at lw 37
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:27: Consider the taken branch 40: beq 1, 3, 7 from Slide 37 under predict-not-taken with MEM-stage resolution. Remember from the Lecture 4 notes on the page for Lectures 1 to 20 that MIPS branch...

Best unmarked candidates:

- part12.md:126 (0.14, Worked Branch-Taken Trace: Clock 3...): mips 36: sub 10, 4, 8 40: beq 1, 3, 7 target = 40 + 4 + (7 4) = 72 44: and 12, 2, 5 fetched speculatively, then...
- part12.md:155 (0.13, Worked Branch-Taken Trace: Clock 3...): pipeline-diagram preset=l21-41 Step through cc=3 and cc=4 to watch IF.Flush turn and 12, 2, 5 into a single bubble...

### L21-38: Optimizing the Pipeline to Reduce

Preview: [../../web-content/slides/L21-38.webp](../../web-content/slides/L21-38.webp). Content words: 71. Flags: check.

```text
Optimizing the Pipeline to Reduce
Branch Delay
Move the branch decision from the MEM stage (as in our current
pipeline) earlier to the ID stage
- Calculating the branch target address involves moving the branch adder from the
EX stage to the ID stage - inputs to this adder, the PC value and the immediate
fields are already available in the IF/ID pipeline register
- Calculating the branch decision is efficiently done, e.g., for equality test, by
XORing respective bits and then ORing all the results and inverting, rather than
using the ALU to subtract and then test for zero (when there is a carry delay)
With the more efficient equality test we can put it in the ID stage without significantly
lengthening this stage - remember an objective of pipeline design is to keep pipeline
stages balanced
- We must correspondingly make additions to the forwarding and hazard detection
units to forward to or stall the branch at the ID stage in case the branch decision
depends on an earlier result
38
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:97: To shrink the 3-cycle branch misprediction penalty, we move both pieces of branch resolution from EX and MEM earlier into the ID stage : 1. Branch target address adder: Move the shift-left-2 unit...
- part12.md:99: To shrink the 3-cycle branch misprediction penalty, we move both pieces of branch resolution from EX and MEM earlier into the ID stage : 1. Branch target address adder: Move the shift-left-2 unit...

Best unmarked candidates:

- part12.md:115 (0.55, Flushing with `IF.Flush`): l21b-branch-in-id-datapath Caption: Optimized pipelined datapath from Slides 38 to 40: moving the shift-left-2...
- part12.md:452 (0.07, Quick Revision: Control Hazards and...): Term Also written as Defined at Card text :- :- :- :- control hazard branch hazard l21b-pipelined-hazards Pipeline...

### L21-39: Flushing on Misprediction

Preview: [../../web-content/slides/L21-39.webp](../../web-content/slides/L21-39.webp). Content words: 42. Flags: check.

```text
Flushing on Misprediction
Same strategy as for stalling on load-use data hazard…
Zero out all the control values (or the instruction itself) in pipeline
registers for the instructions following the branch that are already in
the pipeline - effectively turning them into nops - so they are
flushed
- In the optimized pipeline, with branch decision made in the ID stage, we have
to flush only one instruction in the IF stage - the branch delay penalty is then
only one clock cycle
39
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:107: Flushing a mispredicted instruction reuses the load-use stall mechanism (see hazard detection unit ). We zero out the instruction or its control bits, turning it into a harmless nop ( 0x0000 0000...

Best unmarked candidates:

- part12.md:113 (0.15, Flushing with `IF.Flush`): To discard that single instruction when a branch is taken, we add one control signal named IF.Flush . Asserting...
- part12.md:115 (0.11, Flushing with `IF.Flush`): l21b-branch-in-id-datapath Caption: Optimized pipelined datapath from Slides 38 to 40: moving the shift-left-2...

### L21-40: Optimized Datapath for Branch

Preview: [../../web-content/slides/L21-40.webp](../../web-content/slides/L21-40.webp). Content words: 42. Flags: check.

```text
Optimized Datapath for Branch
IF.Flush
Hazard
detection IF.Flush control zeros out the instruction in the IF/ID
unit
ID/EX
pipeline register (which follows the branch)
M
u
x
WB
EX/MEM
M
Control u M WB
x MEM/WB
0
IF/ID EX M WB
4 Shift
left 2
M
u
x
Registers =
Instruction Data
PC ALU
memory memory M
u
M x
u
x
Sign
extend
M
u
x
Forwarding
unit
Branch decision is moved from the MEM stage to the ID stage - simplified drawing
not showing enhancements to the forwarding and hazard detection units 40
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:111: To discard that single instruction when a branch is taken, we add one control signal named IF.Flush . Asserting IF.Flush = 1 zeros out the instruction field of the IF/ID pipeline register on the...

Best unmarked candidates:

- part11.md:604 (0.11, How the Hardware Stalls): l21a-hazard-detection-datapath Slide 24: the pipelined datapath with both the forwarding unit and the hazard...
- part11.md:602 (0.10, How the Hardware Stalls): Slide 24 adds the hazard detection unit to the datapath of slide 14. Its inputs are ID/EX.MemRead , ID/EX.RegisterRt...

### L21-41: Reducing Branch Delay

Preview: [../../web-content/slides/L21-41.webp](../../web-content/slides/L21-41.webp). Content words: 42. Flags: check.

```text
Reducing Branch Delay
Move hardware to determine outcome to ID stage
- Target address adder
- Register comparator
Example: branch taken
36: sub $10, $4, $8
40: beq $1, $3, 7
44: and $12, $2, $5
48: or $13, $2, $6
52: add $14, $4, $2
56: slt $15, $6, $7
...
72: lw $4, 50($7)
41
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:123: Consider the code sequence from Slide 41, where beq 1, 3, 7 is taken:

Best unmarked candidates:

- part12.md:147 (0.55, Worked Branch-Taken Trace: Clock 3...): l21b-branch-taken-cc3-cc4 Caption: Two-cycle snapshot of the ID-resolved branch-taken example (Slides 41 to 43):...
- part12.md:31 (0.12, Predict-Not-Taken Misprediction Delay): While beq advances from IF in Clock Cycle 1 (CC1) to MEM in CC4, the pipeline fetches three sequential instructions:...

### L21-42: Example: Branch Taken

Preview: [../../web-content/slides/L21-42.webp](../../web-content/slides/L21-42.webp). Content words: 11. Flags: check.

```text
Example: Branch Taken
42
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:137: - Clock 3 (Slide 42): sub 10, 4, 8 runs in EX, beq 1, 3, 7 runs in ID, and and 12, 2, 5 fetches in IF at PC = 44 . Inside ID, IF/ID supplies 44 and immediate 7 ; Sign-extend and Shift left 2...

Best unmarked candidates:

- part12.md:147 (0.15, Worked Branch-Taken Trace: Clock 3...): l21b-branch-taken-cc3-cc4 Caption: Two-cycle snapshot of the ID-resolved branch-taken example (Slides 41 to 43):...
- part12.md:125 (0.10, Worked Branch-Taken Trace: Clock 3...): Consider the code sequence from Slide 41, where beq 1, 3, 7 is taken:

### L21-43: Example: Branch Taken

Preview: [../../web-content/slides/L21-43.webp](../../web-content/slides/L21-43.webp). Content words: 11. Flags: check.

```text
Example: Branch Taken
43
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:141: - Clock 4 (Slide 43): PC now holds 72 , so IF fetches the target instruction 72: lw 4, 50( 7) while PC + 4 computes 76 . Inside ID sits a Bubble (nop) created when IF.Flush cleared and 12, 2, 5...

Best unmarked candidates:

- part12.md:125 (0.10, Worked Branch-Taken Trace: Clock 3...): Consider the code sequence from Slide 41, where beq 1, 3, 7 is taken:
- part12.md:13 (0.07, Why Branches Stall or Flush the...): Two basic hardware strategies handle this three-cycle uncertainty: - Always stall: Hold fetch until the branch...

### L21-44: Data Hazards for Branches

Preview: [../../web-content/slides/L21-44.webp](../../web-content/slides/L21-44.webp). Content words: 43.

```text
Data Hazards for Branches
We must correspondingly make additions to the forwarding and hazard detection units to forward
to or stall the branch at the ID stage in case the branch decision depends on an earlier result
If a comparison register is a destination of 2nd or 3rd preceding ALU instruction
add $1, $2, $3 IF ID EX MEM WB
add $4, $5, $6 IF ID EX MEM WB
… IF ID EX MEM WB
beq $1, $4, target IF ID EX MEM WB
Can resolve using forwarding
44
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:206: Moving the branch comparison into ID creates a tighter timing constraint. A branch now needs its source registers rs and rt in ID , one cycle earlier than EX. Therefore, the forwarding unit and...
- part12.md:210: Suppose a branch comparison register is written by the 2nd preceding or 3rd preceding ALU instruction:

Best unmarked candidates:

- part12.md:239 (0.31, One-Stall-Cycle Branch Hazards): l21b-branch-data-1stall Caption: One-stall-cycle data hazard for branches (Slide 45): when beq depends on a 2nd...
- part12.md:231 (0.28, One-Stall-Cycle Branch Hazards): Now suppose a comparison register is the destination of either the immediately preceding ALU instruction or the 2nd...

### L21-45: Data Hazards for Branches

Preview: [../../web-content/slides/L21-45.webp](../../web-content/slides/L21-45.webp). Content words: 32.

```text
Data Hazards for Branches
If a comparison register is a destination of preceding ALU instruction
or 2nd preceding load instruction
- Need 1 stall cycle
lw $1, addr IF ID EX MEM WB
add $4, $5, $6 IF ID EX MEM WB
beq stalled IF ID
beq $1, $4, target ID EX MEM WB
45
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:229: Now suppose a comparison register is the destination of either the immediately preceding ALU instruction or the 2nd preceding load instruction:

Best unmarked candidates:

- part12.md:208 (0.33, 3. Data Hazards for Branches): Moving the branch comparison into ID creates a tighter timing constraint. A branch now needs its source registers rs...
- part12.md:221 (0.30, Zero-Stall Forwarding into ID): l21b-branch-data-fwd Caption: Data hazards for branches with zero stalls (Slide 44): results from the 3rd preceding...

### L21-46: Data Hazards for Branches

Preview: [../../web-content/slides/L21-46.webp](../../web-content/slides/L21-46.webp). Content words: 30.

```text
Data Hazards for Branches
If a comparison register is a destination of immediately
preceding load instruction
- Need 2 stall cycles
lw $1, addr IF ID EX MEM WB
beq stalled IF ID
beq stalled ID
beq $1, $0, target ID EX MEM WB
46
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:247: The worst-case branch data hazard occurs when a comparison register is written by an immediately preceding load instruction:

Best unmarked candidates:

- part12.md:239 (0.34, One-Stall-Cycle Branch Hazards): l21b-branch-data-1stall Caption: One-stall-cycle data hazard for branches (Slide 45): when beq depends on a 2nd...
- part12.md:231 (0.33, One-Stall-Cycle Branch Hazards): Now suppose a comparison register is the destination of either the immediately preceding ALU instruction or the 2nd...

### L21-47: Simple Example: Comparing Performance

Preview: [../../web-content/slides/L21-47.webp](../../web-content/slides/L21-47.webp). Content words: 57. Flags: check.

```text
Simple Example: Comparing Performance
Compare performance for single-cycle, multicycle, and pipelined
data paths using the gcc instruction mix
- Assume 2ns for memory access, 2ns for ALU operation, 1ns for register
read or write
- Assume gcc instruction mix 23% loads, 13% stores, 19% branches, 2%
jumps, 43% ALU
- For pipelined execution assume
50% of the loads are followed immediately by an instruction that uses the result of
the load
25% of branches are mis-predicted
branch delay on mis-prediction is 1 clock cycle
jumps always incur 1 clock cycle delay so their average time is 2 clock cycles
47
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:301: Slides 47 and 48 compare single-cycle, multicycle, and pipelined datapaths on a realistic gcc workload using these timing and hazard parameters: - Functional-unit delays: Memory access = 2 ns ,...
- part12.md:303: Slides 47 and 48 compare single-cycle, multicycle, and pipelined datapaths on a realistic gcc workload using these timing and hazard parameters: - Functional-unit delays: Memory access = 2 ns ,...

Best unmarked candidates:

- part12.md:423 (0.61, Pipelined CPI, Rounding Note, and...): Q8 (Why Unconditional Jumps Still Cost 2 Cycles). On Slides 47 and 48, unconditional jumps ( j ) require no register...
- part12.md:323 (0.60, Benchmark Assumptions and...): datapath-timing preset=l21-47 Inspect the stage delays ( 2 ns , 2 ns , 1 ns ) and gcc mix from Slide 47. Watch lw...

### L21-48: Simple Example: Comparing Performance

Preview: [../../web-content/slides/L21-48.webp](../../web-content/slides/L21-48.webp). Content words: 46.

```text
Simple Example: Comparing Performance
Single-cycle : average instruction time 8 ns
Multicycle : average instruction time 8.04 ns
Pipelined:
- Loads use 1 cc (clock cycle) when no load-use dependency and 2 cc when there is
dependency - given 50% of loads are followed by dependency the average cc per load is 1.5
- Stores use 1 cc each
- Branches use 1 cc when predicted correctly and 2 cc when not - given 25% mis-prediction
average cc per branch is 1.25
- Jumps use 2 cc each
- ALU instructions use 1 cc each
- Therefore, average CPI is
1.5 × 23% + 1 × 13% + 1.25 × 19% + 2 × 2% + 1 × 43% = 1.18
- Therefore, average instruction time is 1.18 × 2 = 2.36 ns
48
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:310: First, compute the single-cycle and multicycle baselines: 1. Single-cycle datapath: Every instruction takes cycles per instruction (CPI) = 1 , and lw sets the clock period (IF 2 ns + ID 1 ns + EX...
- part12.md:327: In the five-stage pipeline, the clock period is again 2 ns (set by the slowest stage), and ideal CPI is 1 cycle per instruction plus hazard stalls: - Loads ( 23% ): Half take 1 cycle ( 0.5 1 = 0.5...

Best unmarked candidates:

- part12.md:305 (0.12, Benchmark Assumptions and...): Slides 47 and 48 compare single-cycle, multicycle, and pipelined datapaths on a realistic gcc workload using these...
- part12.md:441 (0.09, Quick Revision: Control Hazards and...): Concept Key formula or rule Where :- :- :- MEM-resolved branch penalty Predict-not-taken flushes ==3 sequential...

### L21-49: Thank You!

Preview: [../../web-content/slides/L21-49.webp](../../web-content/slides/L21-49.webp). Content words: 9. Flags: skipped.

```text
Thank You!
49
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part11.md:598 (0.00, How the Hardware Stalls): Why not make the bubble by setting the instruction bits to 0, the way a nop is 32 zero bits? Slide 23 answers: the...
- part12.md:109 (0.00, Flushing with `IF.Flush`): Flushing a mispredicted instruction reuses the load-use stall mechanism (see hazard detection unit ). We zero out...

### L25-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L25-1.webp](../../web-content/slides/L25-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part13.md:1: A conditional branch is taken when it jumps to its target. It is not taken when execution falls through to the next instruction. The pipeline must fetch the next instruction before it knows which...

Best unmarked candidates:

- part13.md:484 (0.03, Why Branches Correlate): A correlating predictor , also called a two-level predictor , uses the behaviour of other branches to make its...
- part13.md:854 (0.02, Tournament Predictors): A tournament predictor keeps two predictors, one based on global information and one based on local information. A...

### L25-2: Today's Agenda

Preview: [../../web-content/slides/L25-2.webp](../../web-content/slides/L25-2.webp). Content words: 19. Flags: check.

```text
Today's Agenda
Branch Prediction Techniques
- Static
- Dynamic
- Correlating predictors
- Tournament predictor
- Branch Target Buffer
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:5: The lecture's agenda has five parts, and these notes follow it. Static techniques fix the guess before the program runs, so it never changes. Dynamic predictors are hardware that changes its guess...

Best unmarked candidates:

- part13.md:1246 (0.07, Quick Revision: Branch Predictors): Term Also written as Defined at Card text :- :- :- :- branch delay slot delay slot l25-delayed-branch The place...
- part13.md:1158 (0.06, The Branch Target Buffer): Slide 42 gives the penalty for each case, in clock cycles:

### L25-3: Delayed Branch Technique

Preview: [../../web-content/slides/L25-3.webp](../../web-content/slides/L25-3.webp). Content words: 20.

```text
Delayed Branch Technique
Compiler statically schedules an independent instruction
in the branch delay slot.
How many Branch delay slots for MIPS?
The delayed branch instruction is always executes
irrespective of whether branch is taken or not.
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:9: Before any hardware remembers anything, the compiler can already help with a branch. The slides give two such ideas. The first hides the lost cycle behind useful work. The second fixes one guess...
- part13.md:66: Filling a delay slot when the branch needs the instruction before it A compiler must fill the delay slot of this beq . L is the branch target, and the dots stand for code that does not touch t4 or...

Best unmarked candidates:

- part13.md:1225 (0.09, Quick Revision: Branch Predictors): Static, 1-bit, 2-bit and n-bit predictors - MIPS has ==one== branch delay slot, because the branch is decided in ID....
- part13.md:56 (0.09, Static Prediction): Often no instruction fits the delay slot, and the pipeline must still fetch something after the branch. So it...

### L25-4: Static Prediction

Preview: [../../web-content/slides/L25-4.webp](../../web-content/slides/L25-4.webp). Content words: 26.

```text
Static Prediction
Does not take into account the run-time history of the particular
branch instruction - whether it was taken or not taken recently,
how often it was taken or not taken, etc.
Simplest static prediction:
- Predict always taken
- Predict always not taken
More complex static prediction:
- Performed at compile time by analyzing the program…
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:54: Often no instruction fits the delay slot, and the pipeline must still fetch something after the branch. So it guesses. A static guess is fixed for each branch before the program runs.

Best unmarked candidates:

- part13.md:68 (0.18, Static Prediction): Filling a delay slot when the branch needs the instruction before it A compiler must fill the delay slot of this beq...
- part13.md:83 (0.18, Static Prediction): Given. The listing in the question. add writes s4 and beq reads s4 . or is the first instruction on the fall-through...

### L25-5: Dynamic prediction: 1-bit Predictor

Preview: [../../web-content/slides/L25-5.webp](../../web-content/slides/L25-5.webp). Content words: 34.

```text
Dynamic prediction: 1-bit Predictor
Branch- prediction buffer or branch history table (BHT) is a cache
indexed by a fixed lower portion of the address of the branch
instruction
1-bit prediction: for each index the BHT contains one prediction bit
(also called history bit) that says if the branch was last taken or not
- Prediction is that branch will do the same again
1 prediction bit
0
a31a30…a11…a2a1a0 branch instruction
1K-entry BHT
10-bit index
1
Instruction memory
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:106: A static guess cannot follow a branch whose behaviour changes while the program runs. Dynamic prediction solves this in hardware. The processor records what each branch did and guesses that it...

Best unmarked candidates:

- part13.md:274 (0.18, The 2-bit Predictor): Two branches sharing one entry A 1K-entry BHT is indexed by address bits 11 to 2. Branch A at 0x0040 0010 is always...
- part13.md:198 (0.18, The 2-bit Predictor): The slide asks for the accuracy of the 2-bit predictor on the loop of slide 6.

### L25-6: Dynamic prediction:1-bit Predictor

Preview: [../../web-content/slides/L25-6.webp](../../web-content/slides/L25-6.webp). Content words: 47.

```text
Dynamic prediction:1-bit Predictor
Meaning of prediction bit
- 1 = branch was last taken
- 0 = branch was last not taken
Using the BHT
- Index into the BHT and use the prediction bit to predict branch behavior
Note the prediction bit may have been set by a different branch instruction with the
same lower address bits but that does not matter - the history bit is simply a hint
- If prediction is wrong, invert prediction bit
Example: Consider a loop branch that is taken 9 times in a row and then
not taken once. What is the prediction accuracy of 1-bit predictor for this
branch assuming only this branch ever changes its corresponding
prediction bit?
- Answer: 80%. Because there are two mis-predictions - one on the first iteration
and one on the last iteration. Why?
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:124: The slide adds a note: the bit may have been set by a different branch instruction with the same lower address bits . Take two branches at 0x0040 0010 and 0x0040 1010. Both have the same low 12...
- part13.md:272: Two branches sharing one entry A 1K-entry BHT is indexed by address bits 11 to 2. Branch A at 0x0040 0010 is always taken. Branch B at 0x0040 1010 is never taken. They run in the order B, A, B, A,...

Best unmarked candidates:

- part13.md:198 (0.71, The 2-bit Predictor): The slide asks for the accuracy of the 2-bit predictor on the loop of slide 6.
- part13.md:200 (0.19, The 2-bit Predictor): Given. The same loop branch: taken 9 times, then not taken once, run again and again. Only this branch uses its...

### L25-7: Dynamic prediction: 2-bit Predictor

Preview: [../../web-content/slides/L25-7.webp](../../web-content/slides/L25-7.webp). Content words: 24. Flags: check.

```text
Dynamic prediction: 2-bit Predictor
2-bit Prediction: for each index the BHT contains two prediction
bits that change as shown in the figure below.
Key idea: the prediction must be wrong twice for it to be changed.
Example: What is the prediction accuracy of a 2-bit predictor on the loop of
the previous example?
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:173: The loop exit is one unusual outcome, yet with one bit it costs two misses. One is at the exit and one at the start of the next run. A better predictor should not let one odd outcome change its...

Best unmarked candidates:

- part13.md:274 (0.65, The 2-bit Predictor): Two branches sharing one entry A 1K-entry BHT is indexed by address bits 11 to 2. Branch A at 0x0040 0010 is always...
- part13.md:403 (0.59, n-bit Counters): A 2-bit counter is the case n = 2 . Its values are 0 to 3, written 00 to 11, and the threshold is 2 1 = 2 . So 10...

### L25-8: 2-bit Predictor Statistics

Preview: [../../web-content/slides/L25-8.webp](../../web-content/slides/L25-8.webp). Content words: 21.

```text
2-bit Predictor Statistics
Prediction accuracy of 4K-entry 2-bit prediction buffer on SPEC89 benchmarks:
accuracy is lower for integer programs (gcc, espresso, eqntott, li) than for FP
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:333: A loop is one branch; real programs have thousands. Slides 8 and 9 measure a 2-bit buffer on ten programs of the SPEC89 benchmark set. The slides mark four of them as integer programs (gcc,...

Best unmarked candidates:

- part13.md:371 (0.63, How Well a 2-bit Buffer Predicts): l25-accuracy-2bit Misprediction frequency of a 4096-entry and an unlimited 2-bit buffer on ten SPEC89 benchmarks...
- part13.md:198 (0.22, The 2-bit Predictor): The slide asks for the accuracy of the 2-bit predictor on the loop of slide 6.

### L25-9: 2-bit Predictor Statistics

Preview: [../../web-content/slides/L25-9.webp](../../web-content/slides/L25-9.webp). Content words: 18. Flags: check.

```text
2-bit Predictor Statistics
Prediction accuracy of 4K-entry 2-bit prediction buffer vs. "infinite" 2-bit buffer:
increasing buffer size from 4K does not significantly improve performance
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:358: Slide 9 adds a second bar for a buffer with unlimited entries. That buffer gives every branch its own entry, so no two branches share one. The slide concludes that increasing buffer size from 4K...

Best unmarked candidates:

- part13.md:1121 (0.53, Which Predictor Wins, and How Accurate): Every curve falls steeply over the first few Kbits and then flattens. The local predictor stops improving at about...
- part13.md:753 (0.53, Accuracy of Correlating Predictors): The slide's colour key at the top gives the 4096-entry series the colour of the unlimited bars and the reverse. The...

### L25-10: n-bit Predictors

Preview: [../../web-content/slides/L25-10.webp](../../web-content/slides/L25-10.webp). Content words: 26.

```text
n-bit Predictors
Use an n-bit counter which, therefore, represents a value X
where 0 ≤ X ≤ 2n - 1
- Increment X if branch is taken (to a max of 2n)
- Decrement X if branch is not taken (to a min of 0)
- If X ≥ 2n-1, then predict taken; otherwise, untaken
Studies show that there is no significant improvement in
performance using n-bit predictors with n > 2, so 2-bit
predictors are implemented in most systems
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:379: If two bits help, more bits might help more. Slide 10 generalises the idea to n bits, using a counter instead of the figure's arrows.

Best unmarked candidates:

- part13.md:949 (0.54, A Worked Tournament Example): - The LHT entry and the GHR shift left by one place. The new outcome enters on the right: 1 for taken, 0 for not...
- part13.md:198 (0.24, The 2-bit Predictor): The slide asks for the accuracy of the 2-bit predictor on the loop of slide 6.

### L25-11: Correlating Predictors

Preview: [../../web-content/slides/L25-11.webp](../../web-content/slides/L25-11.webp). Content words: 51.

```text
Correlating Predictors
The 2-bit predictor schemes use only the recent behavior of a single branch
to predict the future behavior of that branch.
But, many a times, we find that the behavior of one branch is dependent on
the behavior of other branches.
There is a correlation between different branches.
Branch Predictors that use the behavior of other branches to make a
prediction are called Correlating or two-level predictors.
They make use of global information rather than local behavior information.
The information about any number of earlier branches can be maintained.
For example, if we maintain the information about three earlier branches, B1, B2 and
B3, the behavior of the current branch now depends on how these three earlier
branches behaved.
There are eight different possibilities, from all three of them not taken (000) to all of
them taken (111).
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:476: Some branches cannot be predicted from their own past, however many bits the entry has. Their outcome depends on what other branches did just before. A correlating predictor uses that.

Best unmarked candidates:

- part13.md:734 (0.25, Accuracy of Correlating Predictors): A correlating predictor spends bits on history instead of on more rows. Slide 20 asks whether that is a good trade...
- part13.md:625 (0.24, A (1,1) Predictor): When the correlation carries no information Use the code of slide 13 with d alternating 1, 2, 1, 2 (four runs). -...

### L25-12: Correlating Predictors

Preview: [../../web-content/slides/L25-12.webp](../../web-content/slides/L25-12.webp). Content words: 40.

```text
Correlating Predictors
if (aa == 2) DSUBUI R3, R1, #2
aa = 0; BNEZ R3, L1 ; branch b1 (aa != 2)
if (bb == 2) DADD R1, R0, R0 ; aa = 0
L1: DSUBUI R3, R2, #2
bb=0;
BNEZ R3, L2 ; branch b2 (bb != 2)
if (aa! = bb) {… DADD R2, R0, R0 ; bb = 0
L2: DSUB R3, R2, R1 ; R3 = aa - bb
BEQZ R3, L3 ; branch b3 (aa == bb)
Code fragment from Corresponding MIPS code:
eqntott SPEC89 benchmark aa is in R1, bb is in R2
Key idea: branch b3 behavior is correlated with the behavior of branches b1
and b2
- Because if branches b1 and b2 are both not taken, then the statements following the
branches will set aa=0 and bb=0
⇒ b3 will be taken
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:488: Slide 12 shows a real case, from the eqntott program of SPEC89. In C:

Best unmarked candidates:

- part13.md:755 (0.73, Accuracy of Correlating Predictors): The slide claims the (2,2) predictor outperforms the simple 2-bit predictor with the same number of total bits ....
- part13.md:1084 (0.56, Which Predictor Wins, and How Accurate): The first four FP programs take 90% or more of their predictions from the local predictor. The slide gives no...

### L25-13: Correlating Predictors: Simple Example

Preview: [../../web-content/slides/L25-13.webp](../../web-content/slides/L25-13.webp). Content words: 30. Flags: check.

```text
Correlating Predictors: Simple Example
if (d == 0) BNEZ R1, L1 ; branch b1 (d != 0)
d = 1; DADDIU R1, R0, #1 ; d==0, so d=1
if (d == 1) { L1: DADDIU R3, R1, #-1
BNEZ R3, L2 ; branch b2 (d != 1)
…
L2
Simple code Corresponding MIPS code:
fragment d is in R1
Initial Value Values of d
of d d==0? b1 before b2 d==1? b2
0 yes not taken 1 yes not taken
1 no taken 1 yes not taken
2 no taken 2 no taken
Possible execution sequences assuming d is one of 0, 1, or 2
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:525: A smaller code fragment shows how badly a predictor can do when it ignores the correlation. Slide 13 keeps a variable d in R1 :

Best unmarked candidates:

- part13.md:625 (0.65, A (1,1) Predictor): When the correlation carries no information Use the code of slide 13 with d alternating 1, 2, 1, 2 (four runs). -...
- part13.md:502 (0.21, Why Branches Correlate): text DSUBUI R3, R1, 2 BNEZ R3, L1 ; branch b1 (aa != 2) DADD R1, R0, R0 ; aa = 0 L1: DSUBUI R3, R2, 2 BNEZ R3, L2 ;...

### L25-14: Correlating Predictors: Impact of Ignoring

Preview: [../../web-content/slides/L25-14.webp](../../web-content/slides/L25-14.webp). Content words: 30. Flags: check.

```text
Correlating Predictors: Impact of Ignoring
Correlation
Initial Value Values of d
of d d==0? b1 before b2 d==1? b2
0 yes not taken 1 yes not taken
1 no taken 1 yes not taken
2 no taken 2 no taken
Possible execution sequences assuming d is one of 0, 1, or 2
d= b1 b1 new b1 b2 b2 new b2
prediction action prediction prediction action prediction
2 NT T T NT T T
0 T NT NT T NT NT
2 NT T T NT T T
0 T NT NT T NT NT
Behavior of 1-bit predictor initialized to not taken with d alternating
between 2 and 0: 100% mis-prediction!
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:552: Slide 14 runs a 1-bit predictor on this code, one entry per branch.

Best unmarked candidates:

- part13.md:544 (0.43, Ignoring the Correlation): Initial d d == 0 ? b1 d before b2 d == 1 ? b2 :-: :-: :- :-: :-: :- 0 yes not taken 1 yes not taken 1 no taken 1 yes...
- part13.md:606 (0.33, A (1,1) Predictor): d b1 holds Previous branch b1 uses b1 action b1 result New b1 b2 holds Previous branch b2 uses b2 action b2 result...

### L25-15: Correlating Predictors:

Preview: [../../web-content/slides/L25-15.webp](../../web-content/slides/L25-15.webp). Content words: 36. Flags: check.

```text
Correlating Predictors:
Taking Correlation into Account
Each branch has two different branch prediction buffers: (X/Y)
Predictor used in case the previous branch in the application has not been taken
Predictor used in case the previous branch in the application has been taken
The content of the two branch prediction buffers are determined by the branch to
which they belong.
Which of the two branch prediction buffers are used is depending on the outcome
of the previous branch in the application
d= b1 b1 new b1 b2 b2 new b2
prediction action prediction prediction action prediction
2 NT/NT T T/NT NT/NT T NT/T
0 T/NT NT T/NT NT/T NT NT/T
2 T/NT T T/NT NT/T T NT/T
0 T/NT NT T/NT NT/T NT NT/T
Behavior of 1-bit predictor with 1-bit of correlation, assuming initially NT/NT and d
alternating between 0 and 2: mis-predictions only on first iteration.
Predictions used in RED.
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:579: The fix is to let the previous branch choose which guess to use. On slide 15 each branch gets two 1-bit predictors instead of one, written X/Y:

Best unmarked candidates:

- part13.md:693 (0.67, (m,n) Predictors and the Global...): The predictor of slide 15 uses one earlier branch and 1-bit entries. The slides call it a (1,1) predictor : 1 bit of...
- part13.md:564 (0.44, Ignoring the Correlation): d b1 prediction b1 action b1 result New b1 prediction b2 prediction b2 action b2 result New b2 prediction :-: :-:...

### L25-16: Correlating Predictors: (m,n) Predictors

Preview: [../../web-content/slides/L25-16.webp](../../web-content/slides/L25-16.webp). Content words: 34. Flags: check.

```text
Correlating Predictors: (m,n) Predictors
The correlating predictor as before - 1 bit of prediction plus 1 correlating bit -
is called a (1,1) predictor
Generalization of the (1,1) predictor is the (m,n) predictor
(m,n) predictor : uses the behavior of the last m branches to choose from one
of 2m branch predictors, each of which is an n-bit predictor
The history of the most recent m branches is recorded in an m-bit shift
register called the m-bit global history register
- Shift-in the bit for the most recent branch, shift-out the bit for the least recent branch
Index into the BHT by concatenating the lower bits of the branch instruction
address with the m-bit global history to access an n-bit entry
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:691: The predictor of slide 15 uses one earlier branch and 1-bit entries. The slides call it a (1,1) predictor : 1 bit of correlation and 1 bit of prediction. Using more earlier branches, or more bits...

Best unmarked candidates:

- part13.md:716 (0.36, (m,n) Predictors and the Global...): The right bit of the GHR is the most recent branch, which matches the shift in on the right.
- part13.md:707 (0.31, (m,n) Predictors and the Global...): Slide 18 shows a (2,1) predictor. It uses the last 2 branches to choose from 2 2 = 4 predictions, and each is 1 bit....

### L25-17: (2,2) Correlating Branch Predictors

Preview: [../../web-content/slides/L25-17.webp](../../web-content/slides/L25-17.webp). Content words: 6. Flags: check.

```text
(2,2) Correlating Branch Predictors
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:701: Slide 17 draws a (2,2) predictor as four 2-bit BHTs side by side. k address bits pick one of 2 k rows, the same row in all four tables. The 2-bit global history then chooses one of the four...

Best unmarked candidates:

- part13.md:724 (0.57, (m,n) Predictors and the Global...): l25-mn-predictor A (2,2) predictor with 16 rows: 4 address bits pick a row, the 2-bit global history register picks...
- part13.md:588 (0.22, A (1,1) Predictor): shows one branch's two predictors and the multiplexor that picks one.

### L25-18: (2, 1) Correlating Branch Predictors

Preview: [../../web-content/slides/L25-18.webp](../../web-content/slides/L25-18.webp). Content words: 17. Flags: check.

```text
(2, 1) Correlating Branch Predictors
A (2,1) correlated branch predictor
Uses the behavior of the last 2 branches to choose from 22 different
predictions
Uses a 1 bit predictor for each of the 4 prediction buffers
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:705: Slide 18 shows a (2,1) predictor. It uses the last 2 branches to choose from 2 2 = 4 predictions, and each is 1 bit. The slide labels the four predictions A/B/C/D:

Best unmarked candidates:

- part13.md:1233 (0.18, Quick Revision: Branch Predictors): Correlating predictors - An (m,n) predictor uses the last ==m== branches to choose one of == 2 m == n-bit...
- part13.md:588 (0.18, A (1,1) Predictor): shows one branch's two predictors and the multiplexor that picks one.

### L25-19: Example of (2,2) Correlating Predictor

Preview: [../../web-content/slides/L25-19.webp](../../web-content/slides/L25-19.webp). Content words: 6. Flags: check.

```text
Example of (2,2) Correlating Predictor
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:718: Slide 19 gives sizes. Its (2,2) predictor has 64 total entries , indexed by 6 bits . The 6 bits are 2 bits of global history and 4 low bits of the branch address. The 4 address bits pick one of 2...

Best unmarked candidates:

- part13.md:797 (0.62, Counting the Bits of a BHT): - Case (2) is the predictor of slide 19: 16 rows and 64 counters, so 64 2 = 128 bits agrees. - Case (3) put back...
- part13.md:478 (0.30, Correlating Predictors): Some branches cannot be predicted from their own past, however many bits the entry has. Their outcome depends on...

### L25-20: Accuracy of Correlating Predictors [..2]

Preview: [../../web-content/slides/L25-20.webp](../../web-content/slides/L25-20.webp). Content words: 19.

```text
Accuracy of Correlating Predictors [..2]
The (2,2) predictor not only 4096 Entries 2-bit BHT
outperforms the simply 2-bit predictor
with the same number of total bits (8K Unlimited Entries 2-bit BHT
total bits), it often outperforms a 2-bit 1024 Entries (2,2) BHT
predictor with an unlimited number of
entries.
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:732: A correlating predictor spends bits on history instead of on more rows. Slide 20 asks whether that is a good trade when the total number of bits is the same.

Best unmarked candidates:

- part13.md:478 (0.24, Correlating Predictors): Some branches cannot be predicted from their own past, however many bits the entry has. Their outcome depends on...
- part13.md:771 (0.20, Counting the Bits of a BHT): Bits in an (m,n) BHT total bits = 2 m n rows selected by the address

### L25-21: Example: BHT Size

Preview: [../../web-content/slides/L25-21.webp](../../web-content/slides/L25-21.webp). Content words: 26.

```text
Example: BHT Size
How many bits are in a (0,2) predictor with 4K entries?
- Total bits = 20 × 2 × 4K = 8K
How many bits are in a (2,2) predictor with 16 entries?
- Total bits = 64 × 2 = 128
How many branch-selected entries are in a (2,2) predictor that has a total of 8K
bits in the BHT? How many bits of the branch address are used to access the BHT?
- Total bits = 8K = 22 × 2 × no. of prediction entries selected by branch
Therefore, no. of prediction entries selected by branch = 1K
Therefore, no. of bits of branch address used to index BHT = 10
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:765: Exams ask how big a BHT is, or how many rows fit a budget. One rule answers all of these.

Best unmarked candidates:

- part13.md:1233 (0.67, Quick Revision: Branch Predictors): Correlating predictors - An (m,n) predictor uses the last ==m== branches to choose one of == 2 m == n-bit...
- part13.md:722 (0.53, (m,n) Predictors and the Global...): The slides use "entries" in two senses. Slide 19 counts every 2-bit counter (64). Slide 21 counts only the rows the...

### L25-22: Tournament Predictors

Preview: [../../web-content/slides/L25-22.webp](../../web-content/slides/L25-22.webp). Content words: 25.

```text
Tournament Predictors
Motivation for correlating branch predictors: 2-bit local
predictor failed on important branches; by adding global
information, performance has improved.
Tournament predictors: Use two predictors, 1 based on global
information and 1 based on local information, and combine
with a selector
Hopes to select right predictor for right branch (or right context
of branch)
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:850: Correlating predictors were introduced because the 2-bit local predictor failed on some important branches, and adding global information improved them. But many branches, such as loop branches,...

Best unmarked candidates:

- part13.md:875 (0.29, The Alpha 21264 Tournament Predictor): The local predictor has two levels:
- part13.md:882 (0.25, The Alpha 21264 Tournament Predictor): l25-alpha-tournament The Alpha 21264 tournament predictor: (a) the local, global and choice tables feeding one...

### L25-23: Tournament Predictor in Alpha 21264

Preview: [../../web-content/slides/L25-23.webp](../../web-content/slides/L25-23.webp). Content words: 31.

```text
Tournament Predictor in Alpha 21264
4K 2-bit counter to choose between a global predictor and a local predictor
Global predictor also has 4K entries and is indexed by the history of the
last 12 branches; each entry in the global predictor is a standard 2-bit
predictor
- 12-bit pattern: ith bit is 0 => ith prior branch not taken
ith bit is 1 => ith prior branch taken
00,10,11 00,01,11
1
Use 2 2
Use 1
3 4K × 2
10 01 01 10 .. bits
01 .
Use 1 Use 2
10 12
00,11 00,11
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:856: The Alpha 21264 processor has a tournament predictor. Slides 23 to 25 describe its three parts and their sizes.

Best unmarked candidates:

- part13.md:882 (0.82, The Alpha 21264 Tournament Predictor): l25-alpha-tournament The Alpha 21264 tournament predictor: (a) the local, global and choice tables feeding one...
- part13.md:949 (0.62, A Worked Tournament Example): - The LHT entry and the GHR shift left by one place. The new outcome enters on the right: 1 for taken, 0 for not...

### L25-24: Tournament Predictor in Alpha 21264

Preview: [../../web-content/slides/L25-24.webp](../../web-content/slides/L25-24.webp). Content words: 37.

```text
Tournament Predictor in Alpha 21264
Local predictor consists of a 2-level predictor:
- Top level a local history table consisting of 1K 10-bit entries; each 10-bit entry corresponds
to the most recent 10 branch outcomes for the entry. The 10-bit history allows patterns of
10 branches to be discovered and predicted. Indexed by local branch address.
- Next level Selected entry from the local history table is used to index a table of 1K entries
consisting a 3-bit saturating counters, which provide the local prediction
1K ×
1K × 10 3
bits
bits
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:873: The local predictor has two levels:

Best unmarked candidates:

- part13.md:902 (0.37, The Alpha 21264 Tournament Predictor): A longer local history Suppose the Alpha 21264's local history entries were 12 bits long instead of 10, with still...
- part13.md:858 (0.31, The Alpha 21264 Tournament Predictor): The Alpha 21264 processor has a tournament predictor. Slides 23 to 25 describe its three parts and their sizes.

### L25-25: Tournament Predictor in Alpha 21264

Preview: [../../web-content/slides/L25-25.webp](../../web-content/slides/L25-25.webp). Content words: 15.

```text
Tournament Predictor in Alpha 21264
Total size: 4K*2 + 4K*2 + 1K*10 + 1K*3 = 29K bits!
(~180K transistors)
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:890: Slide 25 adds up the storage. Each table's size is its entries times its bits per entry.

Best unmarked candidates:

- part13.md:875 (0.44, The Alpha 21264 Tournament Predictor): The local predictor has two levels:
- part13.md:858 (0.41, The Alpha 21264 Tournament Predictor): The Alpha 21264 processor has a tournament predictor. Slides 23 to 25 describe its three parts and their sizes.

### L25-26: 8x2 GPT

Preview: [../../web-content/slides/L25-26.webp](../../web-content/slides/L25-26.webp). Content words: 25.

```text
8x2 GPT
01
Example 11
10
11
010 01 00
100 01 01
001 11 10
add bits 000 10 01
011 00
MUX 00
110 00
11
000 10
10
100 01
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:924: Slides 26 to 36 run a small tournament predictor on three branches. One warning before the walk: in three places the slides change a table in a way no stated rule explains. These notes follow the...

Best unmarked candidates:

- part13.md:1014 (0.20, A Worked Tournament Example): Row LHT LPT GPT CPT Why :-: :-: :-: :-: :-: :- 0 010 01 01 00 no change 1 100 00 11 11 LPT: branch 2 counted down,...
- part13.md:179 (0.10, The 2-bit Predictor): State Prediction After a taken branch After a not taken branch :-: :- :-: :-: 11 taken 11 10 10 taken 11 00 01 not...

### L25-27: 8x2 GPT

Preview: [../../web-content/slides/L25-27.webp](../../web-content/slides/L25-27.webp). Content words: 24.

```text
8x2 GPT
01
11
10
11
010 01 00
100 01 01
001 11 10
000 10 01
100100 011 00
MUX 00
110 00
11
000 10
10
100 01
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:980: Branch 1: address 100100, taken 1. Local lookup. ( Slide 27 , Slide 28 ) The low bits 100 = 4 pick LHT row 4, which holds 011. And 011 = 3 picks LPT row 3, which holds 10. Its first bit is 1, so...

Best unmarked candidates:

- part13.md:955 (0.41, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:1014 (0.20, A Worked Tournament Example): Row LHT LPT GPT CPT Why :-: :-: :-: :-: :-: :- 0 010 01 01 00 no change 1 100 00 11 11 LPT: branch 2 counted down,...

### L25-28: 8x2 GPT

Preview: [../../web-content/slides/L25-28.webp](../../web-content/slides/L25-28.webp). Content words: 25.

```text
8x2 GPT
01
11
10
11
010 01 00
100 01 01
001 11 10
000 10 1 1 01
100100 011 00
MUX
GP 00
110 00
11
000 10
100 01 1 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:980: Branch 1: address 100100, taken 1. Local lookup. ( Slide 27 , Slide 28 ) The low bits 100 = 4 pick LHT row 4, which holds 011. And 011 = 3 picks LPT row 3, which holds 10. Its first bit is 1, so...

Best unmarked candidates:

- part13.md:945 (0.56, A Worked Tournament Example): The slides never say which CPT values mean "local". They can be read off the example. On slide 28 the CPT entry is...
- part13.md:966 (0.51, A Worked Tournament Example): The GHR holds 110. The black arrows on slide 26 are a fixed drawing: they do not point at the rows any branch uses....

### L25-29: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-29.webp](../../web-content/slides/L25-29.webp). Content words: 26.

```text
Branch Outcome 8x2 GPT
T 01
11
10
11
010 01 00
100 01 01
001 11 10
000 10 1 1 01
100100 011 00
MUX
GP 00
110 00
11
000 10
100 01 1 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:980: Branch 1: address 100100, taken 1. Local lookup. ( Slide 27 , Slide 28 ) The low bits 100 = 4 pick LHT row 4, which holds 011. And 011 = 3 picks LPT row 3, which holds 10. Its first bit is 1, so...

Best unmarked candidates:

- part13.md:955 (0.38, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:1014 (0.20, A Worked Tournament Example): Row LHT LPT GPT CPT Why :-: :-: :-: :-: :-: :- 0 010 01 01 00 no change 1 100 00 11 11 LPT: branch 2 counted down,...

### L25-30: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-30.webp](../../web-content/slides/L25-30.webp). Content words: 25.

```text
Branch Outcome 8x2 GPT
T 01
11
10
11
010 01 00
100 01 01
001 11 11
000 11 1 1 01
100100 111 00
MUX 00
110 00
11
000 10
100 01 1 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 0 1
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:980: Branch 1: address 100100, taken 1. Local lookup. ( Slide 27 , Slide 28 ) The low bits 100 = 4 pick LHT row 4, which holds 011. And 011 = 3 picks LPT row 3, which holds 10. Its first bit is 1, so...

Best unmarked candidates:

- part13.md:991 (0.59, A Worked Tournament Example): Branch 2: address 100010, not taken 1. Local lookup. ( Slide 31 ) The low bits 010 = 2 pick LHT row 2, which holds...
- part13.md:955 (0.35, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...

### L25-31: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-31.webp](../../web-content/slides/L25-31.webp). Content words: 27.

```text
Branch Outcome 8x2 GPT
T 01
11
10
11
010 01 00
100 01 01
001 11 11
000 11 0 0 01
100100 111 00
MUX
LP 00
100010 110 00
11
000 10
100 01 0 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 0 1
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:989: Branch 2: address 100010, not taken 1. Local lookup. ( Slide 31 ) The low bits 010 = 2 pick LHT row 2, which holds 001. And 001 = 1 picks LPT row 1, which holds 01. The first bit is 0, so the...

Best unmarked candidates:

- part13.md:945 (0.56, A Worked Tournament Example): The slides never say which CPT values mean "local". They can be read off the example. On slide 28 the CPT entry is...
- part13.md:955 (0.34, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...

### L25-32: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-32.webp](../../web-content/slides/L25-32.webp). Content words: 28.

```text
Branch Outcome 8x2 GPT
T 01
NT 11
10
11
010 01 00
100 01 01
001 11 11
000 11 0 0 01
100100 111 00
MUX
LP 00
100010 110 00
11
000 10
100 01 0 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 0 1
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:989: Branch 2: address 100010, not taken 1. Local lookup. ( Slide 31 ) The low bits 010 = 2 pick LHT row 2, which holds 001. And 001 = 1 picks LPT row 1, which holds 01. The first bit is 0, so the...

Best unmarked candidates:

- part13.md:955 (0.33, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:1014 (0.23, A Worked Tournament Example): Row LHT LPT GPT CPT Why :-: :-: :-: :-: :-: :- 0 010 01 01 00 no change 1 100 00 11 11 LPT: branch 2 counted down,...

### L25-33: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-33.webp](../../web-content/slides/L25-33.webp). Content words: 26.

```text
Branch Outcome 8x2 GPT
T 01
NT 11
10
11
010 01 00
100 00 00
000 11 11
000 11 0 0 01
100100 111 00
MUX 00
100010 110 00
11
000 10
100 01 0 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 0 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:989: Branch 2: address 100010, not taken 1. Local lookup. ( Slide 31 ) The low bits 010 = 2 pick LHT row 2, which holds 001. And 001 = 1 picks LPT row 1, which holds 01. The first bit is 0, so the...

Best unmarked candidates:

- part13.md:1001 (0.58, A Worked Tournament Example): Branch 3: address 110100, taken 1. A change before the lookup. ( Slide 34 ) GPT row 7 reads 00 on slide 34, but it...
- part13.md:955 (0.30, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...

### L25-34: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-34.webp](../../web-content/slides/L25-34.webp). Content words: 28.

```text
Branch Outcome 8x2 GPT
T 01
NT 11
10
11
010 01 00
100 00 00
000 11 11
000 11 0 1 00
100100 111 00
MUX
LP 00
100010 110 00
11
110100 000 10
100 01 0 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 0 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:999: Branch 3: address 110100, taken 1. A change before the lookup. ( Slide 34 ) GPT row 7 reads 00 on slide 34, but it was 01 on slide 33, and no branch has used row 7. No stated rule changes it....

Best unmarked candidates:

- part13.md:955 (0.29, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:179 (0.13, The 2-bit Predictor): State Prediction After a taken branch After a not taken branch :-: :- :-: :-: 11 taken 11 10 10 taken 11 00 01 not...

### L25-35: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-35.webp](../../web-content/slides/L25-35.webp). Content words: 28.

```text
Branch Outcome 8x2 GPT
T 01
NT 11
T 10
11
010 01 00
100 00 00
000 11 11
000 11 0 1 00
100100 111 00
MUX
LP 00
100010 110 00
11
110100 000 10
100 01 0 10
10
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 0 1 0
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:999: Branch 3: address 110100, taken 1. A change before the lookup. ( Slide 34 ) GPT row 7 reads 00 on slide 34, but it was 01 on slide 33, and no branch has used row 7. No stated rule changes it....

Best unmarked candidates:

- part13.md:955 (0.27, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:179 (0.12, The 2-bit Predictor): State Prediction After a taken branch After a not taken branch :-: :- :-: :-: 11 taken 11 10 10 taken 11 00 01 not...

### L25-36: Branch Outcome 8x2 GPT

Preview: [../../web-content/slides/L25-36.webp](../../web-content/slides/L25-36.webp). Content words: 27.

```text
Branch Outcome 8x2 GPT
T 01
NT 11
T 11
11
010 01 00
100 00 00
000 11 11
000 11 0 1 00
100100 111 00
MUX 00
100010 110 00
11
110100 000 10
100 10 0 01
11
8x3 LHT 8x2 LPT 01
11
Branch Prediction 01
10 1 0 1
8x2 CPT GHR BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:999: Branch 3: address 110100, taken 1. A change before the lookup. ( Slide 34 ) GPT row 7 reads 00 on slide 34, but it was 01 on slide 33, and no branch has used row 7. No stated rule changes it....

Best unmarked candidates:

- part13.md:955 (0.26, A Worked Tournament Example): Row LHT LPT GPT CPT :-: :-: :-: :-: :-: 0 010 01 01 00 1 100 01 11 11 2 001 11 10 10 3 000 10 11 10 4 011 00 00 01 5...
- part13.md:179 (0.11, The 2-bit Predictor): State Prediction After a taken branch After a not taken branch :-: :- :-: :-: 11 taken 11 10 10 taken 11 00 01 not...

### L25-37: % of predictions from local predictor in

Preview: [../../web-content/slides/L25-37.webp](../../web-content/slides/L25-37.webp). Content words: 32.

```text
% of predictions from local predictor in
Tournament Prediction Scheme
0% 20% 40% 60% 80% 100%
nasa7 98%
matrix300 100%
tomcatv 94%
doduc 90%
spice 55%
fpppp 76%
gcc 72%
espresso 63%
eqntott 37%
li 69%
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1065: A tournament predictor only pays off if the two predictors really win on different branches. Slides 37 to 39 measure that on SPEC89.

Best unmarked candidates:

- part13.md:740 (0.12, Accuracy of Correlating Predictors): Benchmark 4096 entries, 2-bit Unlimited entries, 2-bit 1024 rows, (2,2) :- :-: :-: :-: nasa7 1 0 1 matrix300 0 0 0...
- part13.md:875 (0.11, The Alpha 21264 Tournament Predictor): The local predictor has two levels:

### L25-38: Accuracy of Branch Prediction

Preview: [../../web-content/slides/L25-38.webp](../../web-content/slides/L25-38.webp). Content words: 36.

```text
Accuracy of Branch Prediction
99%
tomcatv 99%
100%
95%
doduc 84%
97%
86%
fpppp 82%
98% Profile-based
2-bit counter
88% Tournament
li 77%
98%
86%
espresso 82%
96%
88%
gcc 70%
94%
0% 20% 40% 60% 80% 100%
Profile: branch profile from last execution
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1086: Slide 38 compares three predictors on six programs. One of them is static: profile-based prediction. The program is run once and the outcome of each branch is recorded; the slide calls this the...

Best unmarked candidates:

- part13.md:740 (0.09, Accuracy of Correlating Predictors): Benchmark 4096 entries, 2-bit Unlimited entries, 2-bit 1024 rows, (2,2) :- :-: :-: :-: nasa7 1 0 1 matrix300 0 0 0...
- part13.md:755 (0.07, Accuracy of Correlating Predictors): The slide claims the (2,2) predictor outperforms the simple 2-bit predictor with the same number of total bits ....

### L25-39: Accuracy v. Size (SPEC89)

Preview: [../../web-content/slides/L25-39.webp](../../web-content/slides/L25-39.webp). Content words: 35. Flags: check.

```text
Accuracy v. Size (SPEC89)
10%
Conditional branch misprediction rate
9%
8%
7% Local - 2 bit counters
6%
5%
4%
Correlating - (2,2) scheme
3%
2% Tournament
1%
0%
0 8 16 24 32 40 48 56 64 72 80 88 96 104 112 120 128
Total predictor size (Kbits)
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1111: Slide 39 asks how accuracy depends on the total size of the predictor, from 0 to 128 Kbits. These values are read from the chart, so they are approximate.

Best unmarked candidates:

- part13.md:757 (0.08, Accuracy of Correlating Predictors): l25-accuracy-correlating Misprediction frequency of a 4096-entry 2-bit BHT, an unlimited 2-bit BHT and a 1024-row...
- part13.md:1103 (0.07, Which Predictor Wins, and How Accurate): l25-accuracy-tournament Prediction accuracy of profile-based, 2-bit counter and tournament predictors on six SPEC89...

### L25-40: Branch Target Buffer [.1]

Preview: [../../web-content/slides/L25-40.webp](../../web-content/slides/L25-40.webp). Content words: 14.

```text
Branch Target Buffer [.1]
Branch target buffer is going to supply the address for a
predicted branch
Using the predicted address we fetch the instruction and
then proceed further
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1133: A correct "taken" guess is not enough on its own. To fetch from the target in the very next cycle, the pipeline needs the target address early. It needs it while the branch is still being fetched,...

Best unmarked candidates:

- part13.md:1158 (0.40, The Branch Target Buffer): Slide 42 gives the penalty for each case, in clock cycles:
- part13.md:1143 (0.39, The Branch Target Buffer): Field What it holds :- :- tag Bits of the branch's address, to check that this entry belongs to this branch target...

### L25-41: Branch Target Buffer [..2]

Preview: [../../web-content/slides/L25-41.webp](../../web-content/slides/L25-41.webp). Content words: 14.

```text
Branch Target Buffer [..2]
Cache like structure to store the last seen target address for a given
branch
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1139: Slide 41 calls the BTB a cache like structure to store the last seen target address for a given branch . Each entry has two fields:

Best unmarked candidates:

- part13.md:1171 (0.91, The Branch Target Buffer): l25-btb The branch target buffer: (a) the structure of slide 41 with tag comparators, the hit signal and the target...
- part13.md:1221 (0.42, The Branch Target Buffer): The BTB removes the wait for the target address, and the direction predictor decides whether that target is used.

### L25-42: Branch Target Buffer […3]

Preview: [../../web-content/slides/L25-42.webp](../../web-content/slides/L25-42.webp). Content words: 6. Flags: check.

```text
Branch Target Buffer […3]
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1156: Slide 42 gives the penalty for each case, in clock cycles:

Best unmarked candidates:

- part13.md:1239 (0.54, Quick Revision: Branch Predictors): Tournament predictors and the BTB - The Alpha 21264 predictor holds ==29K== bits: 8 + 8 + 10 + 3 . Alpha 21264 - The...
- part13.md:1143 (0.46, The Branch Target Buffer): Field What it holds :- :- tag Bits of the branch's address, to check that this entry belongs to this branch target...

### L25-43: Thank You!

Preview: [../../web-content/slides/L25-43.webp](../../web-content/slides/L25-43.webp). Content words: 9. Flags: skipped.

```text
Thank You!
43
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part13.md:781 (0.01, Counting the Bits of a BHT): Find. (1) and (2): the total bits. (3): the rows, and the address bits that index them.
- part13.md:795 (0.01, Counting the Bits of a BHT): Check.

### L30-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L30-1.webp](../../web-content/slides/L30-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part14.md:1: The five stage pipeline gives instruction fetch one clock cycle and the memory stage one clock cycle. That plan works only if memory answers within one cycle. Real main memory is much slower. As...

Best unmarked candidates:

- part14.md:1099 (0.01, Worked Example: Perfect Cache, Lower...): (2) CPI 1, same clock. The slide puts it as: the processor is made faster, but the memory system is not. The clock...
- part15.md:144 (0.01, The k-Way Organisation): Slide 41 draws the lookup for a cache with k entries per set. Here s is still the width of the whole block number,...

### L30-2: Today's Agenda

Preview: [../../web-content/slides/L30-2.webp](../../web-content/slides/L30-2.webp). Content words: 26. Flags: check.

```text
Today's Agenda
Exploiting Memory Hierarchy
Cache Memory Organization
- Mapping functions
Cache Memory Performance
- Hit ratio
- Average access time
- Write policy
Multi-level caches
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:5: The lecture's agenda has four parts, and these notes follow it. The first part explains why memory is built as a hierarchy of levels. The second shows how a cache is organised, and in particular...

Best unmarked candidates:

- part14.md:191 (0.06, Why a Mapping Function): The rule that does this is the mapping function : it says which places in the cache each block of main memory may...
- part14.md:171 (0.06, The Cache and Its Design Parameters): Design parameter The question it answers Where these notes treat it :- :- :- Mapping function Where in the cache may...

### L30-3: Memory Hierarchy

Preview: [../../web-content/slides/L30-3.webp](../../web-content/slides/L30-3.webp). Content words: 49.

```text
Memory Hierarchy
Users want large and fast memories… The memory hierarchy in a computing system
- Expensive and they don't like to pay… exists primarily to balance speed, cost, and
capacity - three competing factors in
Make it seem like they have what they want… memory design
- Memory hierarchy
- Hierarchy is inclusive, every level is subset of lower level
- Performance depends on hit rates CPU
Processor
Block of data
(unit of data copy) Increasing distance
Level 1
from the CPU in
access time
Levels in the Level 2
Data are transferred memory hierarchy
Level n
Size of the memory at each level
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:9: No single kind of memory is both large and fast at a price people will pay. This section shows how several kinds are stacked so that the whole feels large and fast, and why that works for real...

Best unmarked candidates:

- part15.md:1180 (0.58, Inclusive and Exclusive Caches): With two cache levels, a block in L1 may or may not also have a copy in L2. Slide 68 shows the two policies. In an...
- part14.md:43 (0.18, Locality): The slide calls locality the principle that makes a memory hierarchy a good idea. It comes in two kinds, and the...

### L30-4: Locality

Preview: [../../web-content/slides/L30-4.webp](../../web-content/slides/L30-4.webp). Content words: 20.

```text
Locality
Locality is a principle that makes having a memory hierarchy
a good idea
If an item is referenced then because of
- Temporal locality: it will tend to be again referenced soon
- Spatial locality: nearby items will tend to be referenced soon
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:39: A small copy helps only if the processor keeps using what is in it. If every access went to a new, random address, the copy would almost never hold the next item needed. Real programs are not like...

Best unmarked candidates:

- part14.md:1249 (0.16, Quick Revision: Memory Hierarchy and...): Technologies and locality - DRAM stores a bit as a charge on a capacitor and uses ==1== transistor per bit; SRAM...
- part14.md:11 (0.13, The Memory Hierarchy and Locality): No single kind of memory is both large and fast at a price people will pay. This section shows how several kinds are...

### L30-5: Memories: Review

Preview: [../../web-content/slides/L30-5.webp](../../web-content/slides/L30-5.webp). Content words: 41.

```text
Memories: Review
DRAM (Dynamic Random Access Memory):
- Value is stored as a charge on capacitor that must be periodically
refreshed, which is why it is called dynamic
- Very small - 1 transistor per bit - but factor of 5 to 10 slower than
SRAM
- Used for main memory
SRAM (Static Random Access Memory):
- Value is stored on a pair of inverting gates that will exist indefinitely as
long as there is power, which is why it is called static
- Very fast but takes up more space than DRAM - 6 transistors per bit
- Used for cache
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:68: The levels of the hierarchy are built from different kinds of memory chip. The slide reviews the two kinds used for main memory and for caches. In both names, "random access" means any address can...
- part14.md:105: Transistor budgets of SRAM and DRAM A cache holds 64 kilobytes (KB) of data in SRAM. Count only the data bits, not tags or support circuits. - (a) How many transistors do the data bits use? - (b)...

Best unmarked candidates:

- part14.md:95 (0.55, DRAM and SRAM): Each inverter uses two transistors (an addition that explains the count). Two inverters use 2 2 = 4 transistors, and...
- part15.md:487 (0.10, Why a Second Level): Slide 53 explains why the second level lowers the miss penalty. The primary cache sits on the same chip as the...

### L30-6: SRAM Cell

Preview: [../../web-content/slides/L30-6.webp](../../web-content/slides/L30-6.webp). Content words: 40.

```text
SRAM Cell
Two transistor inverters are cross connected to implement a basic flip-flop.
The cell is connected to one word line and two bits lines by transistors T1 and T2
When word line is at ground level, the transistors are turned off and the latch retains
its state
Read operation: In order to read state of SRAM cell, the word line is activated to
close switches T1 and T2. Sense/Write circuits at the bottom monitor the state of b
and b' ′
b b
T1 T2
X Y
Word line
Bit lines 6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:83: Slide 6 shows how one SRAM cell stores one bit. It is built from two inverters . An inverter is a gate whose output is the opposite of its input: 1 in gives 0 out, and 0 in gives 1 out. Each...

Best unmarked candidates:

- part14.md:1249 (0.11, Quick Revision: Memory Hierarchy and...): Technologies and locality - DRAM stores a bit as a charge on a capacitor and uses ==1== transistor per bit; SRAM...
- part14.md:107 (0.10, DRAM and SRAM): Transistor budgets of SRAM and DRAM A cache holds 64 kilobytes (KB) of data in SRAM. Count only the data bits, not...

### L30-7: Cache Memory

Preview: [../../web-content/slides/L30-7.webp](../../web-content/slides/L30-7.webp). Content words: 14.

```text
Cache Memory
Small amount of fast memory called Cache memory sits between
normal main memory and CPU
7
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:147: The level just above main memory has a name of its own, the cache. This section says where the cache sits and what a designer must choose for it. It also says why the cache needs a rule for where...

Best unmarked candidates:

- part15.md:487 (0.10, Why a Second Level): Slide 53 explains why the second level lowers the miss penalty. The primary cache sits on the same chip as the...
- part14.md:1279 (0.08, Quick Revision: Memory Hierarchy and...): Term Also written as Defined at Card text :- :- :- :- memory hierarchy l30a-why-hierarchy Levels of memory from...

### L30-8: Cache Design Parameters

Preview: [../../web-content/slides/L30-8.webp](../../web-content/slides/L30-8.webp). Content words: 25.

```text
Cache Design Parameters
Mapping Function
Total Cache Size
- Small enough to reduce the cost and should be large enough
to reduce the average access time
Block Size
Number of Caches
Replacement Algorithm
Write Policy
8
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:167: A designer of a cache must choose six things, which slide 8 lists. The table gives each one with the question it answers.

Best unmarked candidates:

- part14.md:159 (0.28, The Cache and Its Design Parameters): l30a-cache-position Where the cache sits: words move between the CPU and the cache, blocks between the cache and...
- part14.md:155 (0.26, The Cache and Its Design Parameters): Take a lw that asks for one 4-byte word. If the cache holds the block with that word, the cache hands the word over...

### L30-9: Cache memory: Mapping Function

Preview: [../../web-content/slides/L30-9.webp](../../web-content/slides/L30-9.webp). Content words: 26.

```text
Cache memory: Mapping Function
Cache memory is an architectural arrangement which makes
the main memory appear faster to the processor than it
really is.
Why we need mapping?
- Cache memory size is smaller than main memory
- The processor doesn't need to know the existence of the cache!!!
The correspondence between the main memory blocks and
in the cache lines is specified by a mapping function
9
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:182: Main memory holds far more blocks than the cache has room for. So the hardware needs a rule that says where in the cache a given block may go. It also needs a fast way to find that block again.

Best unmarked candidates:

- part14.md:199 (0.23, Why a Mapping Function): 1. How do we know if a data item is in the cache? 2. If it is, how do we find it? 3. If it is not, what do we do?
- part14.md:209 (0.23, Why a Mapping Function): Every cache design starts from the same three questions: is the block here, where is it, and what happens if it is...

### L30-10: Mapping Function from Main to Cache

Preview: [../../web-content/slides/L30-10.webp](../../web-content/slides/L30-10.webp). Content words: 23.

```text
Mapping Function from Main to Cache
Memory
Issues:
How do we know if a data item
is in the cache?
If it is, how do we find it?
If not, what do we do?
Solution depends on cache
mapping scheme…
Cache line Main Memory blocks held
0 0, m, 2m, 3m…2s-m
1 1,m+1, 2m+1…2s-m+1
m-1 m-1, 2m-1,3m-1…2s-1
10
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:195: Slide 10 lists the three questions every cache must answer, whatever its mapping.

Best unmarked candidates:

- part14.md:191 (0.25, Why a Mapping Function): The rule that does this is the mapping function : it says which places in the cache each block of main memory may...
- part14.md:188 (0.21, Why a Mapping Function): - The cache is smaller than main memory, so blocks must share the places in the cache. - The processor does not need...

### L30-11: Direct Mapped Cache

Preview: [../../web-content/slides/L30-11.webp](../../web-content/slides/L30-11.webp). Content words: 29.

```text
Direct Mapped Cache
Cache
000
001
010
011
100
Location determined by address
101
Direct mapped: only one choice
110
111
- (Block address) modulo (#Blocks in cache)
00001 00101 01001 01101 10001 10101 11001 11101
Memory
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:211: The simplest mapping gives every block exactly one entry it may use. This section builds that cache, traces it on a list of accesses, and then splits real addresses into the fields the hardware reads.

Best unmarked candidates:

- part14.md:250 (0.21, Tracing an 8-Block Cache): Given. A direct mapped cache of 8 entries, indexed 000 to 111, with 1 word per block. Every entry starts with V = N....
- part14.md:278 (0.20, Tracing an 8-Block Cache): Index V Tag Data :-: :-: :-: :- 000 Y 10 Mem 10000 001 N 010 Y 10 Mem 10010 011 Y 00 Mem 00011 100 N 101 N 110 Y 10...

### L30-12: Cache Mapping Example [.1]

Preview: [../../web-content/slides/L30-12.webp](../../web-content/slides/L30-12.webp). Content words: 24. Flags: check.

```text
Cache Mapping Example [.1]
Cache Memory
- 8-blocks, 1 word/block, direct mapped
Initial state
Index V Tag Data
000 N
001 N
010 N
011 N
100 N
101 N
110 N
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:244: A trace follows the cache through a list of accesses and records whether each one hits. It is the best way to see a direct mapped cache work, and exam questions often ask for one.

Best unmarked candidates:

- part14.md:149 (0.25, Caches and Mapping): The level just above main memory has a name of its own, the cache. This section says where the cache sits and what a...
- part14.md:278 (0.24, Tracing an 8-Block Cache): Index V Tag Data :-: :-: :-: :- 000 Y 10 Mem 10000 001 N 010 Y 10 Mem 10010 011 Y 00 Mem 00011 100 N 101 N 110 Y 10...

### L30-13: Direct Mapping Example [..2]

Preview: [../../web-content/slides/L30-13.webp](../../web-content/slides/L30-13.webp). Content words: 28.

```text
Direct Mapping Example [..2]
Word addr Binary addr Hit/miss Cache block
22 10 110 Miss 110
Index V Tag Data
000 N
001 N
010 N
011 N
100 N
101 N
110 Y 10 Mem[10110]
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:261: Access Word address Binary (tag, index) Entry before the access Slide Result Why :-: :-: :-: :- :- :- :- 1 22 10, 110 110: V = N Slide 13 miss invalid; 110 gets tag 10 2 26 11, 010 010: V = N...
- part14.md:312: Two words that share an entry, then larger blocks The word addresses 4, 12, 4, 5, 6, 5, 12, 6 are accessed in this order. The cache starts empty and is direct mapped. - (a) The cache has 8 entries...

Best unmarked candidates:

- part14.md:250 (0.57, Tracing an 8-Block Cache): Given. A direct mapped cache of 8 entries, indexed 000 to 111, with 1 word per block. Every entry starts with V = N....
- part14.md:193 (0.57, Why a Mapping Function): A word on names before going on. A cache has a fixed number of places, and each place holds one block at a time....

### L30-14: Direct Mapping Example […3]

Preview: [../../web-content/slides/L30-14.webp](../../web-content/slides/L30-14.webp). Content words: 30.

```text
Direct Mapping Example […3]
Word addr Binary addr Hit/miss Cache block
26 11 010 Miss 010
Index V Tag Data
000 N
001 N
010 Y 11 Mem[11010]
011 N
100 N
101 N
110 Y 10 Mem[10110]
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:261: Access Word address Binary (tag, index) Entry before the access Slide Result Why :-: :-: :-: :- :- :- :- 1 22 10, 110 110: V = N Slide 13 miss invalid; 110 gets tag 10 2 26 11, 010 010: V = N...

Best unmarked candidates:

- part14.md:259 (0.15, Tracing an 8-Block Cache): Read the first two rows like this. Access 1 is word 22, which is 10 110 in binary: tag 10, index 110. Entry 110 has...
- part15.md:13 (0.15, The Limitation of Direct Mapping): Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then...

### L30-15: Direct Mapping Example [….4]

Preview: [../../web-content/slides/L30-15.webp](../../web-content/slides/L30-15.webp). Content words: 31.

```text
Direct Mapping Example [….4]
Word addr Binary addr Hit/miss Cache block
22 10 110 Hit 110
26 11 010 Hit 010
Index V Tag Data
000 N
001 N
010 Y 11 Mem[11010]
011 N
100 N
101 N
110 Y 10 Mem[10110]
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:261: Access Word address Binary (tag, index) Entry before the access Slide Result Why :-: :-: :-: :- :- :- :- 1 22 10, 110 110: V = N Slide 13 miss invalid; 110 gets tag 10 2 26 11, 010 010: V = N...

Best unmarked candidates:

- part14.md:259 (0.18, Tracing an 8-Block Cache): Read the first two rows like this. Access 1 is word 22, which is 10 110 in binary: tag 10, index 110. Entry 110 has...
- part15.md:13 (0.15, The Limitation of Direct Mapping): Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then...

### L30-16: Direct Mapping Example [……5]

Preview: [../../web-content/slides/L30-16.webp](../../web-content/slides/L30-16.webp). Content words: 33.

```text
Direct Mapping Example [……5]
Word addr Binary addr Hit/miss Cache block
16 10 000 Miss 000
3 00 011 Miss 011
16 10 000 Hit 000
Index V Tag Data
000 Y 10 Mem[10000]
001 N
010 Y 11 Mem[11010]
011 Y 00 Mem[00011]
100 N
101 N
110 Y 10 Mem[10110]
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:261: Access Word address Binary (tag, index) Entry before the access Slide Result Why :-: :-: :-: :- :- :- :- 1 22 10, 110 110: V = N Slide 13 miss invalid; 110 gets tag 10 2 26 11, 010 010: V = N...

Best unmarked candidates:

- part15.md:13 (0.14, The Limitation of Direct Mapping): Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then...
- part15.md:17 (0.14, The Limitation of Direct Mapping): l30b-dm-conflict Blocks 0 and 8 both map to entry 0 of an 8-entry direct mapped cache, while the other seven entries...

### L30-17: Direct Mapping Example [……6]

Preview: [../../web-content/slides/L30-17.webp](../../web-content/slides/L30-17.webp). Content words: 32.

```text
Direct Mapping Example [……6]
Word addr Binary addr Hit/miss Cache block
18 10 010 Miss 010
Index V Tag Data
000 Y 10 Mem[10000]
001 N
010 Y 10 Mem[10010]
011 Y 00 Mem[00011]
100 N
101 N
110 Y 10 Mem[10110]
111 N
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:261: Access Word address Binary (tag, index) Entry before the access Slide Result Why :-: :-: :-: :- :- :- :- 1 22 10, 110 110: V = N Slide 13 miss invalid; 110 gets tag 10 2 26 11, 010 010: V = N...

Best unmarked candidates:

- part15.md:13 (0.15, The Limitation of Direct Mapping): Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then...
- part15.md:17 (0.15, The Limitation of Direct Mapping): l30b-dm-conflict Blocks 0 and 8 both map to entry 0 of an 8-entry direct mapped cache, while the other seven entries...

### L30-18: Direct Mapping Cache Operation

Preview: [../../web-content/slides/L30-18.webp](../../web-content/slides/L30-18.webp). Content words: 23. Flags: check.

```text
Direct Mapping Cache Operation
Address is in two parts
Least Significant w bits identify
unique word
Most Significant s bits specify one
memory block
The MSBs are split into a cache line
field r and a tag of s-r (most
significant)
18
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:367: The trace used 5-bit word addresses and blocks of one word. Real addresses are longer, they usually count bytes, and blocks hold several bytes. So the split must be stated in general.

Best unmarked candidates:

- part15.md:27 (0.13, The Limitation of Direct Mapping): The slide then asks for a better mapping. It writes: no line replacement until a line is empty . That means no block...
- part15.md:13 (0.12, The Limitation of Direct Mapping): Take a direct mapped cache with 8 entries, each holding a 1-word block. A loop reads block 0, then block 8, then...

### L30-19: Exercise-1

Preview: [../../web-content/slides/L30-19.webp](../../web-content/slides/L30-19.webp). Content words: 34.

```text
Exercise-1
Consider a machine with a byte addressable main
memory of 216 bytes and block size of 8 bytes.
Assume that a direct mapped cache consisting of 32
lines is used with this machine.
- Show the address format
Into what cache line a byte with add below be stored?
- 0001 0001 0001 1011
- 1100 0011 0011 0100
- 1110 0011 0011 0101
19
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:387: Exercise 1 on slide 19 uses this split with byte addresses.

Best unmarked candidates:

- part14.md:714 (0.08, Multiword Blocks): Run the address 0x0000 1234 through this cache: 0000 0000 0000 0000 0001 0010 0011 0100. Bits 1 to 0 are 00. Bits 3...
- part14.md:1257 (0.06, Quick Revision: Memory Hierarchy and...): Direct mapped addresses Cache Tag Index Offset Where :- :-: :-: :-: :- Exercise 1: 2 16 bytes, 8-byte blocks, 32...

### L30-20: Direct Mapped Cache: Address Subdivision

Preview: [../../web-content/slides/L30-20.webp](../../web-content/slides/L30-20.webp). Content words: 48. Flags: check.

```text
Direct Mapped Cache: Address Subdivision
MIPS style:
A d dre ss ( s h ow ing b it p os itio ns )
31 30 1 3 12 11 2 1 0
Byte
offse t
20 10
H it D a ta
What kind of locality are we taking Tag
Ind e x
advantage of?
In de x V a lid T ag D a ta
0
1
2
1021
1022
1023
20 32
Cache with 1024 1-word blocks: byte offset
(least 2 significant bits) is ignored and
next 10 bits used to index into cache
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:423: Slide 20 draws the hardware of a real direct mapped cache, in the style of the MIPS (Microprocessor without Interlocked Pipeline Stages) processors. Here the address is a 32-bit byte address, and...
- part14.md:472: From field widths back to the cache size A direct mapped cache for 32-bit byte addresses uses a tag of 18 bits, an index of 10 bits and an offset of 4 bits. Each entry also has one valid bit. -...

Best unmarked candidates:

- part14.md:458 (0.80, MIPS-Style Address Subdivision): l30a-mips-subdivision A direct mapped cache with 1024 one-word blocks: the index selects one entry, a comparator...
- part14.md:456 (0.72, MIPS-Style Address Subdivision): The larger cache has a shorter tag. Its index takes 4 more address bits, so the tag keeps 20 - 4 = 16 . redraws...

### L30-21: DECStation 3100 Cache(MIPS R2000 processor)

Preview: [../../web-content/slides/L30-21.webp](../../web-content/slides/L30-21.webp). Content words: 35.

```text
DECStation 3100 Cache(MIPS R2000 processor)
Address (showing bit positions)
3 1 30 17 1 6 15 54 32 10
16 14 Byte
offset
H it D ata
16 bits 32 bits
Valid Tag D ata
16K
entries
16 32
Cache with 16K 1-word blocks: byte offset
(least 2 significant bits) is ignored and
next 14 bits used to index into cache
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:444: Slide 21 shows a real machine of this design: the cache of the DECStation 3100, which uses the MIPS R2000 processor. It has 16K one-word entries. Here K means 1024, so 16 K = 16 1024 = 16 ,384 = 2...

Best unmarked candidates:

- part14.md:593 (0.56, Write Through and Write Back): The fix is a write buffer : a small queue between the cache and main memory where words wait to be written. The...
- part14.md:193 (0.51, Why a Mapping Function): A word on names before going on. A cache has a fixed number of places, and each place holds one block at a time....

### L30-22: Hit and Miss

Preview: [../../web-content/slides/L30-22.webp](../../web-content/slides/L30-22.webp). Content words: 40.

```text
Hit and Miss
Focus on any two adjacent levels - called, upper (closer to CPU) and lower (farther from
CPU) - in the memory hierarchy, because each block copy is always between two
adjacent levels
Terminology:
- block: minimum unit of data to move between levels
- hit: data requested is in upper level
- miss: data requested is not in upper level
- hit rate: fraction of memory accesses that are hits (i.e., found at upper level)
- miss rate: fraction of memory accesses that are not hits
miss rate = 1 - hit rate
- hit time: time to determine if the access is indeed a hit + time to access and deliver
the data from the upper level to the CPU
- miss penalty: time to determine if the access is a miss + time to replace block at
upper level with corresponding block at lower level + time to deliver the block to
the CPU
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:507: Every access either finds its data in the cache or does not, and each outcome has a cost. This section names those costs, then says what the cache does on a read miss and on a write.

Best unmarked candidates:

- part14.md:1279 (0.13, Quick Revision: Memory Hierarchy and...): Term Also written as Defined at Card text :- :- :- :- memory hierarchy l30a-why-hierarchy Levels of memory from...
- part14.md:27 (0.11, Why a Hierarchy): The slide's last point is that performance depends on the hit rate. The hit rate of a level is the fraction of...

### L30-23: Cache Read Hit/Miss

Preview: [../../web-content/slides/L30-23.webp](../../web-content/slides/L30-23.webp). Content words: 47.

```text
Cache Read Hit/Miss
Cache read hit: no action needed
Instruction cache read miss:
1. Send original PC value (current PC - 4, as PC has already been
incremented in first step of instruction cycle) to memory
2. Instruct main memory to perform read and wait for memory to complete
access - stall on read
3. After read completes write cache entry
4. Restart instruction execution at first step to re-fetch instruction
Data cache read miss:
- Similar to instruction cache miss
- To reduce data miss penalty allow processor to execute instructions
while waiting for the read to complete until the word is required - stall
on use
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:529: A read hit is easy: the slide says no action is needed beyond reading the cache. On a read miss, the instruction that asked for the data cannot finish until the data arrives. Slide 23 lists what...

Best unmarked candidates:

- part14.md:527 (0.07, Hit and Miss Terms): A miss penalty can be counted in clock cycles or in nanoseconds. These notes always say which. To convert, multiply...
- part14.md:513 (0.07, Hit and Miss Terms): Slide 22 gives the terms for any two neighbouring levels of the hierarchy, not only cache and main memory. It looks...

### L30-24: Cache Write Hit/Miss

Preview: [../../web-content/slides/L30-24.webp](../../web-content/slides/L30-24.webp). Content words: 52.

```text
Cache Write Hit/Miss
Write-through scheme
- On write hit: replace data in cache and memory with every write hit to avoid
inconsistency
- On write miss: write the word into cache and memory - obviously no need to read
missed word from memory!
- Write-through is slow because of always required memory write
Performance is improved with a write buffer where words are stored while
waiting to be written to memory - processor can continue execution until write
buffer is full
When a word in the write buffer completes writing into main memory that
buffer slot is freed and becomes available for future writes
DEC 3100 write buffer has 4 words
Write-back scheme
- Write the data block only into the cache and write-back the block to main memory
only when it is replaced in cache
- More efficient than write-through, more complex to implement
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:582: A store changes a word. If only the cache's copy changes, main memory still holds the old value, and the two copies disagree. The slide calls this an inconsistency. A write policy is the rule that...

Best unmarked candidates:

- part14.md:786 (0.58, Multiword Blocks): Given. Write through, direct mapped. Writes to byte 64, then reads byte 68. Neither is cached at the start. (a)...
- part14.md:739 (0.13, Multiword Blocks): - Write hit (the address tag equals the entry's tag): carry on as for one-word blocks. Replace the word, and write...

### L30-25: Direct Mapped Cache: Taking Advantage of

Preview: [../../web-content/slides/L30-25.webp](../../web-content/slides/L30-25.webp). Content words: 34.

```text
Direct Mapped Cache: Taking Advantage of
Spatial Locality [.1]
Taking advantage of spatial locality with larger blocks:
Address (showing bit positions)
31 16 1 5 4 32 1 0
16 12 2 Byte
H it T ag D a ta
offset
Index Block offset
1 6 bits 12 8 bits
V T ag D ata
4K
entrie s
16 32 32 32 32
M ux
32
Cache with 4K 4-word blocks: byte offset (least 2 significant bits) is ignored,
next 2 bits are block offset, and the next 12 bits are used to index into cache
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:697: The caches so far hold one word per block, so they never bring in a neighbour. This section makes blocks larger to use spatial locality, then looks at what larger blocks cost.

Best unmarked candidates:

- part14.md:1257 (0.66, Quick Revision: Memory Hierarchy and...): Direct mapped addresses Cache Tag Index Offset Where :- :-: :-: :-: :- Exercise 1: 2 16 bytes, 8-byte blocks, 32...
- part14.md:735 (0.53, Multiword Blocks): Here is that failure with real addresses, in the slide 25 cache. Entry 1 holds the block of bytes 0x0000 0010 to...

### L30-26: Direct Mapped Cache: Taking Advantage of

Preview: [../../web-content/slides/L30-26.webp](../../web-content/slides/L30-26.webp). Content words: 42.

```text
Direct Mapped Cache: Taking Advantage of
Spatial Locality [..2]
Cache replacement in large (multiword) blocks:
- Word read miss: read entire block from main memory
- Word write miss: cannot simply write word and tag! Why?
- Writing in a write-through cache:
If write hit, i.e., tag of requested address and cache entry are
equal, continue as for 1-word blocks by replacing word and writing
block to both cache and memory
If write miss, i.e., tags are unequal, fetch block from memory,
replace word that caused miss, and write block to both cache and
memory
Therefore, unlike case of 1-word blocks, a write miss with a
multiword block causes a memory read
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:728: Multiword blocks change what a miss must do. Slide 26 gives the rules.

Best unmarked candidates:

- part14.md:213 (0.17, The Direct Mapped Cache): The simplest mapping gives every block exactly one entry it may use. This section builds that cache, traces it on a...
- part14.md:1270 (0.17, Quick Revision: Memory Hierarchy and...): Policies, penalties and performance - Write through writes ==the cache and memory== on every write; write back...

### L30-27: Direct Mapped Cache: Taking Advantage of

Preview: [../../web-content/slides/L30-27.webp](../../web-content/slides/L30-27.webp). Content words: 57.

```text
Direct Mapped Cache: Taking Advantage of
Spatial Locality […3]
Miss rate falls at first with increasing 40%
block size as expected, but, as block 35%
size becomes a large fraction of total 30%
cache size, miss rate may go up 25%
Miss rate
20%
because 15%
- there are few blocks 10%
- competition for blocks increases 5%
- blocks get ejected before most of their
0%
4 16 64 256
Block size (bytes)
words are accessed (thrashing in cache) 1 KB
8 KB
Larger blocks leads to larger miss Miss rate vs. block size for
16 KB
64 KB
various cache sizes 256 KB
penalty
- Early restart and critical-word-first can
help
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:813: If larger blocks bring in neighbours, should blocks be as large as possible? Slide 27 answers with a chart of measured miss rates for five cache sizes and four block sizes. The chart prints no...

Best unmarked candidates:

- part14.md:213 (0.16, The Direct Mapped Cache): The simplest mapping gives every block exactly one entry it may use. This section builds that cache, traces it on a...
- part14.md:442 (0.13, MIPS-Style Address Subdivision): The slide asks: what kind of locality are we taking advantage of? The answer is temporal locality only . Each block...

### L30-28: Exercise-2

Preview: [../../web-content/slides/L30-28.webp](../../web-content/slides/L30-28.webp). Content words: 27.

```text
Exercise-2
How many total bits are required for a direct-mapped cache with 128 KB of
data and 1-word block size (32 bits), assuming a 32-bit address?
How many total bits are required for a direct-mapped cache with 128 KB of
data and 4-word block size, assuming a 32-bit address?
Consider a cache with 64 blocks and a block size of 16 bytes. What block
number does byte address 1200 map to?
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:845: A cache advertised as "128 KB" holds 128 KB of data, but it also stores a tag and a valid bit in every entry. Exercise 2 on slide 28 asks how many bits the whole cache needs, and where a given...

Best unmarked candidates:

- part14.md:481 (0.10, MIPS-Style Address Subdivision): Given. 32-bit byte addresses. Tag 18 bits, index 10 bits, offset 4 bits. One valid bit per entry. Find. (a) Block...
- part14.md:1257 (0.10, Quick Revision: Memory Hierarchy and...): Direct mapped addresses Cache Tag Index Offset Where :- :-: :-: :-: :- Exercise 1: 2 16 bytes, 8-byte blocks, 32...

### L30-29: Improving Cache Performance by Increasing

Preview: [../../web-content/slides/L30-29.webp](../../web-content/slides/L30-29.webp). Content words: 36.

```text
Improving Cache Performance by Increasing
Bandwidth
Assume:
- Cache block of 4 words
- 1 clock cycle to send address (1 bus trip)
CPU CPU CPU
- 15 clock cycles for each memory data access
- 1 clock cycle to send data (1 bus trip)
Multiplexor
Cache Cache
Cache
Bus
Bus Bus Bus
Proce- Memory Memory Memory Memory
ssor bank 0 bank 1 bank 2 bank 3
Memory Memory Memory Memory
Memory
bank 0 bank 1 bank 2 bank 3
Interleaved memory units
Memory b. Wide memory organization c. Interleaved memory organization
compete for bus
4 word wide memory and bus 4 word wide memory only
1 + 1*15 +1*1 = 17 cycles 1 +1*15 + 4*1 = 20 cycles
a. One-word-wide
memory organization
Miss penalties
1 + 4*15 + 4*1 = 65 cycles
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:944: Larger blocks raise the miss penalty, because every word of the block must come from memory. So the speed at which memory can deliver a block matters. Slide 29 compares three ways to build the...

Best unmarked candidates:

- part14.md:1270 (0.57, Quick Revision: Memory Hierarchy and...): Policies, penalties and performance - Write through writes ==the cache and memory== on every write; write back...
- part15.md:919 (0.55, Sources of Misses and Design Trade-offs): A larger block, a lower miss rate, and still slower A 1 KB cache misses on 22% of accesses with 16-byte blocks and...

### L30-30: Measuring and Improving Cache Performance

Preview: [../../web-content/slides/L30-30.webp](../../web-content/slides/L30-30.webp). Content words: 33.

```text
Measuring and Improving Cache Performance
Simplified model assuming equal read and write miss penalties:
- CPU time = (execution cycles + memory stall cycles) × cycle time
- The cost of cache accesses that are hits are part of the normal
CPU execution cycles
- Memory stall cycles = number of memory accesses × miss rate ×
miss penalty
Therefore, two ways to improve performance in cache:
- Decrease miss rate
- Decrease miss penalty
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:1027: A hit costs no more than the normal pipeline cycle, but a miss makes the processor wait. This section turns miss rates and miss penalties into the number that decides speed: the clock cycles per...

Best unmarked candidates:

- part14.md:1070 (0.12, Worked Example: Perfect Cache, Lower...): Quantity Value :- :- Instruction cache miss rate 2% Data cache miss rate 4% Miss penalty 40 clock cycles, for every...
- part14.md:1161 (0.11, Worked Example: Perfect Cache, Lower...): A miss rate fix or a miss penalty fix? A machine has a CPI of 1.2 without memory stalls. Its instruction cache miss...

### L30-31: Example

Preview: [../../web-content/slides/L30-31.webp](../../web-content/slides/L30-31.webp). Content words: 42.

```text
Example
Assume for a given machine and program:
- Instruction cache miss rate 2%
- Data cache miss rate 4%
- Miss penalty always 40 cycles
- CPI of 2 without memory stalls
- Frequency of load/stores 36% of instructions
1. How much faster is a machine with a perfect cache that never misses?
2. What happens if we speed up the machine by reducing its CPI to 1 without
changing the clock rate?
3. What happens if we speed up the machine by doubling its clock rate, but if the
absolute time for a miss penalty remains same?
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:1064: Slide 31 asks how much the misses of a real cache cost. It then asks how that cost changes when the processor gets faster but memory does not.
- part14.md:1159: A miss rate fix or a miss penalty fix? A machine has a CPI of 1.2 without memory stalls. Its instruction cache miss rate is 1%, its data cache miss rate is 5%, loads and stores are 30% of...

Best unmarked candidates:

- part14.md:1270 (0.56, Quick Revision: Memory Hierarchy and...): Policies, penalties and performance - Write through writes ==the cache and memory== on every write; write back...
- part14.md:1202 (0.20, Worked Example: Perfect Cache, Lower...): The same machine at twice the clock rate Take the machine of as given there. It has CPI 1.2 without stalls,...

### L30-32: Solution

Preview: [../../web-content/slides/L30-32.webp](../../web-content/slides/L30-32.webp). Content words: 39. Flags: check.

```text
Solution
1. How much faster is a machine with a perfect cache that never misses?
Assume instruction count = I
Instruction miss cycles = I × 2% × 40 = 0.8 × I
Data miss cycles = I × 36% × 4% × 40 = 0.576 × I
So, total memory-stall cycles = 0.8 × I + 0.576 × I = 1.376 × I
- in other words, 1.376 stall cycles per instruction
Therefore, CPI with memory stalls = 2 + 1.376 = 3.376
Assuming instruction count and clock rate remain same for a perfect cache and
a cache that misses:
CPU time with stalls / CPU time with perfect cache
= 3.376 / 2 = 1.688
Performance with a perfect cache is better by a factor of 1.688
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:1084: (1) A perfect cache. With a perfect cache the CPI is the base CPI, 2, because nothing ever stalls.

Best unmarked candidates:

- part14.md:1139 (0.57, Worked Example: Perfect Cache, Lower...): l30a-stall-breakdown CPI split into the base CPI (blue) and memory stall cycles per instruction (red) for the three...
- part14.md:1101 (0.20, Worked Example: Perfect Cache, Lower...): 1. CPI with stalls. 1 + 1.376 = 2.376 . 2. Ratio of CPU times. 2.376 / 1 = 2.376 .

### L30-33: Solution (cont.)

Preview: [../../web-content/slides/L30-33.webp](../../web-content/slides/L30-33.webp). Content words: 38. Flags: check.

```text
Solution (cont.)
2. What happens if we speed up the machine by reducing its CPI to 1 without
changing the clock rate?
Processor is made faster, but the memory system is not?
CPI without stall = 1
CPI with stall = 1 + 1.376 = 2.376 (clock has not changed so stall cycles per
instruction remains same)
CPU time with stalls / CPU time with perfect cache
= CPI with stall / CPI without stall
= 2.376
Performance with a perfect cache is better by a factor of 2.376
Conclusion: Lower the CPI more pronounced is the impact of stall cycles
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:1097: (2) CPI 1, same clock. The slide puts it as: the processor is made faster, but the memory system is not. The clock has not changed, so the miss penalty is still 40 cycles. The stall cycles per...

Best unmarked candidates:

- part14.md:1046 (0.20, Memory Stall Cycles): Memory stall cycles and CPI with stalls CPU time = ( execution cycles + memory stall cycles ) clock cycle time...
- part14.md:1123 (0.19, Worked Example: Perfect Cache, Lower...): Machine CPI without stalls Miss penalty (cycles) Stall cycles per instruction CPI with stalls Ratio to a perfect...

### L30-34: Solution (cont.)

Preview: [../../web-content/slides/L30-34.webp](../../web-content/slides/L30-34.webp). Content words: 44.

```text
Solution (cont.)
3. What happens if we speed up the machine by doubling its clock rate, but if the absolute
time for a miss penalty remains same (no change in the memory system)?
With doubled clock rate, miss penalty = 2 × 40 = 80 clock cycles
Stall cycles per instruction = (I × 2% × 80) + (I × 36% × 4% × 80)
= 2.752
So, faster machine with cache miss has CPI = 2 + 2.752 = 4.752
CPU time with stalls / CPU time with perfect cache
= CPI with stall / CPI without stall
= 4.752 / 2 = 2.376
Performance with a perfect cache is better by a factor of 2.376
Conclusion: with higher clock rate cache misses "hurt more" than with lower clock rate
BITS Pilani, Pilani Campus
```

Mapped to:

- part14.md:1106: (3) Doubled clock, same memory. The memory system does not change, so a miss still takes the same time in ns. But each clock cycle now takes half as long. If the old cycle time is T , the penalty...
- part14.md:1200: The same machine at twice the clock rate Take the machine of as given there. It has CPI 1.2 without stalls, instruction cache miss rate 1%, data cache miss rate 5%, loads and stores 30% of...

Best unmarked candidates:

- part14.md:1046 (0.16, Memory Stall Cycles): Memory stall cycles and CPI with stalls CPU time = ( execution cycles + memory stall cycles ) clock cycle time...
- part14.md:1070 (0.16, Worked Example: Perfect Cache, Lower...): Quantity Value :- :- Instruction cache miss rate 2% Data cache miss rate 4% Miss penalty 40 clock cycles, for every...

### L30-35: Direct Mapping Cache Limitation

Preview: [../../web-content/slides/L30-35.webp](../../web-content/slides/L30-35.webp). Content words: 31.

```text
Direct Mapping Cache Limitation
Fixed location for given block
- If a program accesses 2 blocks that map to the same line
repeatedly, cache misses are very high
- Cache utilization becomes low
Can we device a mapping function such that no line
replacement until a line is empty in cache memory
- Any block of main memory can map to any line of the cache
memory!
35
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1: The direct mapped cache gives every memory block exactly one place in the cache. That keeps a hit fast, because only one place has to be checked. It also means that two busy blocks with the same...
- part15.md:7: A direct mapped cache has one weak spot: two blocks that need the same entry. This section shows the weak spot on a small case, then removes it by letting a block go into any entry.

Best unmarked candidates:

- part14.md:191 (0.15, Why a Mapping Function): The rule that does this is the mapping function : it says which places in the cache each block of main memory may...
- part14.md:209 (0.11, Why a Mapping Function): Every cache design starts from the same three questions: is the block here, where is it, and what happens if it is...

### L30-36: Fully Associative Mapping

Preview: [../../web-content/slides/L30-36.webp](../../web-content/slides/L30-36.webp). Content words: 19.

```text
Fully Associative Mapping
A main memory block can load into any line of cache memory
Memory address is interpreted as tag and word
Tag uniquely identifies block of main memory
36
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:29: In a fully associative cache , a block of main memory can load into any entry of the cache. In the loop of 0 and 8, block 8 can then go into entry 1 while block 0 stays in entry 0. So only the...

Best unmarked candidates:

- part15.md:80 (0.74, Any Block in Any Entry): l30b-fa-organisation A fully associative lookup for the slide 37 cache: the 14-bit tag is compared with the tags of...
- part15.md:9 (0.34, Fully Associative Mapping): A direct mapped cache has one weak spot: two blocks that need the same entry. This section shows the weak spot on a...

### L30-37: Address Split up: Fully Associative Mapping

Preview: [../../web-content/slides/L30-37.webp](../../web-content/slides/L30-37.webp). Content words: 20.

```text
Address Split up: Fully Associative Mapping
Cache Size = 2K words of data
Main memory Size = 64K words
Block Size/Line Size = 4 words
37
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:37: Slide 37 gives a machine and asks for its address split.

Best unmarked candidates:

- part15.md:108 (0.76, The 2-Way Address Split): Quantity Value :- :- Cache data 2K words Main memory 64K words, so 16-bit word addresses (slide 37 working, step 1)...
- part15.md:104 (0.70, The 2-Way Address Split): Slide 40 takes the machine of slide 37 and makes it 2-way set associative.

### L30-38: Fully Associative Cache Organization

Preview: [../../web-content/slides/L30-38.webp](../../web-content/slides/L30-38.webp). Content words: 8.

```text
Fully Associative Cache Organization
38
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:69: Slide 38 shows how a fully associative cache looks up an address. On the slide, s is the width of the tag and w is the width of the word field. In the slide 37 machine, s = 14 and w = 2 .

Best unmarked candidates:

- part15.md:31 (0.16, Any Block in Any Entry): In a fully associative cache , a block of main memory can load into any entry of the cache. In the loop of 0 and 8,...
- part15.md:9 (0.16, Fully Associative Mapping): A direct mapped cache has one weak spot: two blocks that need the same entry. This section shows the weak spot on a...

### L30-39: Set Associative Mapping

Preview: [../../web-content/slides/L30-39.webp](../../web-content/slides/L30-39.webp). Content words: 18. Flags: check.

```text
Set Associative Mapping
Cache is divided into a number of sets
Each set contains a fixed number of lines
A given block maps to any line in a given set
- e.g. 2 lines per set
- 2 way associative mapping
- A given block can be in one of 2 lines in the set
39
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:90: A fully associative cache removes the fight over one entry, but it needs hundreds of comparators. A direct mapped cache needs one comparator, but its blocks fight. Set associative mapping sits...

Best unmarked candidates:

- part15.md:153 (0.72, The k-Way Organisation): l30b-sa-organisation A k-way set associative lookup: the set field picks one row of k entries, k comparators check...
- part15.md:161 (0.31, The k-Way Organisation): Direct mapped and fully associative mapping are the two ends of set associative mapping. A direct mapped cache is...

### L30-40: Address Split up: 2-way Set Associative

Preview: [../../web-content/slides/L30-40.webp](../../web-content/slides/L30-40.webp). Content words: 20.

```text
Address Split up: 2-way Set Associative
Mapping
Cache Size = 2K words
Main memory Size = 64K words
Block Size/Line Size = 4 words
40
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:102: Slide 40 takes the machine of slide 37 and makes it 2-way set associative.
- part15.md:163: More ways for the slide 37 machine Take the machine of slides 37 and 40: 2K words of cache data, 64K words of main memory, 4-word blocks, one address per word. - (a) Give the tag, set and word...

Best unmarked candidates:

- part15.md:1255 (0.58, Quick Revision: Associativity,...): Address splits Cache Tag Set or index Word or offset Where :- :-: :-: :-: :- Slide 37, fully associative ==14== none...
- part15.md:366 (0.20, A 4-Way Set Associative Cache in...): redraws slide 49.

### L30-41: K-Way Set Associative Cache Organization

Preview: [../../web-content/slides/L30-41.webp](../../web-content/slides/L30-41.webp). Content words: 9.

```text
K-Way Set Associative Cache Organization
41
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:142: Slide 41 draws the lookup for a cache with k entries per set. Here s is still the width of the whole block number, and d is the width of the set field. The slide writes the address as three...

Best unmarked candidates:

- part15.md:366 (0.31, A 4-Way Set Associative Cache in...): redraws slide 49.
- part15.md:359 (0.29, A 4-Way Set Associative Cache in...): The lookup on the slide runs in four steps.

### L30-42: Decreasing Miss Rates with Associative Block

Preview: [../../web-content/slides/L30-42.webp](../../web-content/slides/L30-42.webp). Content words: 40.

```text
Decreasing Miss Rates with Associative Block
Placement
Direct mapped: one unique cache location for each memory block
- Cache block address = memory block address mod cache size
Fully associative: each memory block can locate anywhere in cache
- All cache entries are searched (in parallel) to locate block
Set associative: each memory block can place in a unique set of cache
locations - if the set is of size n it is n-way set-associative
- Cache set address = memory block address mod number of sets in cache
- All cache entries in the corresponding set are searched (in parallel) to locate block
Increasing degree of associativity
- Reduces miss rate
- Increases hit time because of the parallel search and then fetch
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:216: The number of entries in a set is the cache's associativity , or degree of associativity. This section asks what more associativity buys and what it costs. Slide 42 sets the three schemes side by...

Best unmarked candidates:

- part15.md:382 (0.60, Miss Rate against Associativity): Slide 42 says that more associativity lowers the miss rate. Slide 50 shows by how much, for real programs. Its chart...
- part15.md:5 (0.54, ): A word on names. Part 14 calls a place in the cache that holds one block an entry. Slides 35 to 41 call the same...

### L30-43: Decreasing Miss Rates with Associative Block

Preview: [../../web-content/slides/L30-43.webp](../../web-content/slides/L30-43.webp). Content words: 25. Flags: check.

```text
Decreasing Miss Rates with Associative Block
Placement
Direct m apped Set associative Fully associative
Block # 0 1 2 3 4 5 6 7 Set # 0 1 2 3
Data Data Data
12 mod 8 = 4 12 mod 4 = 0
1 1 1
Tag Tag Tag
2 2 2
Search Search Search
Location of a memory block with address 12 in a cache with 8
blocks with different degrees of associativity
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:231: Slide 43 places one memory block, block 12, in an 8-entry cache three ways.

Best unmarked candidates:

- part15.md:252 (0.59, Where Block 12 Can Go): l30b-associativity-spectrum An 8-entry cache at four degrees of associativity, with the entries that block 12 may...
- part15.md:250 (0.56, Where Block 12 Can Go): combines slides 43 and 44: the four shapes, with the entries block 12 may use.

### L30-44: Spectrum of Associativity

Preview: [../../web-content/slides/L30-44.webp](../../web-content/slides/L30-44.webp). Content words: 10.

```text
Spectrum of Associativity
Configurations of an 8-block cache with different degrees of associativity
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:239: Slide 44 draws the same 8 entries at every degree of associativity. For an n-way cache, where n is the number of entries per set, the number of sets is 8 / n . The last column applies the set rule...

Best unmarked candidates:

- part15.md:218 (0.12, Associativity and Miss Rate): The number of entries in a set is the cache's associativity , or degree of associativity. This section asks what...
- part15.md:268 (0.12, Associativity Example: Blocks 0, 8,...): Find. The number of misses in each configuration.

### L30-45: Associativity Example

Preview: [../../web-content/slides/L30-45.webp](../../web-content/slides/L30-45.webp). Content words: 36.

```text
Associativity Example
Find the number of misses for a cache with four 1-word blocks given
the following sequence of memory block accesses:
0, 8, 0, 6, 8,
for each of the following cache configurations
1. Direct mapped
2. 2-way set associative (use LRU replacement policy)
3. Fully associative
Note about LRU replacement
- In a 2-way set associative cache LRU replacement can be
implemented with one bit at each set whose value indicates the
most recently referenced block
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:260: Slide 45 runs one short list of block addresses through three caches of the same size. It shows how associativity changes the number of misses.

Best unmarked candidates:

- part15.md:330 (0.68, Associativity Example: Blocks 0, 8,...): l30b-associativity-traces The reference list 0, 8, 0, 6, 8 on the three caches of slide 45: hit or miss at each...
- part15.md:433 (0.63, Replacement Policy): FIFO in place of LRU on the slide 45 list Take the 2-way set associative cache of slide 45: four entries holding...

### L30-46: Solution

Preview: [../../web-content/slides/L30-46.webp](../../web-content/slides/L30-46.webp). Content words: 24. Flags: check.

```text
Solution
Block address Cache block
1 (Direct-mapped) 0 0 (= 0 mod 4)
6 2 (= 6 mod 4)
8 0 (= 8 mod 4)
Block address translation in direct-mapped cache
Address of memory Hit or Contents of cache blocks after reference
block accessed miss 0 1 2 3
0 miss Memory[0]
8 miss Memory[8]
0 miss Memory[0]
6 miss Memory[0] Memory[6]
8 miss Memory[8] Memory[6]
Cache contents after each reference - GREEN indicates new entry added
5 misses
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:272: (1) Direct mapped. Four entries, so entry = block address mod 4. Block 0 goes to entry 0 4 = 0 . Block 6 goes to entry 6 4 = 2 . Block 8 goes to entry 8 4 = 0 . The table writes a block's data as...

Best unmarked candidates:

- part15.md:304 (0.61, Associativity Example: Blocks 0, 8,...): Slide 47 prints the caption "red indicates new entry added". The new entries on slide 47 are drawn in green, as...
- part15.md:330 (0.57, Associativity Example: Blocks 0, 8,...): l30b-associativity-traces The reference list 0, 8, 0, 6, 8 on the three caches of slide 45: hit or miss at each...

### L30-47: Solution (cont.)

Preview: [../../web-content/slides/L30-47.webp](../../web-content/slides/L30-47.webp). Content words: 25.

```text
Solution (cont.)
Block address Cache set
2 (Two-way Set-Associative) 0 0 (= 0 mod 2)
6 0 (= 6 mod 2)
8 0 (= 8 mod 2)
Block address translation in a two-way set-associative cache
Address of memory Hit or Contents of cache blocks after reference
block accessed miss Set 0 Set 0 Set 1 Set 1
0 miss Memory[0]
8 miss Memory[0] Memory[8]
0 hit Memory[0] Memory[8]
6 miss Memory[0] Memory[6]
8 miss Memory[8] Memory[6]
Cache contents after each reference - red indicates new entry added
4 misses
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:288: (2) Two-way set associative, LRU. Four entries in sets of two give 4 / 2 = 2 sets, so set = block address mod 2. Block 0 goes to set 0 2 = 0 , block 6 to set 6 2 = 0 , and block 8 to set 8 2 = 0 ....

Best unmarked candidates:

- part15.md:440 (0.58, Replacement Policy): Given. Four 1-word entries in 2 sets of 2; references 0, 8, 0, 6, 8; FIFO replacement; empty at the start. The LRU...
- part15.md:433 (0.55, Replacement Policy): FIFO in place of LRU on the slide 45 list Take the 2-way set associative cache of slide 45: four entries holding...

### L30-48: Solution (cont.)

Preview: [../../web-content/slides/L30-48.webp](../../web-content/slides/L30-48.webp). Content words: 22. Flags: check.

```text
Solution (cont.)
3 (Fully Associative)
Address of memory Hit or Contents of cache blocks after reference
block accessed miss Block 0 Block 1 Block 2 Block 3
0 miss Memory[0]
8 miss Memory[0] Memory[8]
0 hit Memory[0] Memory[8]
6 miss Memory[0] Memory[8] Memory[6]
8 hit Memory[0] Memory[8] Memory[6]
Cache contents after each reference - red indicates new entry added
3 misses
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:306: (3) Fully associative. One set holds all four entries, so any block may use any free entry. Three different blocks appear, and four entries can hold all of them, so no block is ever thrown out.

Best unmarked candidates:

- part15.md:304 (0.62, Associativity Example: Blocks 0, 8,...): Slide 47 prints the caption "red indicates new entry added". The new entries on slide 47 are drawn in green, as...
- part15.md:278 (0.15, Associativity Example: Blocks 0, 8,...): Step Block Entry Hit or miss Entry 0 Entry 1 Entry 2 Entry 3 Why :-: :-: :-: :-: :- :- :- :- :- 1 0 0 miss Memory 0...

### L30-49: Implementation of a Set-Associative Cache A d dr es s

Preview: [../../web-content/slides/L30-49.webp](../../web-content/slides/L30-49.webp). Content words: 33. Flags: check.

```text
Implementation of a Set-Associative Cache A d dr es s
31 3 0 1 2 11 10 9 8 3 2 1 0
22 8
In d ex V Tag D a ta V Tag D a ta V T ag D ata V T ag D ata
0
1
2
Set
253
254
255
22 32
4 - to - 1 m ultip le xo r
H it D a ta
4-way set-associative cache with 4 comparators and one 4-to-1
multiplexor:size of cache is 1K blocks = 256 sets * 4-block set size
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:342: Slide 49 draws a real set associative cache, as gates and wires. The fields of its address follow from its size.

Best unmarked candidates:

- part15.md:1255 (0.54, Quick Revision: Associativity,...): Address splits Cache Tag Set or index Word or offset Where :- :-: :-: :-: :- Slide 37, fully associative ==14== none...
- part15.md:92 (0.09, Set Associative Mapping): A fully associative cache removes the fight over one entry, but it needs hundreds of comparators. A direct mapped...

### L30-50: Performance with Set-Associative Caches

Preview: [../../web-content/slides/L30-50.webp](../../web-content/slides/L30-50.webp). Content words: 31. Flags: check.

```text
Performance with Set-Associative Caches
15%
12%
9%
Miss rate
6%
3%
0%
O n e -w a y T w o -w a y F ou r-w a y E ig h t-w a y
A sso c ia tivity 1 KB 16 KB
2 KB 32 KB
4 KB 64 KB
Miss rates for each of eight cache sizes 8 KB 128 KB
with increasing associativity:
data generated from SPEC92 benchmarks
with 32 byte block size for all caches
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:380: Slide 42 says that more associativity lowers the miss rate. Slide 50 shows by how much, for real programs. Its chart plots the miss rate of eight cache sizes at one-way, two-way, four-way and...

Best unmarked candidates:

- part15.md:346 (0.17, A 4-Way Set Associative Cache in...): Given. A 4-way set associative cache of 1K blocks, each block one 32-bit word (4 bytes). Addresses are 32-bit byte...
- part15.md:344 (0.16, A 4-Way Set Associative Cache in...): Slide 49 draws a real set associative cache, as gates and wires. The fields of its address follow from its size.

### L30-51: Replacement Policy

Preview: [../../web-content/slides/L30-51.webp](../../web-content/slides/L30-51.webp). Content words: 37.

```text
Replacement Policy
Direct mapped: no choice
Set associative
- Prefer non-valid entry, if there is one
- Otherwise, choose among entries in the set
Least-recently used (LRU)
- Choose the one unused for the longest time
Simple for 2-way, manageable for 4-way, too hard beyond that
Random
- Gives approximately the same performance as LRU for high associativity
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:413: When a miss brings in a block and its set is full, one block must go. The choice depends on the mapping.
- part15.md:431: FIFO in place of LRU on the slide 45 list Take the 2-way set associative cache of slide 45: four entries holding 1-word blocks, so 2 sets, all entries empty at the start. The block addresses come...

Best unmarked candidates:

- part15.md:726 (0.57, Real Three-Level Caches): "Approx LRU" means the hardware keeps only an approximation of the use order. Slide 51 rates exact LRU as too hard...
- part15.md:1263 (0.14, Quick Revision: Associativity,...): Associativity - Set of a block = block address mod ==number of sets==. Sets and ways - A k-way cache needs ==k==...

### L30-52: Multilevel Caches

Preview: [../../web-content/slides/L30-52.webp](../../web-content/slides/L30-52.webp). Content words: 27.

```text
Multilevel Caches
Primary cache attached to CPU
- Small, but fast
Level-2 cache services misses from primary cache
- Larger, slower, but still faster than main memory
Main memory services L-2 cache misses
Nowadays Level-3 cache is also common.
Some high end systems have Level-4 cache as well.
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:472: Every miss in the cache waits for main memory, which can take a hundred clock cycles. More associativity makes misses rarer, but each one still costs the full wait. This section adds a second...

Best unmarked candidates:

- part15.md:487 (0.28, Why a Second Level): Slide 53 explains why the second level lowers the miss penalty. The primary cache sits on the same chip as the...
- part15.md:519 (0.27, Two-Level Example): Find. How much faster the machine is with the second-level cache.

### L30-53: Decreasing Miss Penalty with Multilevel

Preview: [../../web-content/slides/L30-53.webp](../../web-content/slides/L30-53.webp). Content words: 52. Flags: check.

```text
Decreasing Miss Penalty with Multilevel
Caches
Add a second-level cache
- Primary cache is on the same chip as the processor
- Use SRAMs to add a second-level cache, between main memory and the first-level
cache
- If miss occurs in primary cache second-level cache is accessed
- If data is found in second-level cache miss penalty is access time of second-level
cache which is much less than main memory access time
- If miss occurs again at second-level then main memory access is required and large
miss penalty is incurred
Design considerations using two levels of caches:
- Try and optimize the hit time on the 1st level cache to reduce clock cycle
- Try and optimize the miss rate on the 2nd level cache to reduce memory access
penalties
- In other words, 2nd level allows 1st level to go for speed without "worrying" about
failure…
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:485: Slide 53 explains why the second level lowers the miss penalty. The primary cache sits on the same chip as the processor. The second-level cache is built from static random access memory (SRAM),...

Best unmarked candidates:

- part15.md:480 (0.16, Why a Second Level): - The primary cache , or first level cache (L1), is attached to the CPU. It is small, so that it can be fast. - The...
- part15.md:519 (0.16, Two-Level Example): Find. How much faster the machine is with the second-level cache.

### L30-54: Multi-Level Cache: Example

Preview: [../../web-content/slides/L30-54.webp](../../web-content/slides/L30-54.webp). Content words: 27.

```text
Multi-Level Cache: Example
Assume a 500 MHz machine with
- base CPI 1.0
- main memory access time 200 ns.
- miss rate 5%
How much faster will the machine be if we add a second-
level cache with 20ns access time that decreases the miss
rate to 2%?
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:502: Slide 54 measures how much a second level helps one machine. Part 14 gives the rule used here: CPI with memory stalls is the base CPI plus the memory stall cycles per instruction.

Best unmarked candidates:

- part15.md:552 (0.59, Two-Level Example): l30b-two-level-cache The two-level example of slides 54 and 55: an L1 miss that hits in L2 costs 10 cycles, and a...
- part15.md:1271 (0.56, Quick Revision: Associativity,...): Two levels - Slide 54: CPI ==6.0== with one level, ==3.5== with two, speedup ==1.71==. Two-level example - L1...

### L30-55: Solution

Preview: [../../web-content/slides/L30-55.webp](../../web-content/slides/L30-55.webp). Content words: 31.

```text
Solution
Miss penalty to main = 200 ns / (2 ns / clock cycle) = 100 clock cycles
Effective CPI with one level of cache
= Base CPI + Memory-stall cycles per instruction
= 1.0 + 5% × 100 = 6.0
With two levels of cache, miss penalty to second-level cache
= 20 ns / (2 ns / clock cycle) = 10 clock cycles
Effective CPI with two levels of cache
= Base CPI + Primary stalls per instruction
+ Secondary stall per instruction
= 1 + 5% × 10 + 2% × 100 = 3.5
= 1 + (5%-2%)x10 + 2%x(100+10)
Therefore, machine with secondary cache is faster by a factor of
6.0 / 3.5 = 1.71
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:529: 1. Clock cycle. 1 / 500 MHz = 1 / (500 10 6) s = 2 ns. 2. Miss penalty to main memory, in cycles. 200 ns / 2 ns per cycle = 100 cycles. 3. CPI with one level. 1.0 + 0.05 100 = 1.0 + 5.0 = 6.0 . 4....

Best unmarked candidates:

- part15.md:633 (0.12, Local and Global Miss Rates, and AMAT): Given. Quantity Value :- :- Clock rate 1 GHz Base CPI 1.2 Main memory access time 100 ns L1 misses per instruction...
- part15.md:523 (0.12, Two-Level Example): CPI = base CPI + misses per instruction miss penalty in cycles

### L30-56: Local vs. Global Miss Rates

Preview: [../../web-content/slides/L30-56.webp](../../web-content/slides/L30-56.webp). Content words: 46.

```text
Local vs. Global Miss Rates
Definitions:
- Local miss rate- misses in this cache divided by the total number of memory
accesses to this cache
- Global miss rate-misses in this cache divided by the total number of memory
accesses generated by the CPU
- Global miss rate is what matters to overall performance
- Local miss rate is factor in evaluating the effectiveness of L2 cache
Example
- For 1000 instructions, 40 misses in L1, 20 misses in L2
- L1 hit 1 cycle, L2 hit 10 cycles, and L2 miss 100 cycles
- Local miss rates: 4% for L1 and 50% for L2
- Global miss rates: 4% for L1 and 2% for L2
- AMAT = Hit time (L1) + Miss rate (L1) x Miss penalty (L1)
Miss penalty (L1) = Hit time (L2) + Miss rate (L2) x Miss penalty (L2)
- Avg. Memory Access Time: 1 + 4% x (10 + 50% x 100) = 3.4 cycles
56
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:569: The 2% of the last example counts L2's misses against every instruction. One could also count them against the accesses that reach L2, which are only L1's misses. The two counts give very...
- part15.md:623: Two levels from a local miss rate A 1 GHz processor has a base CPI of 1.2 when every access hits. Main memory takes 100 ns. Its one cache misses on 4% of instructions. An L2 cache with an access...

Best unmarked candidates:

- part15.md:1271 (0.67, Quick Revision: Associativity,...): Two levels - Slide 54: CPI ==6.0== with one level, ==3.5== with two, speedup ==1.71==. Two-level example - L1...
- part15.md:495 (0.15, Why a Second Level): Level Optimise Why :- :- :- L1 its hit time every access starts in L1, so its hit time sets how short the clock...

### L30-57: Multilevel On-Chip Caches

Preview: [../../web-content/slides/L30-57.webp](../../web-content/slides/L30-57.webp). Content words: 14. Flags: check.

```text
Multilevel On-Chip Caches
Intel Nehalem 4-core processor
Per core: 32KB L1 I-cache, 32KB L1 D-cache, 512KB L2 cache
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:714: Slide 57 shows the chip of the Intel Nehalem, a processor with 4 cores. Each core is one complete CPU. The photo shows four core areas. Beside each core is a 0.5 MB L2 cache, where a megabyte (MB)...

Best unmarked candidates:

- part15.md:1224 (0.64, Inclusive and Exclusive Caches): How much can the Nehalem's caches hold? Each Nehalem core has a 32 KB L1 I-cache, a 32 KB L1 D-cache and a 512 KB...
- part15.md:728 (0.12, Real Three-Level Caches): Cache Intel Nehalem AMD Opteron X4 :- :- :- L1 I-cache (per core) 32 KB, 64-byte blocks, 4-way, approx LRU, hit time...

### L30-58: 3-Level Cache Organization

Preview: [../../web-content/slides/L30-58.webp](../../web-content/slides/L30-58.webp). Content words: 40.

```text
3-Level Cache Organization
Intel Nehalem AMD Opteron X4
L1 caches L1 I-cache: 32KB, 64-byte L1 I-cache: 32KB, 64-byte
(per core) blocks, 4-way, approx LRU blocks, 2-way, LRU
replacement, hit time n/a replacement, hit time 3 cycles
L1 D-cache: 32KB, 64-byte L1 D-cache: 32KB, 64-byte
blocks, 8-way, approx LRU blocks, 2-way, LRU
replacement, write- replacement, write-
back/allocate, hit time n/a back/allocate, hit time 9 cycles
L2 unified 512KB, 64-byte blocks, 8-way, 512KB, 64-byte blocks, 16-way,
cache approx LRU replacement, write- approx LRU replacement, write-
(per core) back/allocate, hit time n/a back/allocate, hit time n/a
L3 unified 8MB, 64-byte blocks, 16-way, 2MB, 64-byte blocks, 32-way,
cache replacement n/a, write- replace block shared by fewest
(shared) back/allocate, hit time n/a cores, write-back/allocate, hit
time 32 cycles
n/a: data not available
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:718: Slide 58 compares the caches of the Nehalem with those of the Opteron X4 made by Advanced Micro Devices (AMD). Three words in it are new.
- part15.md:739: Address fields of two real L1 data caches Addresses are 32-bit byte addresses. Using slide 58: - (a) Split the address into tag, index and offset for the Nehalem L1 D-cache: 32 KB, 64-byte blocks,...

Best unmarked candidates:

- part15.md:716 (0.13, Real Three-Level Caches): Slide 57 shows the chip of the Intel Nehalem, a processor with 4 cores. Each core is one complete CPU. The photo...
- part15.md:1224 (0.09, Inclusive and Exclusive Caches): How much can the Nehalem's caches hold? Each Nehalem core has a 32 KB L1 I-cache, a 32 KB L1 D-cache and a 512 KB...

### L30-59: Sources of Misses (3C's)

Preview: [../../web-content/slides/L30-59.webp](../../web-content/slides/L30-59.webp). Content words: 46.

```text
Sources of Misses (3C's)
Classifying misses by causes (3Cs)
- Compulsory-To bring blocks into cache for the first time. Also called cold start
misses or first reference misses.
(Misses in even an Infinite Cache)
- Capacity-Cache is not large enough such that some blocks are discarded and
later retrieved.
(Misses in Fully Associative Size X Cache)
- Conflict-For set associative or direct mapped caches, blocks can be discarded
and later retrieved if too many blocks map to its set. Also called collision misses
or interference misses.
(Misses in N-way Associative, Size X Cache)
More recent, 4th "C":
- Coherence - Misses caused by cache coherence. To be discussed in
multiprocessor
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:777: Before a designer can cut misses, it helps to know why each miss happened. Different causes have different cures. Slide 59 sorts misses into three kinds, the 3Cs . Each kind comes with a test in...
- part15.md:803: Classifying misses on a list that crowds one set A cache has four entries, each holding a 1-word block, all empty at the start. The block addresses come in this order: 1, 5, 9, 1, 5, 13, 9. - (a)...

Best unmarked candidates:

- part15.md:801 (0.12, Sources of Misses and Design Trade-offs): Every miss is compulsory, capacity or conflict, and each kind has its own cure with its own cost.
- part15.md:793 (0.11, Sources of Misses and Design Trade-offs): Design change Effect on miss rate Negative effect on performance Why :- :- :- :- Increase cache size Decreases...

### L30-60: Cache Design Trade-offs

Preview: [../../web-content/slides/L30-60.webp](../../web-content/slides/L30-60.webp). Content words: 26.

```text
Cache Design Trade-offs
Design change Effect on miss rate Negative performance
effect
Increase cache size Decrease capacity May increase access
misses time
Increase associativity Decrease conflict May increase access
misses time
Increase block size Decrease compulsory Increases miss
misses penalty.
BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:789: Slide 60 matches each kind of miss with the design change that cuts it, and with what that change costs.

Best unmarked candidates:

- part15.md:787 (0.29, Sources of Misses and Design Trade-offs): Apply the tests to slide 45's list, 0, 8, 0, 6, 8, on four entries. It names three different blocks, so an infinite...
- part15.md:878 (0.28, Sources of Misses and Design Trade-offs): A miss that is neither compulsory nor conflict A fully associative cache has four entries, each holding a 1-word...

### L30-61: Reducing Misses via a "Victim Cache"

Preview: [../../web-content/slides/L30-61.webp](../../web-content/slides/L30-61.webp). Content words: 48.

```text
Reducing Misses via a "Victim Cache"
How to combine fast hit time of direct
mapped yet still avoid conflict misses?
Add buffer to place data discarded or TAGS DATA
recently replaced from cache
Jouppi [1990]: 4-entry victim cache
removed 20% to 95% of conflicts for a 4 KB
direct mapped data cache Tag and Comparator One Cache line of Data
Used in Alpha, HP machines Tag and Comparator One Cache line of Data
Tag and Comparator One Cache line of Data
Tag and Comparator One Cache line of Data
To Next Lower Level In
Hierarchy
61
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:955: The 3Cs say where misses come from. The last slides of the lecture give six techniques. Some make misses rarer, some make each miss cheaper, and one makes hits cheaper.

Best unmarked candidates:

- part15.md:977 (0.24, Victim Cache): l30b-victim-cache The victim cache of slide 62: a small buffer beside the data array, with its own tag comparator,...
- part15.md:969 (0.22, Victim Cache): Slide 62 draws where the victim cache sits.

### L30-62: Victim Cache Architecture

Preview: [../../web-content/slides/L30-62.webp](../../web-content/slides/L30-62.webp). Content words: 10. Flags: check.

```text
Victim Cache Architecture
62
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:967: Slide 62 draws where the victim cache sits.
- part15.md:985: A victim cache on a two-block fight A direct mapped cache has four entries of one block each. A victim cache with one entry sits beside it. On a victim cache hit, the two blocks swap. Everything...

Best unmarked candidates:

- part15.md:963 (0.19, Victim Cache): Take the fight between blocks 0 and 8 over entry 0 of a direct mapped cache. When block 8 throws block 0 out, block...
- part15.md:961 (0.18, Victim Cache): Slide 61 asks how to keep the fast hit time of a direct mapped cache and still avoid its conflict misses. Its...

### L30-63: Reducing Misses by Hardware Prefetching of

Preview: [../../web-content/slides/L30-63.webp](../../web-content/slides/L30-63.webp). Content words: 50.

```text
Reducing Misses by Hardware Prefetching of
Instructions & Data
Instruction Prefetching
- Alpha 21064 fetches 2 blocks on a miss
- Extra block placed in "stream buffer"
- On miss check stream buffer
Works with data blocks too:
- Jouppi [1990] 1 data stream buffer got 25% misses from 4KB cache; 4
streams got 43%
- Palacharla & Kessler [1994] for scientific programs for 8 streams got 50%
to 70% of misses from 2 64KB, 4-way set associative caches
Prefetching relies on having extra memory bandwidth that can be
used without penalty
63
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1025: A program that misses on one block often wants the next block soon. Hardware prefetching fetches blocks before they are asked for, so that they are ready when the request comes.

Best unmarked candidates:

- part15.md:957 (0.17, Reducing Misses and the Miss Penalty): The 3Cs say where misses come from. The last slides of the lecture give six techniques. Some make misses rarer, some...
- part15.md:1213 (0.15, Inclusive and Exclusive Caches): Technique What it reduces What it costs :- :- :- Victim cache conflict misses a small fully associative buffer and...

### L30-64: Reducing Miss Penalty:

Preview: [../../web-content/slides/L30-64.webp](../../web-content/slides/L30-64.webp). Content words: 52.

```text
Reducing Miss Penalty:
Read Priority over Write-on-Miss
Write through with write buffers offer RAW conflicts with
main memory reads on cache misses
- If simply wait for write buffer to empty, might increase read miss
penalty (old MIPS 1000 by 50% )
- Check write buffer contents before read; if no conflicts, let the
memory access continue
Alternative: Write Back
- Read miss replacing dirty block
- Normal: Write dirty block to memory, and then do the read
- Instead copy the dirty block to a write buffer, then do the read,
and then do the write
- CPU stall less since restarts as soon as do read 64
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1038: With write through, every write goes to memory through a write buffer. Part 14 introduced it: a small queue of words waiting to be written, so that the CPU need not wait for each write. Now a read...

Best unmarked candidates:

- part15.md:1213 (0.16, Inclusive and Exclusive Caches): Technique What it reduces What it costs :- :- :- Victim cache conflict misses a small fully associative buffer and...
- part15.md:957 (0.14, Reducing Misses and the Miss Penalty): The 3Cs say where misses come from. The last slides of the lecture give six techniques. Some make misses rarer, some...

### L30-65: Reduce Miss Penalty:

Preview: [../../web-content/slides/L30-65.webp](../../web-content/slides/L30-65.webp). Content words: 52.

```text
Reduce Miss Penalty:
Early Restart and Critical Word First
Don't wait for full block to be loaded before restarting CPU
- Early restart-As soon as the requested word of the block arrives,
send it to the CPU and let the CPU continue execution
- Critical Word First-Request the missed word first from memory
and send it to the CPU as soon as it arrives; let the CPU continue
execution while filling the rest of the words in the block. Also
called wrapped fetch and requested word first
Generally useful only in large blocks
Spatial locality a problem; tend to want next sequential word, so not
clear if benefit by early restart
65
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1056: On a miss, the CPU usually wants one word, yet the cache loads a whole block. Words come from memory one after another. Slide 65's idea: don't wait for the full block to be loaded before...
- part15.md:1078: When does the CPU restart? A cache has 8-word blocks, with words numbered 0 to 7. On a miss, the first word arrives from memory 20 cycles after the request. Each later word arrives 2 cycles after...

Best unmarked candidates:

- part15.md:1213 (0.13, Inclusive and Exclusive Caches): Technique What it reduces What it costs :- :- :- Victim cache conflict misses a small fully associative buffer and...
- part15.md:1288 (0.12, Quick Revision: Associativity,...): Miss penalty and hit time techniques - Early restart sends the requested word ==as soon as it arrives==; critical...

### L30-66: Reduce Miss Penalty: Non-blocking Caches to

Preview: [../../web-content/slides/L30-66.webp](../../web-content/slides/L30-66.webp). Content words: 57.

```text
Reduce Miss Penalty: Non-blocking Caches to
reduce stalls on misses
Non-blocking cache or lockup-free cache allow data cache to
continue to supply cache hits during a miss
- Requires F/E bits on registers or out-of-order execution
- Requires multi-bank memories
"Hit under Miss" reduces the effective miss penalty by working
during miss vs. ignoring CPU requests
"Hit under Multiple Miss" or "Miss under Miss" may further lower
the effective miss penalty by overlapping multiple misses
- Significantly increases the complexity of the cache controller as there
can be multiple outstanding memory accesses
- Requires multiple memory banks (otherwise cannot support)
- Pentium Pro allows 4 outstanding memory misses
66
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1106: In a simple cache, a miss stops everything: while the cache waits for memory, it answers no other request. A load that would hit has to wait too. A non-blocking cache , or lockup-free cache , lets...

Best unmarked candidates:

- part15.md:1213 (0.15, Inclusive and Exclusive Caches): Technique What it reduces What it costs :- :- :- Victim cache conflict misses a small fully associative buffer and...
- part15.md:1288 (0.14, Quick Revision: Associativity,...): Miss penalty and hit time techniques - Early restart sends the requested word ==as soon as it arrives==; critical...

### L30-67: Way Prediction

Preview: [../../web-content/slides/L30-67.webp](../../web-content/slides/L30-67.webp). Content words: 47.

```text
Way Prediction
Way Prediction is a cache optimization technique used in set-
associative caches to reduce access time and power
consumption while maintaining a high hit rate.
Way prediction tries to guess which "way" of a set will contain
the desired block before checking all of them.
- Instead of comparing all N tags in parallel,
the cache predicts one likely way and checks only that way first.
- If the prediction is correct → fast access (hit)
If wrong → second access checks the remaining ways.
67
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1130: A set associative cache compares all the tags of a set at once. That takes time, and each comparison uses power. Way prediction guesses which way of the set holds the block, and checks only that...
- part15.md:1148: Average hit time with way prediction A 4-way set associative cache uses way prediction. On 85% of hits the predicted way is right, and the hit takes 1 cycle. On the other 15% of hits the guess is...

Best unmarked candidates:

- part15.md:366 (0.09, A 4-Way Set Associative Cache in...): redraws slide 49.
- part15.md:346 (0.08, A 4-Way Set Associative Cache in...): Given. A 4-way set associative cache of 1K blocks, each block one 32-bit word (4 bytes). Addresses are 32-bit byte...

### L30-68: Inclusive vs. Exclusive Caches

Preview: [../../web-content/slides/L30-68.webp](../../web-content/slides/L30-68.webp). Content words: 12. Flags: check.

```text
Inclusive vs. Exclusive Caches
68
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part15.md:1178: With two cache levels, a block in L1 may or may not also have a copy in L2. Slide 68 shows the two policies. In an inclusive hierarchy, every block in L1 is also in L2. In an exclusive hierarchy,...
- part15.md:1222: How much can the Nehalem's caches hold? Each Nehalem core has a 32 KB L1 I-cache, a 32 KB L1 D-cache and a 512 KB unified L2 cache (slide 57). - (a) How many KB of different blocks can one core's...

Best unmarked candidates:

- part15.md:1295 (0.05, Quick Revision: Associativity,...): Term Also written as Defined at Card text :- :- :- :- fully associative cache fully associative; fully associative...
- part15.md:1288 (0.05, Quick Revision: Associativity,...): Miss penalty and hit time techniques - Early restart sends the requested word ==as soon as it arrives==; critical...

### L30-69: Thank You!

Preview: [../../web-content/slides/L30-69.webp](../../web-content/slides/L30-69.webp). Content words: 9. Flags: skipped.

```text
Thank You!
69
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part14.md:115 (0.02, DRAM and SRAM): Given. 64 KB of data; KB means 1024 bytes; 8 bits per byte. SRAM uses 6 transistors per bit and DRAM 1 transistor...
- part15.md:124 (0.01, The 2-Way Address Split): So the address splits as tag 6 bits, set 8 bits, word 2 bits.

### L37-1: Computer Architecture (CS F342)

Preview: [../../web-content/slides/L37-1.webp](../../web-content/slides/L37-1.webp). Content words: 13. Flags: check.

```text
Computer Architecture (CS F342)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part16.md:1: The five stage pipeline of the earlier chapters overlaps up to five instructions, one in each stage. It still loses cycles. An instruction stalls when it needs a result that is not ready (...

Best unmarked candidates:

- part17.md:114 (0.01, Where It Came From): Tomasulo's algorithm was designed for the FP unit of the IBM (International Business Machines) 360/91, a 1966...
- part17.md:121 (0.01, Where It Came From): The slide asks why a 1966 computer is worth studying. Its answer: "The descendants of this have flourished", for...

### L37-2: Next…

Preview: [../../web-content/slides/L37-2.webp](../../web-content/slides/L37-2.webp). Content words: 24. Flags: check.

```text
Next…
Instruction Level Parallelism (ILP)
Compiler Techniques to increase ILP
- Loop Unrolling
Overcoming Data Hazards with Dynamic Scheduling
- Tomasulo's Algorithm
2
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:5: Slide 2 lists what Lectures 37 to 41 cover. The first topic is instruction level parallelism itself: what it is and what limits it. The second is a compiler technique that finds more of it, loop...

Best unmarked candidates:

- part17.md:21 (0.11, Static against Dynamic Scheduling): Instruction level parallelism (ILP) means that several instructions are in progress at the same time. The slide...
- part17.md:5 (0.10, ): Slide 25 is the title slide of this part: "Overcoming Data Hazards with Dynamic Scheduling". A data hazard, as in...

### L37-3: Recall from Pipelining Review

Preview: [../../web-content/slides/L37-3.webp](../../web-content/slides/L37-3.webp). Content words: 42. Flags: check.

```text
Recall from Pipelining Review
Pipeline CPI = Ideal pipeline CPI + Structural Stalls + Data Hazard
Stalls + Control Stalls
- Ideal pipeline CPI: measure of the maximum performance attainable by
the implementation
- Structural hazards: HW cannot support this combination of instructions
- Data hazards: Instruction depends on result of prior instruction still in the
pipeline
- Control hazards: Caused by delay between the fetching of instructions
and decisions about changes in control flow (branches and jumps)
3
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:9: Before looking for more overlap, we need to see where a pipeline's lost cycles go. Then the rest of the section says what kind of overlap removes them, and where in a program it can be found.

Best unmarked candidates:

- part16.md:938 (0.53, The Unrolled and Scheduled Loop): The loops as CPI sums Use slide 3's sum, with an ideal CPI of 1 and only data and branch stalls, on the four...
- part17.md:93 (0.04, Splitting ID into Issue and Read...): - Issue: decode the instruction and check for structural hazards. Instructions pass this stage in program order. -...

### L37-4: Instruction Level Parallelism

Preview: [../../web-content/slides/L37-4.webp](../../web-content/slides/L37-4.webp). Content words: 34.

```text
Instruction Level Parallelism
Instruction-Level Parallelism (ILP): overlap the execution of
instructions to improve performance
Two approaches to exploit ILP:
1) Rely on hardware to help discover and exploit the parallelism
dynamically (e.g., Pentium 4, AMD Opteron, IBM Power) , and
2) Rely on software technology to find parallelism, statically at
compile-time (e.g., Itanium 2)
4
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:40: Some instructions do not need each other's results at all. Take DADDU R1,R2,R3 and DSUBU R4,R5,R6 , which add and subtract registers and share no register. They can be in the pipeline at the same...

Best unmarked candidates:

- part16.md:11 (0.33, Instruction Level Parallelism): Before looking for more overlap, we need to see where a pipeline's lost cycles go. Then the rest of the section says...
- part16.md:69 (0.26, Basic Blocks and Loop-Level Parallelism): To get much more, we must overlap instructions from different basic blocks. The simplest place to do that is a loop:...

### L37-5: Instruction-Level Parallelism (ILP)

Preview: [../../web-content/slides/L37-5.webp](../../web-content/slides/L37-5.webp). Content words: 51. Flags: check.

```text
Instruction-Level Parallelism (ILP)
Basic Block (BB) ILP is quite small
- BB: a straight-line code sequence with no branches in except to the
entry and no branches out except at the exit
- Average dynamic branch frequency 15% to 25%
=> 4 to 7 instructions execute between a pair of branches
- Plus instructions in BB likely to depend on each other
To obtain substantial performance enhancements, we must
exploit ILP across multiple basic blocks
Simplest: loop-level parallelism to exploit parallelism among
iterations of a loop. e.g.,
for (i=1; i<=1000; i=i+1)
x[i] = x[i] + y[i];
5
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:53: To overlap instructions, someone must reorder them, and a branch gets in the way. Until the branch is decided, nobody knows which instruction comes after it. So the safe place to look for...

Best unmarked candidates:

- part16.md:92 (0.24, Basic Blocks and Loop-Level Parallelism): So a basic block holds about 4 to 7 instructions and little parallelism. The parallelism of a loop is usable only...
- part16.md:11 (0.23, Instruction Level Parallelism): Before looking for more overlap, we need to see where a pipeline's lost cycles go. Then the rest of the section says...

### L37-6: Loop-Level Parallelism

Preview: [../../web-content/slides/L37-6.webp](../../web-content/slides/L37-6.webp). Content words: 44. Flags: check.

```text
Loop-Level Parallelism
Exploit loop-level parallelism by "unrolling loop" either by
- Dynamic via branch prediction or
- Static via loop unrolling by compiler
Determining instruction dependence is critical to Loop Level
Parallelism
If two instructions are
- Parallel, they can execute simultaneously in a pipeline of arbitrary depth
without causing any stalls (assuming no structural hazards)
- Dependent, they are not parallel and must be executed in order, although
they may often be partially overlapped
6
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:78: Slide 6 names two ways to overlap iterations. Both amount to "unrolling the loop", that is, working on several iterations as if they were written out one after another.

Best unmarked candidates:

- part16.md:69 (0.31, Basic Blocks and Loop-Level Parallelism): To get much more, we must overlap instructions from different basic blocks. The simplest place to do that is a loop:...
- part16.md:71 (0.29, Basic Blocks and Loop-Level Parallelism): c for (i=1; i<=1000; i=i+1) x i = x i + y i ;

### L37-7: Data Dependence and Hazards

Preview: [../../web-content/slides/L37-7.webp](../../web-content/slides/L37-7.webp). Content words: 38.

```text
Data Dependence and Hazards
InstrJ is data dependent (aka true dependence) on InstrI:
1. InstrJ tries to read operand before InstrI writes it
I: add r1,r2,r3
J: sub r4,r1,r3
2. or InstrJ is data dependent on InstrK which is dependent on InstrI
I: add r2,r3,r4
K: add r1,r2,r3
J: sub r4,r1,r3
If two instructions are data dependent, they cannot execute
simultaneously or be completely overlapped
If data dependence caused a hazard in pipeline, called a Read
After Write (RAW) hazard
7
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:94: To move or overlap two instructions safely, you must know whether one of them needs the other. This section names the three ways two instructions can be tied together, and the hazard each one can...

Best unmarked candidates:

- part16.md:201 (0.72, Output Dependence and WAW): Each panel is one fragment, with one box per instruction from top to bottom in program order. An arrow goes from the...
- part16.md:197 (0.72, Output Dependence and WAW): l37a-dependence-graph The fragments of slides 7, 9 and 10 as dependence graphs: solid blue arrows are true...

### L37-8: ILP and Data Dependencies

Preview: [../../web-content/slides/L37-8.webp](../../web-content/slides/L37-8.webp). Content words: 45. Flags: check.

```text
ILP and Data Dependencies
HW/SW must preserve program order:
- Dependences are a property of programs
- Presence of dependence indicates potential for a hazard, but actual
hazard and length of any stall is property of the pipeline organization
Importance of the data dependencies
1) Indicates the possibility of a hazard
2) Determines order in which results must be calculated
3) Sets an upper bound on how much parallelism can possibly be exploited
HW/SW goal: exploit parallelism by preserving program order
only where it affects the outcome of the program
8
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:125: Slide 8 separates two things. Dependences are a property of programs : they come from which registers the instructions name. Whether a dependence becomes a hazard, and how long it stalls, is a...

Best unmarked candidates:

- part16.md:1099 (0.06, Quick Revision: Dependences and Loop...): Term Also written as Defined at Card text :- :- :- :- clock cycles per instruction CPI; pipeline CPI...
- part17.md:21 (0.05, Static against Dynamic Scheduling): Instruction level parallelism (ILP) means that several instructions are in progress at the same time. The slide...

### L37-9: Name Dependence #1: Anti-dependence

Preview: [../../web-content/slides/L37-9.webp](../../web-content/slides/L37-9.webp). Content words: 45.

```text
Name Dependence #1: Anti-dependence
Name dependence: when 2 instructions use same register or
memory location, called a name, but no flow of data between the
instructions associated with that name
InstrJ writes operand before InstrI reads it
I: sub r4,r1,r3
J: add r1,r2,r3
K: mul r6,r1,r7
Called an "anti-dependence" by compiler writers.
This results from reuse of the name "r1"
If anti-dependence caused a hazard in the pipeline, called a Write After
Read (WAR) hazard
9
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:143: Sometimes two instructions share a register only because the compiler used the same register twice. No value passes between them, yet their order still matters. Slides 9 and 10 call the register...

Best unmarked candidates:

- part16.md:175 (0.69, Output Dependence and WAW): Slide 10 erratum. Slide 10 writes: "If anti-dependence caused a hazard in the pipeline, called a Write After Write...
- part16.md:185 (0.59, Output Dependence and WAW): Now I and J share no register, so they may run in either order or at once. One condition: every later instruction...

### L37-10: Name Dependence #2: Output dependence

Preview: [../../web-content/slides/L37-10.webp](../../web-content/slides/L37-10.webp). Content words: 47.

```text
Name Dependence #2: Output dependence
InstrJ writes operand before InstrI writes it.
I: sub r1,r4,r3
J: add r1,r2,r3
K: mul r6,r1,r7
Called an "output dependence" by compiler writers
This also results from the reuse of name "r1"
If anti-dependence caused a hazard in the pipeline, called a Write After
Write (WAW) hazard
Instructions involved in a name dependence can execute simultaneously
if name used in instructions is changed so instructions do not conflict
- Register renaming resolves name dependence for registers
- Either by compiler or by HW
10
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:161: The second kind of name dependence is an output dependence : J writes a name that I also writes.
- part16.md:207: Classifying every dependence in a fragment A compiler produced this fragment. MUL.D , ADD.D and SUB.D multiply, add and subtract doubles; L.D loads a double from memory and S.D stores one. text 1...

Best unmarked candidates:

- part16.md:149 (0.28, Anti-dependence and WAR): text I: sub r4,r1,r3 J: add r1,r2,r3 K: mul r6,r1,r7
- part16.md:157 (0.23, Anti-dependence and WAR): No data flows from I to J: add does not read r1 at all. They are tied only because both use the name r1 . The slide...

### L37-11: Program Correctness Properties

Preview: [../../web-content/slides/L37-11.webp](../../web-content/slides/L37-11.webp). Content words: 17. Flags: check.

```text
Program Correctness Properties
Ensure, two properties critical to program correctness
1) Exception behavior and
2) Data flow
11
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:273: The compiler and the hardware both want to move instructions, and the riskiest moves are the ones past a branch. Slide 11 names the two things any change of order must keep, because a program is...

Best unmarked candidates:

- part16.md:359 (0.05, Control Dependence): The slide asks: can we move DSUBU before BEQZ ? The move makes DSUBU run on the taken path too, where the original...
- part16.md:345 (0.04, Data Flow): So OR gets its R1 from DADDU on one path and from DSUBU on the other. Now move DSUBU above BEQZ . On the taken path,...

### L37-12: Exception Behavior

Preview: [../../web-content/slides/L37-12.webp](../../web-content/slides/L37-12.webp). Content words: 31.

```text
Exception Behavior
Preserving exception behavior
- Any changes in instruction execution order must not change
how exceptions are raised in program
- No new exceptions
Example:
DADDU R2, R3,R4
BEQZ R2, L1
LW R1, 0(R2)
L1:
Problem with moving LW before BEQZ?
12
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:277: An exception is an event that stops the normal run of a program, for example a load from an address the program is not allowed to read. The operating system then usually stops the program. A...
- part16.md:297: A load moved above the loop branch This loop adds F2 to each double of an array. R1 starts at the address of the last element, and the lowest element is at address 8. text Loop: L.D F0,0(R1)...

Best unmarked candidates:

- part16.md:378 (0.56, Control Dependence): Two mistakes about moving past a branch - "A branch fixes the order of every instruction after it." It is tempting...
- part16.md:113 (0.09, True Dependence and RAW): text I: add r2,r3,r4 K: add r1,r2,r3 J: sub r4,r1,r3

### L37-13: Data Flow

Preview: [../../web-content/slides/L37-13.webp](../../web-content/slides/L37-13.webp). Content words: 39.

```text
Data Flow
Data flow: actual flow of data values among instructions
that produce results and those that consume them
- Branches make flow dynamic, determine which instruction is supplier
of data
Example:
DADDU R1,R2,R3
BEQZ R4,L
DSUBU R1,R5,R6
L:…
OR R7,R1,R8
OR depends on DADDU or DSUBU? Must preserve data flow on
execution.
13
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:327: The second property is about which instruction gives each value to which. Data flow is the actual flow of values from the instructions that produce results to the instructions that use them....

Best unmarked candidates:

- part16.md:351 (0.16, Control Dependence): text DADDU R1,R2,R3 BEQZ R12,skip DSUBU R4,R5,R6 DADDU R5,R4,R9 skip: OR R7,R8,R9
- part16.md:87 (0.10, Basic Blocks and Loop-Level Parallelism): Two instructions are What a pipeline can do with them Example :- :- :- parallel run them at the same time, in a...

### L37-14: Example: Control Dependence Violation

Preview: [../../web-content/slides/L37-14.webp](../../web-content/slides/L37-14.webp). Content words: 28.

```text
Example: Control Dependence Violation
DADDU R1,R2,R3
BEQZ R12,skip
DSUBU R4,R5,R6
DADDU R5,R4,R9
skip: OR R7,R8,R9
Can we move the DSUBU before the BEQZ?
14
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:347: Some instructions run only when a branch goes one way. Such an instruction has a control dependence on the branch: the branch decides whether it runs. In slide 14's code, DSUBU and the second...
- part16.md:383: When the register is not dead Change the last line of slide 14's code to skip: OR R7,R4,R9 , so that OR now reads R4 . Before the code runs, R4 = 1, R5 = 10, R6 = 4, R9 = 2 and R12 = 0. Find R7 at...

Best unmarked candidates:

- part16.md:378 (0.62, Control Dependence): Two mistakes about moving past a branch - "A branch fixes the order of every instruction after it." It is tempting...
- part16.md:376 (0.60, Control Dependence): Slide 15 draws the general lesson: control dependence need not be preserved . The slide writes: "The processor may...

### L37-15: Control Dependence

Preview: [../../web-content/slides/L37-15.webp](../../web-content/slides/L37-15.webp). Content words: 38.

```text
Control Dependence
Control dependence need not be preserved
- The processor may execute instructions early even ones
that might not be needed, if doing so does not change the
correct outcome of the program.
- Even if the control flow changes, the program's observable
behavior (final visible state, outputs, exceptions) must
match the semantics of the original program.
15
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:374: Slide 15 draws the general lesson: control dependence need not be preserved . The slide writes: "The processor may execute instructions early even ones that might not be needed, if doing so does...

Best unmarked candidates:

- part16.md:1099 (0.60, Quick Revision: Dependences and Loop...): Term Also written as Defined at Card text :- :- :- :- clock cycles per instruction CPI; pipeline CPI...
- part16.md:359 (0.21, Control Dependence): The slide asks: can we move DSUBU before BEQZ ? The move makes DSUBU run on the taken path too, where the original...

### L37-16: Software Techniques - Example

Preview: [../../web-content/slides/L37-16.webp](../../web-content/slides/L37-16.webp). Content words: 35.

```text
Software Techniques - Example
This code, add a scalar to a vector:
for (i=1000; i>0; i=i-1)
x[i] = x[i] + s;
Assume following latencies for all examples
- Ignore delayed branch in these examples
Instruction Instruction stalls between
producing result using result in cycles
FP ALU op Another FP ALU op 3
FP ALU op Store double 2
Load double FP ALU op 1
Load double Store double 0
Integer op Integer op 0
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:419: Now the compiler's side. A simple loop over an array of doubles wastes almost half of its cycles in stalls. This section counts them, then removes some by reordering the instructions, which is...

Best unmarked candidates:

- part16.md:886 (0.66, The Unrolled and Scheduled Loop): Longer stalls, same unrolled loop A new FP unit is slower. Load double to FP ALU op now needs 2 stall cycles and FP...
- part16.md:505 (0.58, The Loop with Its Stalls): Stalls in a two-load loop This loop computes Y i = a X i + Y i for arrays of doubles. R1 points at X i , R2 at Y i ,...

### L37-17: FP Loop: Where are the Hazards?

Preview: [../../web-content/slides/L37-17.webp](../../web-content/slides/L37-17.webp). Content words: 36.

```text
FP Loop: Where are the Hazards?
First translate into MIPS code:
To simplify, assume 8 is lowest address
Loop:L.D F0,0(R1) ;F0=vector element
ADD.D F4,F0,F2 ;add scalar from F2
S.D 0(R1),F4 ;store result
DADDUI R1,R1,-8 ;decrement pointer 8B (DW)
BNEZ R1,Loop ;branch R1!=zero
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:448: Slide 17 translates the loop into MIPS64, the 64-bit version of MIPS (Microprocessor without Interlocked Pipeline Stages). Integer registers R0 to R31 hold 64 bits, and the FP registers F0 , F2 ,...

Best unmarked candidates:

- part16.md:893 (0.58, The Unrolled and Scheduled Loop): Given. Required stall cycles: load double to FP ALU op 2 ; FP ALU op to store double 3 ; integer op to integer op 0;...
- part16.md:837 (0.55, The Unrolled and Scheduled Loop): Unrolling twice Unroll slide 17's add-a-scalar loop k = 2 times. Use slide 16's required stall cycles and 1 stall...

### L37-18: FP Loop Showing Stalls

Preview: [../../web-content/slides/L37-18.webp](../../web-content/slides/L37-18.webp). Content words: 44. Flags: check.

```text
FP Loop Showing Stalls
1 Loop: L.D F0,0(R1) ;F0=vector element
2 stall
3 ADD.D F4,F0,F2 ;add scalar in F2
4 stall
5 stall
6 S.D F4, 0(R1) ;store result
7 DADDUI R1,R1,-8 ;decrement pointer 8B (DW)
8 stall ;assumes can forward to branch
9 BNEZ R1,Loop ;branch R1!=zero
Instruction Instruction Latency in
producing result using result clock cycles
FP ALU op Another FP ALU op 3
FP ALU op Store double 2
Load double FP ALU op 1
9 clock cycles: Rewrite code to minimize stalls?
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:472: Run the loop on the pipeline in the order it is written, and count the cycles of one iteration. Slide 18 does this.
- part16.md:503: Stalls in a two-load loop This loop computes Y i = a X i + Y i for arrays of doubles. R1 points at X i , R2 at Y i , and F2 holds a . MUL.D multiplies doubles; count it as an FP ALU op. text Loop:...

Best unmarked candidates:

- part16.md:470 (0.56, The Loop and Its Latencies): So the loop body runs 8000 / 8 = 1000 times, once per element. Slide 17 writes the store as S.D 0(R1),F4 and slide...
- part16.md:573 (0.54, The Scheduled Loop): l37a-loop-schedules One iteration of the add-a-scalar loop before scheduling (9 cycles, slide 18) and after (7...

### L37-19: Revised FP Loop Minimizing Stalls

Preview: [../../web-content/slides/L37-19.webp](../../web-content/slides/L37-19.webp). Content words: 42.

```text
Revised FP Loop Minimizing Stalls
1 Loop: L.D F0,0(R1)
2 DADDUI R1,R1,-8
3 ADD.D F4,F0,F2
4 stall
5 stall
6 S.D F4, 8(R1), ;altered offset
7 BNEZ R1,Loop
Swap DADDUI and S.D by changing address of S.D
Instruction Instruction Latency in
producing result using result clock cycles
FP ALU op Another FP ALU op 3
FP ALU op Store double 2
Load double FP ALU op 1
7 clock cycles, but just 3 for execution (L.D, ADD.D,S.D), 4 for loop overhead; How to make faster?
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:546: A stall is an empty cycle, and an instruction that waits for nothing could start in it. The idea of scheduling is to move such an instruction into the gap. In the 9-cycle loop, DADDUI waits for no...
- part16.md:590: Scheduling the two-load loop Take the loop of again: text Loop: L.D F0,0(R1) MUL.D F0,F0,F2 L.D F4,0(R2) ADD.D F0,F0,F4 S.D F0,0(R2) DADDUI R1,R1, -8 DADDUI R2,R2, -8 BNEZ R1,Loop With the same...

Best unmarked candidates:

- part16.md:945 (0.52, The Unrolled and Scheduled Loop): Given. One trip of each version, from slides 18 to 22. Version Cycles per trip Instructions per trip Stall cycles...
- part16.md:434 (0.26, The Loop and Its Latencies): Instruction producing the result Instruction using the result Required stall cycles :- :- :-: FP ALU op another FP...

### L37-20: Unroll Loop Four Times (Straightforward way)

Preview: [../../web-content/slides/L37-20.webp](../../web-content/slides/L37-20.webp). Content words: 45.

```text
Unroll Loop Four Times (Straightforward way)
1 cycle stall Rewrite loop to
1 Loop:L.D F0,0(R1)
3 ADD.D F4,F0,F2 2 cycles stall minimize stalls?
6 S.D F4,0(R1) ;drop DSUBUI & BNEZ
7 L.D F6,-8(R1)
9 ADD.D F8,F6,F2
12 S.D F8,-8(R1) ;drop DSUBUI & BNEZ
13 L.D F10,-16(R1)
15 ADD.D F12,F10,F2
18 S.D F12,-16(R1) ;drop DSUBUI & BNEZ
19 L.D F14,-24(R1)
21 ADD.D F16,F14,F2
24 S.D F16,-24(R1)
25 DADDUI R1,R1,#-32 ;alter to 4*8
27 BNEZ R1,LOOP
27 clock cycles, or 6.75 per iteration
(Assumes R1 is multiple of 4)
BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:636: In the 7-cycle loop, DADDUI , BNEZ and two stalls are paid once for every element. If the loop body handled four elements, the decrement and the branch would be paid once for four. The four copies...

Best unmarked candidates:

- part16.md:991 (0.57, Five Decisions and Three Limits): The five loop unrolling decisions 1. Check that the iterations are independent. Apart from the loop maintenance code...
- part16.md:837 (0.55, The Unrolled and Scheduled Loop): Unrolling twice Unroll slide 17's add-a-scalar loop k = 2 times. Use slide 16's required stall cycles and 1 stall...

### L37-21: Unrolled Loop Detail

Preview: [../../web-content/slides/L37-21.webp](../../web-content/slides/L37-21.webp). Content words: 35. Flags: check.

```text
Unrolled Loop Detail
Do not usually know upper bound of loop
Suppose it is n, and we would like to unroll the loop to make
k copies of the body
Instead of a single unrolled loop, we generate a pair of
consecutive loops:
- 1st executes (n mod k) times and has a body that is the original
loop
- 2nd is the unrolled body surrounded by an outer loop that iterates
(n/k) times
For large values of n, most of the execution time will be
spent in the unrolled loop
BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:702: Slide 20 could unroll four times because the loop ran 1000 times, a multiple of 4. Usually the compiler does not know the number of iterations, which slide 21 calls the upper bound of the loop. It...
- part16.md:718: Splitting a loop of 1003 iterations The add-a-scalar loop must run n = 1003 times, unrolled k = 4 times. One trip of the original scheduled body takes 7 cycles, and one trip of the unrolled and...

Best unmarked candidates:

- part16.md:837 (0.11, The Unrolled and Scheduled Loop): Unrolling twice Unroll slide 17's add-a-scalar loop k = 2 times. Use slide 16's required stall cycles and 1 stall...
- part16.md:1094 (0.10, Quick Revision: Dependences and Loop...): Unrolling - For an unknown n : first loop == n k == times with the original body, then == n / k == times, rounded...

### L37-22: Unrolled Loop that Minimizes Stalls

Preview: [../../web-content/slides/L37-22.webp](../../web-content/slides/L37-22.webp). Content words: 31.

```text
Unrolled Loop that Minimizes Stalls
1 Loop:L.D F0,0(R1)
2 L.D F6,-8(R1)
3 L.D F10,-16(R1)
4 L.D F14,-24(R1)
5 ADD.D F4,F0,F2
6 ADD.D F8,F6,F2
7 ADD.D F12,F10,F2
8 ADD.D F16,F14,F2
9 S.D F4,0(R1)
10 S.D F8,-8(R1)
11 S.D F12,-16(R1)
12 DSUBUI R1,R1,#32
13 S.D F16, 8(R1) ; 8-32 = -24
14 BNEZ R1,LOOP
14 clock cycles, or 3.5 per iteration
BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:763: The 27-cycle loop still has 13 stalls, because each copy waits for itself. But the four copies do not depend on each other. So the compiler can start all four loads first, then the four adds, then...
- part16.md:835: Unrolling twice Unroll slide 17's add-a-scalar loop k = 2 times. Use slide 16's required stall cycles and 1 stall from an integer op to a branch. - (a) Write the straightforward unrolled loop, in...

Best unmarked candidates:

- part16.md:991 (0.58, Five Decisions and Three Limits): The five loop unrolling decisions 1. Check that the iterations are independent. Apart from the loop maintenance code...
- part16.md:650 (0.57, Unrolling Four Times): The comment says DSUBUI while the code subtracts with DADDUI R1,R1, -32 . Slide 22 writes the same step as DSUBUI...

### L37-23: Five Loop Unrolling Decisions

Preview: [../../web-content/slides/L37-23.webp](../../web-content/slides/L37-23.webp). Content words: 55. Flags: check.

```text
Five Loop Unrolling Decisions
Requires understanding how one instruction depends on another and how the
instructions can be changed or reordered given the dependences:
1. Determine if loop unrolling useful by finding that loop iterations were independent
(except for maintenance code)
2. Use different registers to avoid unnecessary constraints forced by using same registers
for different computations
3. Eliminate the extra test and branch instructions and adjust the loop termination and
iteration code
4. Determine that loads and stores in unrolled loop can be interchanged by observing that
loads and stores from different iterations are independent
Transformation requires analyzing memory addresses and finding that they do not
refer to the same address
5. Schedule the code, preserving any dependences needed to yield the same result as the
original code
BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:987: Unrolling and scheduling took the loop from 9 to 3.5 cycles per element, but each step needed a judgement about dependences. Slide 23 lists the five decisions the compiler made. Each one rests on...

Best unmarked candidates:

- part16.md:638 (0.15, Loop Unrolling): In the 7-cycle loop, DADDUI , BNEZ and two stalls are paid once for every element. If the loop body handled four...
- part16.md:1063 (0.14, Five Decisions and Three Limits): Loop unrolling in exam words - Unroll by k : copy the body k times with offsets 0, -8, , -8(k - 1) , one decrement...

### L37-24: Three different effects limit the Gains from

Preview: [../../web-content/slides/L37-24.webp](../../web-content/slides/L37-24.webp). Content words: 46.

```text
Three different effects limit the Gains from
Loop Unrolling
1. Decrease in amount of overhead reduces with each extra
unrolling
2. Growth in code size
For larger loops, it increases the instruction cache miss rate
3. Register pressure: potential shortfall in registers created by
aggressive unrolling and scheduling
It may not be possible to allocate all live values to registers, may lose
some or all of its advantage
Loop unrolling reduces impact of branches on pipeline;
another way is branch prediction
BITS Pilani, Pilani Campus
```

Mapped to:

- part16.md:999: The gain from unrolling does not grow without limit. Slide 24 names three effects that limit it.
- part16.md:1009: Unrolling eight times Unroll the add-a-scalar loop k = 8 times and schedule it as slide 22 does: all 8 loads, then the 8 adds, then the stores. One DSUBUI goes just before the last store, and BNEZ...

Best unmarked candidates:

- part16.md:1094 (0.08, Quick Revision: Dependences and Loop...): Unrolling - For an unknown n : first loop == n k == times with the original body, then == n / k == times, rounded...
- part16.md:989 (0.08, Five Decisions and Three Limits): Unrolling and scheduling took the loop from 9 to 3.5 cycles per element, but each step needed a judgement about...

### L37-25: Overcoming Data Hazards with Dynamic Scheduling

Preview: [../../web-content/slides/L37-25.webp](../../web-content/slides/L37-25.webp). Content words: 8.

```text
Overcoming Data Hazards with Dynamic Scheduling
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:1: The first half of this lecture let the compiler reorder instructions to hide stalls, for example by loop unrolling . That works only when the compiler knows, before the program runs, how long each...

Best unmarked candidates:

- part17.md:23 (0.22, Static against Dynamic Scheduling): l37b-static-vs-dynamic-flow Slide 26's flowchart: what a statically scheduled pipeline does with a data hazard, and...
- part17.md:9 (0.22, Why Dynamic Scheduling): A pipeline meets data hazards often. This section asks what the pipelines of the earlier lectures do when forwarding...

### L37-26: Why Dynamic Scheduling…?

Preview: [../../web-content/slides/L37-26.webp](../../web-content/slides/L37-26.webp). Content words: 29.

```text
Why Dynamic Scheduling…?
Static pipeline Data Yes Bypass Yes Bypass or
scheduling Hazard possible
Forwarding
No
No
Pipeline Stall
Stall
processing instruction
instruction
Dynamic scheduling
reduces this stall via
ILP: Instruction Level Parallelism
Goal of ILP: To get as many instructions as possible executing
in parallel while respecting dependencies
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:7: A pipeline meets data hazards often. This section asks what the pipelines of the earlier lectures do when forwarding cannot remove a hazard, and what a pipeline could do instead.

Best unmarked candidates:

- part17.md:44 (0.26, Static against Dynamic Scheduling): The slide lists five advantages.
- part17.md:42 (0.25, Static against Dynamic Scheduling): Slide 27 defines the idea. Dynamic scheduling means that the hardware rearranges the order in which instructions...

### L37-27: Advantages of Dynamic Scheduling

Preview: [../../web-content/slides/L37-27.webp](../../web-content/slides/L37-27.webp). Content words: 50.

```text
Advantages of Dynamic Scheduling
Dynamic scheduling - hardware rearranges the instruction execution to
reduce stalls while maintaining data flow and exception behavior
It handles cases when dependences unknown at compile time
- It allows the processor to tolerate unpredictable delays such as cache misses, by
executing other code while waiting for the miss to resolve
It allows code that compiled for one pipeline to run efficiently
on a different pipeline
It simplifies the compiler
Hardware speculation, a technique with significant
performance advantages, builds on dynamic scheduling (next)
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:40: Slide 27 defines the idea. Dynamic scheduling means that the hardware rearranges the order in which instructions execute, to reduce stalls. It must keep two things that the first half of the...

Best unmarked candidates:

- part17.md:9 (0.19, Why Dynamic Scheduling): A pipeline meets data hazards often. This section asks what the pipelines of the earlier lectures do when forwarding...
- part17.md:23 (0.18, Static against Dynamic Scheduling): l37b-static-vs-dynamic-flow Slide 26's flowchart: what a statically scheduled pipeline does with a data hazard, and...

### L37-28: HW Schemes: Instruction Parallelism

Preview: [../../web-content/slides/L37-28.webp](../../web-content/slides/L37-28.webp). Content words: 50.

```text
HW Schemes: Instruction Parallelism
Key idea: Allow instructions behind stall to proceed
DIVD F0,F2,F4
ADDD F10,F0,F8
SUBD F12,F8,F14
Enables out-of-order execution and allows out-of-order
completion (e.g., SUBD)
- In a dynamically scheduled pipeline, all instructions still pass through issue
stage in order (in-order issue)
Will distinguish when an instruction begins execution and when it
completes execution; between 2 times, the instruction is in
execution
Note: Dynamic execution creates WAR and WAW hazards and
makes exceptions harder
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:52: A stalled instruction should not hold up instructions that do not need its result. Slide 28 shows this on three floating point (FP) instructions.
- part17.md:705: Slide 28's instructions on Tomasulo Run slide 28's three instructions on a Tomasulo machine with the slide latencies (add and subtract 2, multiply 10, divide 40), three add stations and two...

Best unmarked candidates:

- part17.md:678 (0.60, What the Example Shows): Reading registers too late Slide 28's three instructions get a fourth one that writes F8 : text DIVD F0,F2,F4 ADDD...
- part17.md:472 (0.56, What the Example Shows): The example was built to show the three orders of the slide 28 discussion on real cycles. Slide 57 sums it up: "Once...

### L37-29: Dynamic Scheduling

Preview: [../../web-content/slides/L37-29.webp](../../web-content/slides/L37-29.webp). Content words: 22.

```text
Dynamic Scheduling
Simple pipeline had 1 stage to check both structural
and data hazards: Instruction Decode (ID), also called
Instruction Issue
Split the ID pipeline stage of simple 5-stage pipeline
into 2 stages:
Issue-Decode instructions, check for structural
hazards
Read operands-Wait until no data hazards, then read
operands
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:87: An instruction that waits for an operand needs a place to wait where it does not block the instructions behind it. In the five stage pipeline an instruction that must wait for an operand waits in...

Best unmarked candidates:

- part17.md:9 (0.33, Why Dynamic Scheduling): A pipeline meets data hazards often. This section asks what the pipelines of the earlier lectures do when forwarding...
- part17.md:23 (0.27, Static against Dynamic Scheduling): l37b-static-vs-dynamic-flow Slide 26's flowchart: what a statically scheduled pipeline does with a data hazard, and...

### L37-30: A Dynamic Algorithm: Tomasulo's

Preview: [../../web-content/slides/L37-30.webp](../../web-content/slides/L37-30.webp). Content words: 48.

```text
A Dynamic Algorithm: Tomasulo's
For IBM 360/91 (before caches!)
⇒ Long memory latency
Goal: High Performance without special compilers
Small number of floating point registers (4 in 360) prevented interesting
compiler scheduling of operations
- This led Tomasulo to try to figure out how to get more effective registers -
renaming in hardware!
Why Study 1966 Computer?
The descendants of this have flourished!
- Alpha 21264, Pentium 4, AMD Opteron, Power 5, …
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:108: Splitting ID says where instructions wait, but not how the hardware keeps track of who waits for which value. Tomasulo's algorithm is a complete design that does this. The rest of this chapter...

Best unmarked candidates:

- part18.md:605 (0.56, Tomasulo in Summary): Today, it helps with cache misses as well: there is no stall for an L1 data cache miss. Iteration 1's LD missed for...
- part17.md:867 (0.10, Quick Revision: Tomasulo's Algorithm): Term Also written as Defined at Card text :- :- :- :- static pipeline scheduling static scheduling; statically...

### L37-31: Tomasulo Algorithm

Preview: [../../web-content/slides/L37-31.webp](../../web-content/slides/L37-31.webp). Content words: 46.

```text
Tomasulo Algorithm
Control & buffers distributed with Function Units (FU)
- FU buffers called "reservation stations"; have pending operands
Registers in instructions replaced by values or pointers to reservation
stations(RS); called register renaming
- Renaming avoids WAR, WAW hazards
- More reservation stations than registers, so can do optimizations compilers can't!
Results to FU from RS, not through registers, over Common Data Bus
that broadcasts results to all FUs
- Avoids RAW hazards by executing an instruction only when its operands are
available
Load and Stores treated as FUs with RSs as well.
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:123: A waiting instruction needs a place to sit with the operands it already has. It also needs a way to receive the missing operand the moment it is computed. Slide 31 gives Tomasulo's answers. Take a...
- part17.md:676: Reading registers too late Slide 28's three instructions get a fourth one that writes F8 : text DIVD F0,F2,F4 ADDD F10,F0,F8 SUBD F12,F8,F14 MULTD F8,F2,F4 The latencies are the slide ones: add...

Best unmarked candidates:

- part17.md:110 (0.30, Tomasulo's Algorithm): Splitting ID says where instructions wait, but not how the hardware keeps track of who waits for which value....
- part17.md:139 (0.26, The Tomasulo Organisation): l37b-tomasulo-organization Slide 32's Tomasulo organisation: the FP op queue, FP registers, load and store buffers,...

### L37-32: Tomasulo Organization

Preview: [../../web-content/slides/L37-32.webp](../../web-content/slides/L37-32.webp). Content words: 32.

```text
Tomasulo Organization
From Mem FP Op FP Registers
Queue
Load Buffers
Load1
Load2
Load3
Load4
Load5 Store
Load6
Buffers
Add1
Add2 Mult1
Add3 Mult2
Reservation To Mem
Stations
FP adders FP multipliers
Common Data Bus (CDB)
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:135: Slide 32 draws the whole organisation, and redraws it. The stations and the units are amber, as on the slide, and the CDB is violet.

Best unmarked candidates:

- part17.md:799 (0.56, Drawbacks): Counting the tag comparisons on the CDB On the Tomasulo organisation of slide 32, every result on the CDB must be...
- part17.md:757 (0.54, Tags and the CDB as Forwarding): The CDB of slide 34 names its source in 4 bits. With 4 bits there are 2 4 = 16 codes. Slide 33 uses 0 to mean...

### L37-33: Reservation Station Components

Preview: [../../web-content/slides/L37-33.webp](../../web-content/slides/L37-33.webp). Content words: 42.

```text
Reservation Station Components
Op: Operation to perform in the unit (e.g., + or -)
Vj, Vk: Value of Source operands
- Store buffers has V field, result to be stored
- For loads, the Vk field is used to hold the offset field
Qj, Qk: Reservation stations producing source operands (value to be
written)
- Note: Qj,Qk=0 => ready
- Store buffers only have Qi for RS producing result
Busy: Indicates reservation station or FU is busy
Register result status-Indicates which functional unit will write each
register, if one exists. Blank when no pending instructions that will
write that register.
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:157: Slide 33 lists what a reservation station holds. The two source operands of an instruction are called j and k: in ADD.D F6,F0,F8 , j is F0 and k is F8 . The slides write a register value as R(F8)...
- part17.md:614: A register written twice A Tomasulo machine has the slide latencies (load 2, add and subtract 2, multiply 10, divide 40), three load buffers, three add stations and two multiply stations. It runs:...

Best unmarked candidates:

- part17.md:291 (0.54, The Listing and the Latencies): The register result status row is labelled FU and has one cell for each of F0 , F2 , F4 up to F30 ; all cells are...
- part17.md:757 (0.54, Tags and the CDB as Forwarding): The CDB of slide 34 names its source in 4 bits. With 4 bits there are 2 4 = 16 codes. Slide 33 uses 0 to mean...

### L37-34: Three Stages of Tomasulo Algorithm

Preview: [../../web-content/slides/L37-34.webp](../../web-content/slides/L37-34.webp). Content words: 53.

```text
Three Stages of Tomasulo Algorithm
1. Issue-get instruction from FP Op Queue
If reservation station free (no structural hazard),
control issues instr & sends operands (renames registers).
2. Execute-operate on operands (EX)
When both operands ready then execute;
if not ready, watch Common Data Bus for result
3. Write result-finish execution (WB)
Write on Common Data Bus to all awaiting units;
mark reservation station available
Normal data bus: data + destination ("go to" bus)
Common data bus: data + source ("come from" bus)
- 64 bits of data + 4 bits of Functional Unit source address
- Write if matches expected Functional Unit (produces result)
- Does the broadcast
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:182: Each instruction now passes three stages, and each stage has a condition. An instruction that does not meet the condition waits in that stage. Slide 34 names the stages; here they run on the small...
- part17.md:566: Fewer reservation stations Run the six-instruction example of slides 35 to 57 with the slide latencies (load 2, add and subtract 2, multiply 10, divide 40) and three load buffers, but with fewer...

Best unmarked candidates:

- part17.md:757 (0.53, Tags and the CDB as Forwarding): The CDB of slide 34 names its source in 4 bits. With 4 bits there are 2 4 = 16 codes. Slide 33 uses 0 to mean...
- part17.md:766 (0.53, Tags and the CDB as Forwarding): Given. 8 load buffers, 4 store buffers, 4 add stations, 2 multiply stations. One code, 0, means "ready". Find. (a)...

### L37-35: Example

Preview: [../../web-content/slides/L37-35.webp](../../web-content/slides/L37-35.webp). Content words: 25.

```text
Example
1. L.D F6, 34(R2)
2. L.D F2, 45(R3)
3. MUL.D F0, F2, F4
4. SUB.D F8, F2, F6
5. DIV.D F10, F0, F6
Example speed:
6. ADD.D F6, F8, F2 2 clocks for Fl .pt. +,-
10 for *
40 clks for /
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:233: Slides 35 to 57 run Tomasulo's algorithm on six instructions, one slide per clock cycle. This worked example follows them and computes every cycle from the three stages and the cycle counts.

Best unmarked candidates:

- part17.md:496 (0.61, What the Example Shows): Multiply latency of 5 cycles Run the six-instruction example of slides 35 to 57 again with a multiply latency of 5...
- part17.md:343 (0.60, Cycles 1 to 6: Issue): Reading the stations after cycle 5 Take the six-instruction example of slides 35 to 57 at the end of cycle 5, before...

### L37-36: Latencies

Preview: [../../web-content/slides/L37-36.webp](../../web-content/slides/L37-36.webp). Content words: 15.

```text
Latencies
Assume operation latencies
- load: 2 clock cycles
- add/sub: 2 clock cycles
- multiply: 10 clock cycles
- divide: 40 clock cycles
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:254: Slide 36 gives the execution latencies: load 2 clock cycles, add or subtract 2, multiply 10 and divide 40. Slide 35 gives the same speeds in its corner. In the first half of the lecture ,...

Best unmarked candidates:

- part17.md:275 (0.13, The Listing and the Latencies): Load buffer Busy Address :- :- :- Load1 No Load2 No Load3 No
- part17.md:239 (0.13, The Listing and the Latencies): The example mixes two loads with four FP operations of very different lengths. Watch which instructions overtake which.

### L37-37: Instruction stream Tomasulo Example

Preview: [../../web-content/slides/L37-37.webp](../../web-content/slides/L37-37.webp). Content words: 64.

```text
Instruction stream Tomasulo Example
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 Load1 No
LD F2 45+ R3 Load2 No
MULTD F0 F2 F4 Load3 No
SUBD F8 F6 F2
DIVD F10 F0 F6
ADDD F6 F8 F2
3 Load/Buffers
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
FU count Add2 No
3 FP Adder R.S.
down Add3 No
2 FP Mult R.S.
Mult1 No
Mult2 No
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
0 FU
Clock cycle
counter
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:258: Slide 37 shows the three tables at cycle 0, all empty. The slide's green labels name the parts: "Instruction stream", "3 Load/Buffers", "3 FP Adder R.S." and "2 FP Mult R.S.", where R.S. stands...

Best unmarked candidates:

- part17.md:252 (0.57, The Listing and the Latencies): The tables from slide 37 on spell them LD , MULTD , SUBD , DIVD and ADDD . Slide 35 lists instruction 4 as SUB.D F8,...
- part17.md:445 (0.24, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-38: Tomasulo Example Cycle 1

Preview: [../../web-content/slides/L37-38.webp](../../web-content/slides/L37-38.webp). Content words: 56. Flags: check.

```text
Tomasulo Example Cycle 1
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 Load1 Yes 34+R2
LD F2 45+ R3 Load2 No
MULTD F0 F2 F4 Load3 No
SUBD F8 F6 F2
DIVD F10 F0 F6
ADDD F6 F8 F2
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
Mult2 No
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
1 FU Load1
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:303: In the first six cycles one instruction issues in each cycle, and the two loads deliver their values. Watch which operands arrive as values and which as tags.

Best unmarked candidates:

- part17.md:264 (0.36, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.31, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-39: Tomasulo Example Cycle 2

Preview: [../../web-content/slides/L37-39.webp](../../web-content/slides/L37-39.webp). Content words: 60. Flags: check.

```text
Tomasulo Example Cycle 2
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 Load1 Yes 34+R2
LD F2 45+ R3 2 Load2 Yes 45+R3
MULTD F0 F2 F4 Load3 No
SUBD F8 F6 F2
DIVD F10 F0 F6
ADDD F6 F8 F2
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
Mult2 No
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
2 FU Load2 Load1
Note: Can have multiple loads outstanding
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:309: Cycle 2 ( slide 39 ). LD F2,45(R3) issues to Load2 and completes in cycle 2 + 2 = 4 . F2 now names Load2. The slide notes: "Can have multiple loads outstanding". Two loads are in progress at once.

Best unmarked candidates:

- part17.md:264 (0.36, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.29, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-40: Tomasulo Example Cycle 3

Preview: [../../web-content/slides/L37-40.webp](../../web-content/slides/L37-40.webp). Content words: 63.

```text
Tomasulo Example Cycle 3
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 Load1 Yes 34+R2
LD F2 45+ R3 2 Load2 Yes 45+R3
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2
DIVD F10 F0 F6
ADDD F6 F8 F2
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 Yes MULTD R(F4) Load2
Mult2 No
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
3 FU Mult1 Load2 Load1
Note: registers names are removed ("renamed") in Reservation
Stations; MULT issued
Load1 completing; what is waiting for Load1?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:313: Cycle Issues Completes Writes on the CDB Register result status Why :- :- :- :- :- :- 1 LD F6 to Load1, address 34+ R2 none none F6 : Load1 Load1 is free; the address needs only R2 , so ready in...

Best unmarked candidates:

- part17.md:264 (0.32, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-41: Tomasulo Example Cycle 4

Preview: [../../web-content/slides/L37-41.webp](../../web-content/slides/L37-41.webp). Content words: 59.

```text
Tomasulo Example Cycle 4
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 Load2 Yes 45+R3
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4
DIVD F10 F0 F6
ADDD F6 F8 F2
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 Yes SUBD M(A1) Load2
Add2 No
Add3 No
Mult1 Yes MULTD R(F4) Load2
Mult2 No
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
4 FU Mult1 Load2 M(A1) Add1
Load2 completing; what is waiting for Load2?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:313: Cycle Issues Completes Writes on the CDB Register result status Why :- :- :- :- :- :- 1 LD F6 to Load1, address 34+ R2 none none F6 : Load1 Load1 is free; the address needs only R2 , so ready in...

Best unmarked candidates:

- part17.md:264 (0.32, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.28, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-42: Tomasulo Example Cycle 5

Preview: [../../web-content/slides/L37-42.webp](../../web-content/slides/L37-42.webp). Content words: 62.

```text
Tomasulo Example Cycle 5
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4
DIVD F10 F0 F6 5
ADDD F6 F8 F2
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
2 Add1 Yes SUBD M(A1) M(A2)
Add2 No
Add3 No
10 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
5 FU Mult1 M(A2) M(A1) Add1 Mult2
Timer starts down for Add1, Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:313: Cycle Issues Completes Writes on the CDB Register result status Why :- :- :- :- :- :- 1 LD F6 to Load1, address 34+ R2 none none F6 : Load1 Load1 is free; the address needs only R2 , so ready in...

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-43: Tomasulo Example Cycle 6

Preview: [../../web-content/slides/L37-43.webp](../../web-content/slides/L37-43.webp). Content words: 60.

```text
Tomasulo Example Cycle 6
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
1 Add1 Yes SUBD M(A1) M(A2)
Add2 Yes ADDD M(A2) Add1
Add3 No
9 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
6 FU Mult1 M(A2) Add2 Add1 Mult2
Issue ADDD here despite name dependency on F6?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:313: Cycle Issues Completes Writes on the CDB Register result status Why :- :- :- :- :- :- 1 LD F6 to Load1, address 34+ R2 none none F6 : Load1 Load1 is free; the address needs only R2 , so ready in...

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.26, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-44: Tomasulo Example Cycle 7

Preview: [../../web-content/slides/L37-44.webp](../../web-content/slides/L37-44.webp). Content words: 60. Flags: check.

```text
Tomasulo Example Cycle 7
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
0 Add1 Yes SUBD M(A1) M(A2)
Add2 Yes ADDD M(A2) Add1
Add3 No
8 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
7 FU Mult1 M(A2) Add2 Add1 Mult2
Add1 (SUBD) completing; what is waiting for it?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:387: All six instructions have issued, so from cycle 7 on nothing new enters the stations. The short operations finish first, while the multiply counts down. Watch Add1's result go to Add2 in one cycle.

Best unmarked candidates:

- part17.md:412 (0.60, Cycles 7 to 16: The Quick...): - Slide 44, Add1 completing: Add2 waits for it in Qj, and register F8 waits in its result status. Both take (M-M) in...
- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...

### L37-45: Tomasulo Example Cycle 8

Preview: [../../web-content/slides/L37-45.webp](../../web-content/slides/L37-45.webp). Content words: 58. Flags: check.

```text
Tomasulo Example Cycle 8
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
2 Add2 Yes ADDD (M-M) M(A2)
Add3 No
7 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
8 FU Mult1 M(A2) Add2 (M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:458 (0.56, Cycles 17 to 57: The Divide): Slide 57 has two slips in its other tables. First, it still shows Mult2 busy with DIVD . But DIVD has written its...
- part17.md:264 (0.30, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...

### L37-46: Tomasulo Example Cycle 9

Preview: [../../web-content/slides/L37-46.webp](../../web-content/slides/L37-46.webp). Content words: 58. Flags: check.

```text
Tomasulo Example Cycle 9
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
1 Add2 Yes ADDD (M-M) M(A2)
Add3 No
6 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
9 FU Mult1 M(A2) Add2 (M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.30, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.28, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-47: Tomasulo Example Cycle 10

Preview: [../../web-content/slides/L37-47.webp](../../web-content/slides/L37-47.webp). Content words: 61. Flags: check.

```text
Tomasulo Example Cycle 10
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
0 Add2 Yes ADDD (M-M) M(A2)
Add3 No
5 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
10 FU Mult1 M(A2) Add2 (M-M) Mult2
Add2 (ADDD) completing; what is waiting for it?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.26, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-48: Tomasulo Example Cycle 11

Preview: [../../web-content/slides/L37-48.webp](../../web-content/slides/L37-48.webp). Content words: 62. Flags: check.

```text
Tomasulo Example Cycle 11
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
4 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
11 FU Mult1 M(A2) (M-M+M)(M-M) Mult2
Write result of ADDD here?
All quick instructions complete in this cycle!
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:393 (0.65, Cycles 7 to 16: The Quick...): The slides name each result by what it computes. (M-M) is SUBD 's result, M(A1) minus M(A2) . (M-M+M) is ADDD 's...
- part17.md:264 (0.29, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...

### L37-49: Tomasulo Example Cycle 12

Preview: [../../web-content/slides/L37-49.webp](../../web-content/slides/L37-49.webp). Content words: 61. Flags: check.

```text
Tomasulo Example Cycle 12
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
3 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
12 FU Mult1 M(A2) (M-M+M)(M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.29, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.28, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-50: Tomasulo Example Cycle 13

Preview: [../../web-content/slides/L37-50.webp](../../web-content/slides/L37-50.webp). Content words: 61. Flags: check.

```text
Tomasulo Example Cycle 13
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
2 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
13 FU Mult1 M(A2) (M-M+M)(M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.29, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-51: Tomasulo Example Cycle 14

Preview: [../../web-content/slides/L37-51.webp](../../web-content/slides/L37-51.webp). Content words: 61. Flags: check.

```text
Tomasulo Example Cycle 14
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
1 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
14 FU Mult1 M(A2) (M-M+M)(M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.29, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-52: Tomasulo Example Cycle 15

Preview: [../../web-content/slides/L37-52.webp](../../web-content/slides/L37-52.webp). Content words: 63. Flags: check.

```text
Tomasulo Example Cycle 15
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 15 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
0 Mult1 Yes MULTD M(A2) R(F4)
Mult2 Yes DIVD M(A1) Mult1
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
15 FU Mult1 M(A2) (M-M+M)(M-M) Mult2
Mult1 (MULTD) completing; what is waiting for it?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-53: Tomasulo Example Cycle 16

Preview: [../../web-content/slides/L37-53.webp](../../web-content/slides/L37-53.webp). Content words: 66. Flags: check.

```text
Tomasulo Example Cycle 16
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 15 16 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
40 Mult2 Yes DIVD M*F4 M(A1)
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
16 FU M*F4 M(A2) (M-M+M)(M-M) Mult2
Just waiting for Mult2 (DIVD) to complete
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:395: Cycle Completes Writes on the CDB Register result status Time after the cycle Why :- :- :- :- :- :- 7 SUBD : 5 + 2 = 7 none no change Add1 0, Add2 none, Mult1 8 SUBD was ready in cycle 5 8 none...

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-54: skip a couple of cycles

Preview: [../../web-content/slides/L37-54.webp](../../web-content/slides/L37-54.webp). Content words: 6. Flags: check.

```text
skip a couple of cycles
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:427: Only the divide is left, and it has 40 cycles to run. Slide 54 says "skip a couple of cycles", and indeed nothing happens in cycles 17 to 54 except that Mult2's Time counts down. It equals the...

Best unmarked candidates:

- part16.md:364 (0.06, Control Dependence): So the answer is yes, on one condition: R4 is dead after skip . The slide shows nothing after skip , so the...
- part16.md:351 (0.06, Control Dependence): text DADDU R1,R2,R3 BEQZ R12,skip DSUBU R4,R5,R6 DADDU R5,R4,R9 skip: OR R7,R8,R9

### L37-55: Tomasulo Example Cycle 55

Preview: [../../web-content/slides/L37-55.webp](../../web-content/slides/L37-55.webp). Content words: 63. Flags: check.

```text
Tomasulo Example Cycle 55
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 15 16 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
1 Mult2 Yes DIVD M*F4 M(A1)
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
55 FU M*F4 M(A2) (M-M+M)(M-M) Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:431: Cycle 55 ( slide 55 ). Mult2's Time reads 56 - 55 = 1 .

Best unmarked candidates:

- part17.md:264 (0.28, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:445 (0.27, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...

### L37-56: Tomasulo Example Cycle 56

Preview: [../../web-content/slides/L37-56.webp](../../web-content/slides/L37-56.webp). Content words: 65. Flags: check.

```text
Tomasulo Example Cycle 56
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 15 16 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5 56
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
0 Mult2 Yes DIVD M*F4 M(A1)
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
56 FU M*F4 M(A2) (M-M+M)(M-M) Mult2
Mult2 (DIVD) is completing; what is waiting for it?
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:435: Cycle 56 ( slide 56 ). DIVD completes in cycle 16 + 40 = 56 , and its Time reads 0. The slide asks what is waiting for Mult2. No station is: no later instruction reads F10 . Only register F10...

Best unmarked candidates:

- part17.md:445 (0.28, Cycles 17 to 57: The Divide): Instruction Station Issue Exec comp Write result :- :- :- :-: :-: :-: 1 LD F6,34(R2) Load1 1 3 4 2 LD F2,45(R3)...
- part17.md:264 (0.27, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...

### L37-57: Tomasulo Example Cycle 57

Preview: [../../web-content/slides/L37-57.webp](../../web-content/slides/L37-57.webp). Content words: 70.

```text
Tomasulo Example Cycle 57
Instruction status: Exec Write
Instruction j k Issue Comp Result Busy Address
LD F6 34+ R2 1 3 4 Load1 No
LD F2 45+ R3 2 4 5 Load2 No
MULTD F0 F2 F4 3 15 16 Load3 No
SUBD F8 F6 F2 4 7 8
DIVD F10 F0 F6 5 56 57
ADDD F6 F8 F2 6 10 11
Reservation Stations: S1 S2 RS RS
Time Name Busy Op Vj Vk Qj Qk
Add1 No
Add2 No
Add3 No
Mult1 No
Mult2 Yes DIVD M*F4 M(A1)
Register result status:
Clock F0 F2 F4 F6 F8 F10 F12 ... F30
56 FU M*F4 M(A2) (M-M+M)(M-M) Result
Once again: In-order issue, out-of-order execution and
out-of-order completion.
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:439: Cycle 57 ( slide 57 ). DIVD writes its result on the CDB, and register F10 takes it. The slide prints the word "Result" in F10 's cell, since it gives the quotient no name of its own.
- part17.md:470: The example was built to show the three orders of the slide 28 discussion on real cycles. Slide 57 sums it up: "Once again: In-order issue, out-of-order execution and out-of-order completion." The...

Best unmarked candidates:

- part17.md:264 (0.26, The Listing and the Latencies): Instruction Destination j k Issue Exec comp Write result :- :- :- :- :- :- :- :- 1 LD F6 34+ R2 2 LD F2 45+ R3 3...
- part17.md:283 (0.20, The Listing and the Latencies): Time Name Busy Op Vj Vk Qj Qk :- :- :- :- :- :- :- :- Add1 No Add2 No Add3 No Mult1 No Mult2 No

### L37-58: Tomasulo's Algorithm details

Preview: [../../web-content/slides/L37-58.webp](../../web-content/slides/L37-58.webp). Content words: 54.

```text
Tomasulo's Algorithm details
Data structures (Tag) to detect and eliminate hazards are
attached to the reservation stations (RS), register file, and to the
load and store buffers
- Tags are names for an extended set of virtual registers used for renaming
(unique number for each RS, load and store buffers)
- Tags describes which RS or load/store contains the instruction that will
produce a result needed as a source operand.
The combination of the common result bus (CDB) and the
retrieval of results from the bus by the RS implements the
forwarding and bypassing mechanisms used in statically
scheduled pipeline
58
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:744: The example showed the machine at work. Slide 58 names the two ideas behind it, and slide 59 lists what it costs.

Best unmarked candidates:

- part17.md:110 (0.19, Tomasulo's Algorithm): Splitting ID says where instructions wait, but not how the hardware keeps track of who waits for which value....
- part17.md:139 (0.17, The Tomasulo Organisation): l37b-tomasulo-organization Slide 32's Tomasulo organisation: the FP op queue, FP registers, load and store buffers,...

### L37-59: Tomasulo Drawbacks

Preview: [../../web-content/slides/L37-59.webp](../../web-content/slides/L37-59.webp). Content words: 41.

```text
Tomasulo Drawbacks
Complex hardware and control logic
Performance limited by Common Data Bus (CDB)
- Each CDB must go to multiple functional units
⇒high capacitance, high wiring density
- Number of functional units that can complete per cycle limited to one!
Multiple CDBs ⇒ more FU logic for parallel associative stores
Difficult to extend to wide superscalar machines
Hard to support precise interrupts!
BITS Pilani, Pilani Campus
```

Mapped to:

- part17.md:788: Tomasulo's algorithm buys its speed with hardware. Slide 59 lists four drawbacks.

Best unmarked candidates:

- part17.md:746 (0.53, Tomasulo in Summary): The example showed the machine at work. Slide 58 names the two ideas behind it, and slide 59 lists what it costs.
- part17.md:504 (0.52, What the Example Shows): Given. Instruction Kind Execution latency :- :- :- :- 1 LD F6,34(R2) load 2 2 LD F2,45(R3) load 2 3 MULTD F0,F2,F4...

### L37-60: Tomasulo Loop Example

Preview: [../../web-content/slides/L37-60.webp](../../web-content/slides/L37-60.webp). Content words: 31.

```text
Tomasulo Loop Example
Loop:LD F0 0 R1
MULTD F4 F0 F2
SD F4 0 R1
SUBI R1 R1 #8
BNEZ R1 Loop
This time assume Multiply takes 4 clocks
Assume 1st load takes 8 clocks
(L1 cache miss), 2nd load takes 1 clock (hit)
Stores take 3 clock cycles
Show 2 iterations
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:1: The six-instruction example ran a short straight piece of code on Tomasulo's machine. Real programs spend most of their time in loops. In loop unrolling the compiler copied a loop body by hand and...
- part18.md:5: This section runs a five-instruction loop on Tomasulo's machine for twenty clock cycles. Watch two things: which station or buffer each instruction gets, and which tag every waiting entry names.

Best unmarked candidates:

- part18.md:243 (0.64, Cycles 17 to 20: The Stores and the...): The loop with the stated hit latency Run the loop example again with the stated latencies taken at their word....
- part18.md:138 (0.61, Cycles 9 to 11: The Loads Return): That 10 does not follow from the slides' own numbers. Slide 60 says the second load is a hit and takes 1 clock. It...

### L37-61: Loop Example

Preview: [../../web-content/slides/L37-61.webp](../../web-content/slides/L37-61.webp). Content words: 66.

```text
Loop Example
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 Load1 No
1 MULTD F4 F0 F2 Load2 No
1 SD F4 0 R1 Load3 No
Iter-
2 LD F0 0 R1 Store1 No
ation 2 MULTD F4 F0 F2 Store2 No
Count 2 SD F4 0 R1 Store3 No
Reservation Stations: S1 S2 RS Added Store Buffers
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 No SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status Instruction Loop
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
0 80 Fu
Value of Register used for address, iteration control
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:60: Slide 61 shows the tables at cycle 0. They are the three tables of the six-instruction example, with four changes:

Best unmarked candidates:

- part18.md:31 (0.69, The Loop and Its Assumptions): Slide 61 starts R1 at 80. So the loop handles the elements at 80, 72, 64 and so on down to 8, which is 80 / 8 = 10...
- part18.md:13 (0.41, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop

### L37-62: Loop Example Cycle 1

Preview: [../../web-content/slides/L37-62.webp](../../web-content/slides/L37-62.webp). Content words: 59. Flags: check.

```text
Loop Example Cycle 1
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
Load2 No
Load3 No
Store1 No
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 No SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
1 80 Fu Load1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:84: In the first eight cycles nothing finishes. Every cycle issues one instruction, and the waiting entries build up a chain of tags.

Best unmarked candidates:

- part18.md:228 (0.60, Cycles 17 to 20: The Stores and the...): l37c-loop-timeline The loop example as a timeline over cycles 1 to 20: issue, waiting, executing and writing for...
- part18.md:381 (0.55, Why Tomasulo Overlaps Loop Iterations): l37c-renaming-iterations Register renaming across iterations: the station that F0 and F4 name in the register result...

### L37-63: Loop Example Cycle 2

Preview: [../../web-content/slides/L37-63.webp](../../web-content/slides/L37-63.webp). Content words: 59. Flags: check.

```text
Loop Example Cycle 2
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 No
Load3 No
Store1 No
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
2 80 Fu Load1 Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:92 (0.62, Cycles 1 to 8: Two Iterations Issue): Slides 63 to 69 continue one cycle at a time. Each cycle number in the trace links to its slide.
- part18.md:13 (0.36, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop

### L37-64: Loop Example Cycle 3

Preview: [../../web-content/slides/L37-64.webp](../../web-content/slides/L37-64.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 3
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 No
Store1 Yes 80 Mult1
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
3 80 Fu Load1 Mult1
Implicit renaming sets up data flow graph
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:377 (0.60, Why Tomasulo Overlaps Loop Iterations): A data flow graph built on the fly. The tags form the data flow graph of the running code, as slide 64 showed for...
- part18.md:13 (0.36, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop

### L37-65: Loop Example Cycle 4

Preview: [../../web-content/slides/L37-65.webp](../../web-content/slides/L37-65.webp). Content words: 60. Flags: check.

```text
Loop Example Cycle 4
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 No
Store1 Yes 80 Mult1
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
4 80 Fu Load1 Mult1
Dispatching SUBI Instruction
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:13 (0.37, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.26, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-66: Loop Example Cycle 5

Preview: [../../web-content/slides/L37-66.webp](../../web-content/slides/L37-66.webp). Content words: 60. Flags: check.

```text
Loop Example Cycle 5
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 No
Store1 Yes 80 Mult1
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
5 72 Fu Load1 Mult1
And, BNEZ instruction
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:13 (0.37, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.26, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-67: Loop Example Cycle 6

Preview: [../../web-content/slides/L37-67.webp](../../web-content/slides/L37-67.webp). Content words: 65. Flags: check.

```text
Loop Example Cycle 6
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 Yes 72
1 SD F4 0 R1 3 Load3 No
2 LD F0 0 R1 6 Store1 Yes 80 Mult1
Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
6 72 Fu Load2 Mult1
Notice that F0 never sees Load from location 80
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:13 (0.36, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.25, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-68: Loop Example Cycle 7

Preview: [../../web-content/slides/L37-68.webp](../../web-content/slides/L37-68.webp). Content words: 68. Flags: check.

```text
Loop Example Cycle 7
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 Yes 72
1 SD F4 0 R1 3 Load3 No
2 LD F0 0 R1 6 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 No
Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 Yes Multd R(F2) Load2 BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
7 72 Fu Load2 Mult2
Register file completely detached from computation
First and Second iteration completely overlapped
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:13 (0.36, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.26, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-69: Loop Example Cycle 8

Preview: [../../web-content/slides/L37-69.webp](../../web-content/slides/L37-69.webp). Content words: 60. Flags: check.

```text
Loop Example Cycle 8
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 Yes 72
1 SD F4 0 R1 3 Load3 No
2 LD F0 0 R1 6 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 Yes Multd R(F2) Load2 BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
8 72 Fu Load2 Mult2
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:94: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 1 iteration 1 LD to Load1, address 0 + 80 = 80 none none Load1 80 Rules 1 and 2 2 iteration 1 MULTD to...

Best unmarked candidates:

- part18.md:13 (0.38, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.27, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-70: Loop Example Cycle 9

Preview: [../../web-content/slides/L37-70.webp](../../web-content/slides/L37-70.webp). Content words: 64. Flags: check.

```text
Loop Example Cycle 9
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 Load1 Yes 80
1 MULTD F4 F0 F2 2 Load2 Yes 72
1 SD F4 0 R1 3 Load3 No
2 LD F0 0 R1 6 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load1 SUBI R1 R1 #8
Mult2 Yes Multd R(F2) Load2 BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
9 72 Fu Load2 Mult2
Load1 completing: who is waiting?
Note: Dispatching SUBI
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:128: In these three cycles both loads complete and write, and the multiplies start. One of the two loads does not follow the stated latency.

Best unmarked candidates:

- part18.md:13 (0.37, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.26, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-71: Loop Example Cycle 10

Preview: [../../web-content/slides/L37-71.webp](../../web-content/slides/L37-71.webp). Content words: 66.

```text
Loop Example Cycle 10
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 Load2 Yes 72
1 SD F4 0 R1 3 Load3 No
2 LD F0 0 R1 6 10 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
4 Mult1 Yes Multd M[80] R(F2) SUBI R1 R1 #8
Mult2 Yes Multd R(F2) Load2 BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
10 64 Fu Load2 Mult2
Load2 completing: who is waiting?
Note: Dispatching BNEZ
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:134: Cycle 10. Load1 writes M 80 on the CDB (rule 5). Mult1 copies it into Vj, its Qj clears, and the multiply starts: the Time column, the cycles still to execute, shows 4. Load1 is free again....
- part18.md:241: The loop with the stated hit latency Run the loop example again with the stated latencies taken at their word. Iteration 2's LD , a hit, takes 1 clock cycle, and so does iteration 3's LD ....
- part18.md:493: A fault in the loop In the loop example, suppose iteration 2's LD (address 72) raises an exception when it completes in cycle 10. Use the state of slide 71. Iteration 1's LD wrote in cycle 10....

Best unmarked candidates:

- part18.md:13 (0.34, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.27, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-72: Loop Example Cycle 11

Preview: [../../web-content/slides/L37-72.webp](../../web-content/slides/L37-72.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 11
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
3 Mult1 Yes Multd M[80] R(F2) SUBI R1 R1 #8
4 Mult2 Yes Multd M[72] R(F2) BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
11 64 Fu Load3 Mult2
Next load in sequence
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:150: Cycle 11. Load2 writes M 72 ; Mult2 copies it into Vj and starts with Time 4. Mult1 counts down to 3. The slide's remark is "Next load in sequence": iteration 3's LD issues with address 0 + 64 =...

Best unmarked candidates:

- part18.md:138 (0.67, Cycles 9 to 11: The Loads Return): That 10 does not follow from the slides' own numbers. Slide 60 says the second load is a hit and takes 1 clock. It...
- part18.md:224 (0.60, Cycles 17 to 20: The Stores and the...): Check. The two multiplies can be checked by a second route, the Time column of the slides. Mult1 shows Time 4 in...

### L37-73: Loop Example Cycle 12

Preview: [../../web-content/slides/L37-73.webp](../../web-content/slides/L37-73.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 12
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
2 Mult1 Yes Multd M[80] R(F2) SUBI R1 R1 #8
3 Mult2 Yes Multd M[72] R(F2) BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
12 64 Fu Load3 Mult2
Why not issue third multiply?
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:158: Now issue stops for four cycles, although no instruction waits for a register. The reason is a full set of stations.
- part18.md:312: A third multiply station Keep every cycle of iterations 1 and 2 as the slides show them. The loads write in 10 and 11, the multiplies in 15 and 16, and the stores in 19 and 20. Iteration 3's LD...

Best unmarked candidates:

- part18.md:13 (0.34, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.27, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-74: Loop Example Cycle 13

Preview: [../../web-content/slides/L37-74.webp](../../web-content/slides/L37-74.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 13
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
1 Mult1 Yes Multd M[80] R(F2) SUBI R1 R1 #8
2 Mult2 Yes Multd M[72] R(F2) BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
13 64 Fu Load3 Mult2
Why not issue third store?
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:164: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 13 none: MULTD still waits none none Load3 Mult2 64 Rule 1: no free multiply station. Times: Mult1 1, Mult2...

Best unmarked candidates:

- part18.md:13 (0.33, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.27, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-75: Loop Example Cycle 14

Preview: [../../web-content/slides/L37-75.webp](../../web-content/slides/L37-75.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 14
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 Mult1
2 MULTD F4 F0 F2 7 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
0 Mult1 Yes Multd M[80] R(F2) SUBI R1 R1 #8
1 Mult2 Yes Multd M[72] R(F2) BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
14 64 Fu Load3 Mult2
Mult1 completing. Who is waiting?
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:164: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 13 none: MULTD still waits none none Load3 Mult2 64 Rule 1: no free multiply station. Times: Mult1 1, Mult2...

Best unmarked candidates:

- part18.md:13 (0.32, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.28, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-76: Loop Example Cycle 15

Preview: [../../web-content/slides/L37-76.webp](../../web-content/slides/L37-76.webp). Content words: 67. Flags: check.

```text
Loop Example Cycle 15
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 [80]*F2
2 MULTD F4 F0 F2 7 15 Store2 Yes 72 Mult2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 No SUBI R1 R1 #8
0 Mult2 Yes Multd M[72] R(F2) BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
15 64 Fu Load3 Mult2
Mult2 completing. Who is waiting?
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:164: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 13 none: MULTD still waits none none Load3 Mult2 64 Rule 1: no free multiply station. Times: Mult1 1, Mult2...

Best unmarked candidates:

- part18.md:224 (0.59, Cycles 17 to 20: The Stores and the...): Check. The two multiplies can be checked by a second route, the Time column of the slides. Mult1 shows Time 4 in...
- part18.md:13 (0.33, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop

### L37-77: Loop Example Cycle 16

Preview: [../../web-content/slides/L37-77.webp](../../web-content/slides/L37-77.webp). Content words: 66. Flags: check.

```text
Loop Example Cycle 16
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 [80]*F2
2 MULTD F4 F0 F2 7 15 16 Store2 Yes 72 [72]*F2
2 SD F4 0 R1 8 Store3 No
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
4 Mult1 Yes Multd R(F2) Load3 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
16 64 Fu Load3 Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:164: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 13 none: MULTD still waits none none Load3 Mult2 64 Rule 1: no free multiply station. Times: Mult1 1, Mult2...

Best unmarked candidates:

- part18.md:13 (0.36, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:211 (0.32, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-78: Loop Example Cycle 17

Preview: [../../web-content/slides/L37-78.webp](../../web-content/slides/L37-78.webp). Content words: 67. Flags: check.

```text
Loop Example Cycle 17
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 [80]*F2
2 MULTD F4 F0 F2 7 15 16 Store2 Yes 72 [72]*F2
2 SD F4 0 R1 8 Store3 Yes 64 Mult1
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load3 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
17 64 Fu Load3 Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:193: The last four cycles finish both iterations' stores, and issue moves on to iteration 4.

Best unmarked candidates:

- part18.md:181 (0.58, Cycles 12 to 16: Stalls at Issue and...): Slide 77 also prints 4 in Mult1's Time column, although Mult1 still waits for Load3. By rule 4 a station counts down...
- part18.md:211 (0.39, Cycles 17 to 20: The Stores and the...): Iteration Instruction Issue Exec Comp Write Result :-: :- :-: :-: :-: 1 LD F0 0 R1 1 9 10 1 MULTD F4 F0 F2 2 14 15 1...

### L37-79: Loop Example Cycle 18

Preview: [../../web-content/slides/L37-79.webp](../../web-content/slides/L37-79.webp). Content words: 67. Flags: check.

```text
Loop Example Cycle 18
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 18 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 Yes 80 [80]*F2
2 MULTD F4 F0 F2 7 15 16 Store2 Yes 72 [72]*F2
2 SD F4 0 R1 8 Store3 Yes 64 Mult1
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load3 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
18 64 Fu Load3 Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:201: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 18 SUBI dispatched iteration 1 SD (Store1): 15 + 3 = 18 none Load3 Mult1 64 Rule 4: its data arrived in...

Best unmarked candidates:

- part18.md:199 (0.55, Cycles 17 to 20: The Stores and the...): Slides 79 to 81 finish the two stores. Each store started when its product arrived (rule 4).
- part18.md:13 (0.33, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop

### L37-80: Loop Example Cycle 19

Preview: [../../web-content/slides/L37-80.webp](../../web-content/slides/L37-80.webp). Content words: 68. Flags: check.

```text
Loop Example Cycle 19
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 No
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 18 19 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 No
2 MULTD F4 F0 F2 7 15 16 Store2 Yes 72 [72]*F2
2 SD F4 0 R1 8 19 Store3 Yes 64 Mult1
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load3 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
19 56 Fu Load3 Mult1
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:201: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 18 SUBI dispatched iteration 1 SD (Store1): 15 + 3 = 18 none Load3 Mult1 64 Rule 4: its data arrived in...

Best unmarked candidates:

- part18.md:13 (0.33, The Loop and Its Assumptions): text Loop: LD F0 0 R1 MULTD F4 F0 F2 SD F4 0 R1 SUBI R1 R1 8 BNEZ R1 Loop
- part18.md:23 (0.20, The Loop and Its Assumptions): Line What it does Why it is there :- :- :- LD F0 0 R1 Loads the 8-byte word at address 0 plus R1 into F0 . Brings in...

### L37-81: Loop Example Cycle 20

Preview: [../../web-content/slides/L37-81.webp](../../web-content/slides/L37-81.webp). Content words: 74.

```text
Loop Example Cycle 20
Instruction status: Exec Write
ITER Instruction j k Issue CompResult Busy Addr Fu
1 LD F0 0 R1 1 9 10 Load1 Yes 56
1 MULTD F4 F0 F2 2 14 15 Load2 No
1 SD F4 0 R1 3 18 19 Load3 Yes 64
2 LD F0 0 R1 6 10 11 Store1 No
2 MULTD F4 F0 F2 7 15 16 Store2 No
2 SD F4 0 R1 8 19 20 Store3 Yes 64 Mult1
Reservation Stations: S1 S2 RS
Time Name Busy Op Vj Vk Qj Qk Code:
Add1 No LD F0 0 R1
Add2 No MULTD F4 F0 F2
Add3 No SD F4 0 R1
Mult1 Yes Multd R(F2) Load3 SUBI R1 R1 #8
Mult2 No BNEZ R1 Loop
Register result status
Clock R1 F0 F2 F4 F6 F8 F10 F12 ... F30
20 56 Fu Load1 Mult1
Once again: In-order issue, out-of-order execution and
out-of-order completion.
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:201: Cycle Issued Completes Written (CDB or memory) F0 F4 R1 Why :-: :- :- :- :-: :-: :-: :- 18 SUBI dispatched iteration 1 SD (Store1): 15 + 3 = 18 none Load3 Mult1 64 Rule 4: its data arrived in...

Best unmarked candidates:

- part18.md:322 (0.65, Cycles 17 to 20: The Stores and the...): Given. Item Value :- :- Multiply stations Mult1, Mult2, Mult3 Mult1 busy until it writes cycle 15 Mult2 busy until...
- part18.md:314 (0.63, Cycles 17 to 20: The Stores and the...): A third multiply station Keep every cycle of iterations 1 and 2 as the slides show them. The loads write in 10 and...

### L37-82: Why can Tomasulo overlap iterations of

Preview: [../../web-content/slides/L37-82.webp](../../web-content/slides/L37-82.webp). Content words: 32.

```text
Why can Tomasulo overlap iterations of
loops?
Register renaming
- Multiple iterations use different physical destinations for registers
(dynamic loop unrolling).
Reservation stations
- Also buffer old values of registers - totally avoiding the WAR stall.
Other perspective: Tomasulo building data flow dependency
graph on the fly.
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:369: The trace showed iteration 2 starting before iteration 1's load had returned, with the same register names. Slide 82 asks why that is possible, and gives three answers.

Best unmarked candidates:

- part18.md:599 (0.58, Tomasulo in Summary): - It prevents registers from being the bottleneck. The 360/91 computer, for which Tomasulo designed the scheme, had...
- part18.md:391 (0.23, Why Tomasulo Overlaps Loop Iterations): Slide 83 names two major advantages of Tomasulo's scheme.

### L37-83: Tomasulo's scheme offers 2 major advantages

Preview: [../../web-content/slides/L37-83.webp](../../web-content/slides/L37-83.webp). Content words: 43.

```text
Tomasulo's scheme offers 2 major advantages
1. The distribution of the hazard detection logic
- Distributed reservation stations (RS) and the use of the CDB.
- If multiple instructions waiting on single result, & each
instruction has other operand, then instructions can be released
simultaneously by broadcast of the result on the CDB.
- If a centralized register file were used, the units would have to
read their results from the registers when register buses are
available.
2. The elimination of stalls for WAW and WAR hazards
- By renaming registers using the RS and by the process of storing
operands in to the RS as soon as they are available.
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:389: Slide 83 names two major advantages of Tomasulo's scheme.

Best unmarked candidates:

- part18.md:595 (0.07, Tomasulo in Summary): Slide 87 gathers what Tomasulo's scheme buys, and every point can be seen in the loop just traced.
- part17.md:127 (0.06, The Tomasulo Organisation): - Reservation stations. Control and buffers sit with the functional units. A functional unit (FU) is the hardware...

### L37-84: What about Precise Interrupts?

Preview: [../../web-content/slides/L37-84.webp](../../web-content/slides/L37-84.webp). Content words: 19.

```text
What about Precise Interrupts?
Tomasulo had:
In-order issue, out-of-order execution, and out-of-order
completion
Need to "fix" the out-of-order completion aspect so that we
can find precise breakpoint in instruction stream.
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:419: The loop finished instructions out of order. That is fine while every instruction succeeds. This section asks what happens when one of them cannot finish, and what the machine must guarantee then.

Best unmarked candidates:

- part18.md:537 (0.77, Precise Interrupts and Speculation): l37c-inorder-commit In-order issue, out-of-order execution and completion, and in-order commit, drawn for the six...
- part18.md:535 (0.24, Precise Interrupts and Speculation): shows the three orders an instruction passes through.

### L37-85: Precise Interrupts

Preview: [../../web-content/slides/L37-85.webp](../../web-content/slides/L37-85.webp). Content words: 48.

```text
Precise Interrupts
A precise interrupt/exception means that when an interrupt occurs,
the processor guarantees:
- All instructions before the faulting instruction (in program order) have
completed and updated the architectural state.
- The faulting instruction has not changed the state (you know exactly
which instruction caused the exception).
- No later instructions have executed or changed the state.
- The machine can restart execution from the faulting instruction after the
interrupt is handled.
This gives the illusion that instructions always execute sequentially,
even though the CPU may internally run them out-of-order.
85
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:431: Slide 85 states exactly what "precise" means. It uses the architectural state : the registers and memory that the program itself can see. A station's contents or a buffer's tag are not part of it.

Best unmarked candidates:

- part18.md:643 (0.35, Quick Revision: The Tomasulo Loop...): Precise interrupts 1. Every earlier instruction has ==completed and updated the state==. Four conditions 2. The...
- part18.md:421 (0.32, Precise Interrupts): The loop finished instructions out of order. That is fine while every instruction succeeds. This section asks what...

### L37-86: Relationship between precise interrupts

Preview: [../../web-content/slides/L37-86.webp](../../web-content/slides/L37-86.webp). Content words: 35.

```text
Relationship between precise interrupts
and Speculation
Speculation is a form of guessing.
Important for branch prediction:
- Need to "take our best shot" at predicting branch direction.
If we speculate and are wrong, need to back up and restart
execution to point at which we predicted incorrectly.
- This is exactly same as precise exceptions!
Technique for both precise interrupts/exceptions and
speculation: in-order completion or commit
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:525: The same difficulty comes back from a second direction: guessing. This section shows that a wrong guess and an exception need one and the same repair.

Best unmarked candidates:

- part18.md:435 (0.17, The Four Conditions): A precise interrupt (or precise exception) is one at which the processor guarantees four things. The instruction...
- part18.md:421 (0.16, Precise Interrupts): The loop finished instructions out of order. That is fine while every instruction succeeds. This section asks what...

### L37-87: Summary

Preview: [../../web-content/slides/L37-87.webp](../../web-content/slides/L37-87.webp). Content words: 55.

```text
Summary
Reservations stations: implicit register renaming to larger set of registers +
buffering source operands
- Prevents registers as bottleneck
- Avoids WAR, WAW hazards
- Allows loop unrolling in HW
Not limited to basic blocks
Today, helps cache misses as well
- Don't stall for L1 Data cache miss
Lasting Contributions
- Dynamic scheduling
- Register renaming
360/91 descendants are Pentium III; PowerPC 604; MIPS R10000; HP-PA
8000; Alpha 21264
BITS Pilani, Pilani Campus
```

Mapped to:

- part18.md:593: Slide 87 gathers what Tomasulo's scheme buys, and every point can be seen in the loop just traced.

Best unmarked candidates:

- part17.md:746 (0.18, Tomasulo in Summary): The example showed the machine at work. Slide 58 names the two ideas behind it, and slide 59 lists what it costs.
- part17.md:752 (0.13, Tags and the CDB as Forwarding): - A tag is a name. The slide calls tags "names for an extended set of virtual registers used for renaming". There is...

### L37-88: Thank You!

Preview: [../../web-content/slides/L37-88.webp](../../web-content/slides/L37-88.webp). Content words: 9. Flags: skipped.

```text
Thank You!
88
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part17.md:114 (0.01, Where It Came From): Tomasulo's algorithm was designed for the FP unit of the IBM (International Business Machines) 360/91, a 1966...
- part17.md:121 (0.01, Where It Came From): The slide asks why a 1966 computer is worth studying. Its answer: "The descendants of this have flourished", for...

### L42-1: Adv. Computer Architecture (CS

Preview: [../../web-content/slides/L42-1.webp](../../web-content/slides/L42-1.webp). Content words: 14. Flags: check.

```text
Adv. Computer Architecture (CS
G524)
BITS Pilani Virendra S Shekhawat
Pilani Campus
Department of Computer Science and Information Systems
```

Mapped to:

- part19.md:1: Tomasulo's algorithm lets instructions run out of order, but it still stops at a branch whose outcome is not known yet. The instructions after the branch can be fetched and issued, but none of...

Best unmarked candidates:

- part19.md:566 (0.00, Four Ways to Issue More per Cycle): Approach What it does (slide 22) Slide 22's examples :- :- :- Vector processing codes independent loops explicitly...
- part19.md:183 (0.00, The Listing): The snapshot slides write the same instructions in the usual form, such as LD F0,10(R2) . LD , ADDD , DIVD and SD...

### L42-2: Outline

Preview: [../../web-content/slides/L42-2.webp](../../web-content/slides/L42-2.webp). Content words: 22.

```text
Outline
Speculation
Speculative Tomasulo Example
Memory Aliases
Exceptions
VLIW
Increasing instruction bandwidth
Register Renaming vs. Reorder Buffer
Value Prediction
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:7: Slide 2 lists eight topics, and five of them have slides in this deck. This chapter follows those five in order: speculation, the speculative Tomasulo example, memory aliases (the memory hazards...

Best unmarked candidates:

- part19.md:153 (0.05, The Four Steps of Speculative Tomasulo): l42-four-steps The four steps of speculative Tomasulo (slide 9) as a flow, with the condition for each step and the...
- part19.md:775 (0.05, Quick Revision: Speculation and...): Term Also written as Defined at Card text :- :- :- :- hardware speculation speculating l42-speculation Guessing a...

### L42-3: Speculation for greater ILP

Preview: [../../web-content/slides/L42-3.webp](../../web-content/slides/L42-3.webp). Content words: 36.

```text
Speculation for greater ILP
Greater ILP: Overcome control dependence by
hardware speculating on outcome of branches and
executing program as if guesses were correct
- Speculation ⇒ fetch, issue, and execute instructions as if branch
predictions were always correct
- Dynamic scheduling ⇒ only fetches and issues instructions
Essentially a data flow execution model: Operations
execute as soon as their operands are available
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:11: Think of a branch that waits for a slow result. In this chapter's example, the branch BNEZ F2,Exit needs F2 from a divide, and a divide took 40 cycles in the Lecture 37 example. The Tomasulo...

Best unmarked candidates:

- part19.md:775 (0.14, Quick Revision: Speculation and...): Term Also written as Defined at Card text :- :- :- :- hardware speculation speculating l42-speculation Guessing a...
- part19.md:40 (0.08, Hardware Speculation): l42-speculation-components The three parts of hardware speculation (slide 4): the branch predictor chooses the path,...

### L42-4: Speculation for greater ILP

Preview: [../../web-content/slides/L42-4.webp](../../web-content/slides/L42-4.webp). Content words: 34. Flags: check.

```text
Speculation for greater ILP
Three components of HW-based speculation:
1. Dynamic branch prediction to choose which instructions to
execute
2. Speculation to allow execution of instructions before control
dependences are resolved
Ability to undo effects of incorrectly speculated sequence
3. Dynamic scheduling to deal with scheduling of different
combinations of basic blocks
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:28: Slide 4 names the three parts that hardware speculation is built from. Each part answers a different question, and two of them were taught earlier on this page.

Best unmarked candidates:

- part19.md:739 (0.11, Quick Revision: Speculation and...): Speculation - Three parts: ==dynamic branch prediction== chooses the path, ==speculation== runs it and can undo it,...
- part19.md:21 (0.09, Hardware Speculation): Machine What it does with the instructions after a branch it has predicted :- :- with speculation fetches, issues...

### L42-5: Adding Speculation to Tomasulo

Preview: [../../web-content/slides/L42-5.webp](../../web-content/slides/L42-5.webp). Content words: 37. Flags: check.

```text
Adding Speculation to Tomasulo
Must separate execution from allowing instruction to finish
or "commit"
This additional step called instruction commit
When an instruction is no longer speculative, allow it to
update the register file or memory
Requires additional set of buffers to hold results of
instructions that have finished execution but have not
committed
This reorder buffer (ROB) is also used to pass results among
instructions that may be speculated
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:50: In the Tomasulo machine of Lecture 37, an instruction that finishes writes its result straight into the register file. With speculation that is a problem. Suppose ADDD F0,F4,F6 , which comes after...

Best unmarked candidates:

- part19.md:775 (0.60, Quick Revision: Speculation and...): Term Also written as Defined at Card text :- :- :- :- hardware speculation speculating l42-speculation Guessing a...
- part19.md:64 (0.54, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...

### L42-6: Reorder Buffer (ROB)

Preview: [../../web-content/slides/L42-6.webp](../../web-content/slides/L42-6.webp). Content words: 41.

```text
Reorder Buffer (ROB)
In Tomasulo's algorithm, once an instruction writes its result,
any subsequently issued instructions will find result in the
register file
With speculation, the register file is not updated until the
instruction commits
- We know definitively that the instruction should execute
Thus, the ROB supplies operands in interval between
completion of instruction execution and instruction commit
- ROB is a source of operands for instructions, just as reservation stations (RS)
provide operands in Tomasulo's algorithm
- ROB extends architectured registers like RS
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:62: The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results wait, and who hands operands to the instructions that need them.

Best unmarked candidates:

- part19.md:116 (0.21, How the Reorder Buffer Works): l42-tomasulo-rob Tomasulo's machine with a reorder buffer (slides 8 and 11): instructions enter the reorder buffer...
- part19.md:109 (0.20, How the Reorder Buffer Works): 1. It holds instructions in first in, first out (FIFO) order, exactly as issued. So the oldest instruction leaves...

### L42-7: Reorder Buffer Entry

Preview: [../../web-content/slides/L42-7.webp](../../web-content/slides/L42-7.webp). Content words: 32.

```text
Reorder Buffer Entry
Each entry in the ROB contains four fields:
1. Instruction type
A branch (has no destination result), a store (has a memory address destination),
or a register operation (ALU operation or load, which has register destinations)
2. Destination
Register number (for loads and ALU operations) or memory address (for stores)
where the instruction result should be written
3. Value
Value of instruction result until the instruction commits
4. Ready
Indicates that instruction has completed execution, and the value is ready
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:82: Each instruction gets one entry in the reorder buffer when it issues. The entry must say what kind of instruction it is, where its result goes, what the result is, and whether the result is ready...

Best unmarked candidates:

- part19.md:424 (0.57, Recovering from a Mispredicted Branch): Given. Entries ROB1 to ROB7 of the example, all done. ROB2 holds the sum s for F10 . ROB7 is a store with value M 10...
- part19.md:253 (0.55, Snapshots One to Eight): - Fourth snapshot. Register F0 now has two pending writers, ROB1 and ROB6. The first add, issued before ROB6, names...

### L42-8: Reorder Buffer operation

Preview: [../../web-content/slides/L42-8.webp](../../web-content/slides/L42-8.webp). Content words: 45.

```text
Reorder Buffer operation
Holds instructions in FIFO order, exactly as issued
When instructions complete, results placed into ROB
- Supplies operands to other instruction between execution
complete & commit ⇒ more registers like RS
- Tag results with ROB buffer number instead of reservation station
Instructions commit ⇒values at head of ROB placed in
registers Reorder
Buffer
As a result, easy to undo FP
Op
speculated instructions Queue FP Regs
on mispredicted branchesCommit path
or on exceptions
Res Stations Res Stations
FP Adder FP Adder
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:105: The reorder buffer must let instructions finish in any order but commit in program order. Slide 8 says how it does that in four points.

Best unmarked candidates:

- part19.md:72 (0.20, Why a Reorder Buffer): The architectural registers are the registers the instructions name, such as F0 to F30 . The slide writes that the...
- part19.md:70 (0.18, Why a Reorder Buffer): This leaves a gap. Between the end of an instruction's execution and its commit, its result exists but is not in the...

### L42-9: Recall: 4 Steps of Speculative Tomasulo

Preview: [../../web-content/slides/L42-9.webp](../../web-content/slides/L42-9.webp). Content words: 60.

```text
Recall: 4 Steps of Speculative Tomasulo
Algorithm
1.Issue-get instruction from FP Op Queue
If reservation station and reorder buffer slot free, issue instruction & send operands &
reorder buffer no. for destination (this stage sometimes called "dispatch")
2.Execution-operate on operands (EX)
When both operands ready then execute; if not ready, watch CDB for result; when
both in reservation station, execute; checks RAW
3.Write result-finish execution (WB)
Write on Common Data Bus to all awaiting FUs
& reorder buffer; mark reservation station available.
4.Commit-update register with reorder result
(sometimes called "graduation")
When instruction at head of reorder buffer & result present, update register with
result (or store to memory) and remove instruction from reorder buffer.
Mis-predicted branch flushes reorder buffer
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:128: With a reorder buffer, each instruction passes through four steps instead of the three steps of Lecture 37 . The first three are the old steps with small changes. The fourth step, commit, is new.

Best unmarked candidates:

- part19.md:775 (0.58, Quick Revision: Speculation and...): Term Also written as Defined at Card text :- :- :- :- hardware speculation speculating l42-speculation Guessing a...
- part19.md:424 (0.53, Recovering from a Mispredicted Branch): Given. Entries ROB1 to ROB7 of the example, all done. ROB2 holds the sum s for F10 . ROB7 is a store with value M 10...

### L42-10: Speculative Tomasulo Example

Preview: [../../web-content/slides/L42-10.webp](../../web-content/slides/L42-10.webp). Content words: 21.

```text
Speculative Tomasulo Example
LD F0 10 R2
ADDD F10 F4 F0
DIVD F2 F10 F6
BNEZ F2 Exit
LD F4 0 R3
ADDD F0 F4 F9
SD F4 0 R3
…
Exit:
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:163: The slides now run one short program through the machine, snapshot by snapshot. The program has a branch in the middle, so it shows instructions from after the branch executing before the branch...

Best unmarked candidates:

- part19.md:132 (0.26, The Four Steps of Speculative Tomasulo): Take the first two instructions of the example. LD F0,10(R2) issues and gets reorder buffer entry ROB1. Then ADDD...
- part19.md:153 (0.24, The Four Steps of Speculative Tomasulo): l42-four-steps The four steps of speculative Tomasulo (slide 9) as a flow, with the condition for each step and the...

### L42-11: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-11.webp](../../web-content/slides/L42-11.webp). Content words: 30. Flags: check.

```text
Tomasulo With Reorder buffer:
Done?
FP Op ROB7 Newest
Queue ROB6
ROB5
Reorder Buffer ROB4
ROB3
ROB2 Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
Memory
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:209: The eight slides 11 to 18 show the machine after one or more events each. They print no cycle numbers, so these notes call them the first to the eighth snapshot.

Best unmarked candidates:

- part19.md:124 (0.72, How the Reorder Buffer Works): Slide 8's small drawing labels both floating point (FP) units "FP Adder". Slides 11 to 18 draw the same machine with...
- part19.md:240 (0.60, Snapshots One to Eight): Snapshot Event Reorder buffer after it Stations and load buffers after it :- :- :- :- 1 ( Slide 11 ) LD F0,10(R2)...

### L42-12: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-12.webp](../../web-content/slides/L42-12.webp). Content words: 33. Flags: check.

```text
Tomasulo With Reorder buffer:
Done?
FP Op ROB7 Newest
Queue ROB6
ROB5
Reorder Buffer ROB4
ROB3
F10 ADDD F10,F4,F0 N ROB2 Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:232: In the second snapshot ( Slide 12 ), ADDD F10,F4,F0 has issued into ROB2, destination F10 , Done N. Its add station reads 2 ADDD R(F4),ROB1 . Register F4 held a final value, so the station copied...

Best unmarked candidates:

- part19.md:240 (0.65, Snapshots One to Eight): Snapshot Event Reorder buffer after it Stations and load buffers after it :- :- :- :- 1 ( Slide 11 ) LD F0,10(R2)...
- part19.md:64 (0.22, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...

### L42-13: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-13.webp](../../web-content/slides/L42-13.webp). Content words: 36.

```text
Tomasulo With Reorder buffer:
Done?
FP Op ROB7 Newest
Queue ROB6
ROB5
Reorder Buffer F2 DIVD F2,F10,F6 N
ROB4
ROB3
F10 ADDD F10,F4,F0 N ROB2 Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:

Best unmarked candidates:

- part19.md:64 (0.22, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...
- part19.md:120 (0.21, How the Reorder Buffer Works): Start at the floating point instruction queue at the top left: each instruction goes both to a free reorder buffer...

### L42-14: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-14.webp](../../web-content/slides/L42-14.webp). Content words: 38.

```text
Tomasulo With Reorder buffer:
Done?
FP Op ROB7 Newest
Queue F0 ADDD F0,F4,F6 N ROB6
F4 LD F4,0(R3) N ROB5
Reorder Buffer --
F2
BNEZ F2,<…>
DIVD F2,F10,F6
N
N
ROB4
ROB3
F10 ADDD F10,F4,F0 N ROB2 Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
6 ADDD ROB5, R(F6) 3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations 5 0+R3
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:

Best unmarked candidates:

- part19.md:195 (0.57, The Listing): Slide 10 writes the sixth instruction as ADDD F0 F4 F9 . Every snapshot that shows it (slides 14 to 18) writes ADDD...
- part19.md:171 (0.21, The Listing): text LD F0 10 R2 ADDD F10 F4 F0 DIVD F2 F10 F6 BNEZ F2 Exit LD F4 0 R3 ADDD F0 F4 F9 SD F4 0 R3 ... Exit:

### L42-15: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-15.webp](../../web-content/slides/L42-15.webp). Content words: 39.

```text
Tomasulo With Reorder buffer:
Done?
FP Op -- ROB5 ST 0(R3),F4 N ROB7 Newest
Queue F0 ADDD F0,F4,F6 N ROB6
F4 LD F4,0(R3) N ROB5
Reorder Buffer --
F2
BNEZ F2,<…> N ROB4
DIVD F2,F10,F6 N ROB3
F10 ADDD F10,F4,F0 N ROB2
Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
6 ADDD ROB5, R(F6) 3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations 5 0+R3
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:

Best unmarked candidates:

- part19.md:64 (0.21, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...
- part19.md:171 (0.21, The Listing): text LD F0 10 R2 ADDD F10 F4 F0 DIVD F2 F10 F6 BNEZ F2 Exit LD F4 0 R3 ADDD F0 F4 F9 SD F4 0 R3 ... Exit:

### L42-16: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-16.webp](../../web-content/slides/L42-16.webp). Content words: 39.

```text
Tomasulo With Reorder buffer:
Done?
FP Op -- M[10] ST 0(R3),F4 Y ROB7 Newest
Queue F0 ADDD F0,F4,F6 N ROB6
F4 M[10] LD F4,0(R3) Y ROB5
Reorder Buffer --
F2
BNEZ F2,<…> N ROB4
DIVD F2,F10,F6 N ROB3
F10 ADDD F10,F4,F0 N ROB2
Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
6 ADDD M[10],R(F6) 3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:

Best unmarked candidates:

- part19.md:352 (0.23, Cycle Numbers for the Snapshots (an...): Given. The state after the eighth snapshot: Entry Destination Value Instruction Done :- :- :- :- :- ROB1 (head) F0...
- part19.md:64 (0.21, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...

### L42-17: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-17.webp](../../web-content/slides/L42-17.webp). Content words: 41.

```text
Tomasulo With Reorder buffer:
Done?
FP Op -- M[10] ST 0(R3),F4 Y ROB7 Newest
Queue F0 <val2> ADDD F0,F4,F6 Ex ROB6
F4 M[10] LD F4,0(R3) Y ROB5
Reorder Buffer --
F2
BNEZ F2,<…> N ROB4
DIVD F2,F10,F6 N ROB3
F10 ADDD F10,F4,F0 N ROB2
Oldest
F0 LD F0,10(R2) N ROB1
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:

Best unmarked candidates:

- part19.md:352 (0.24, Cycle Numbers for the Snapshots (an...): Given. The state after the eighth snapshot: Entry Destination Value Instruction Done :- :- :- :- :- ROB1 (head) F0...
- part19.md:64 (0.21, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...

### L42-18: Tomasulo With Reorder buffer:

Preview: [../../web-content/slides/L42-18.webp](../../web-content/slides/L42-18.webp). Content words: 43.

```text
Tomasulo With Reorder buffer:
Done?
FP Op -- M[10] ST 0(R3),F4 Y ROB7 Newest
Queue F0 <val2> ADDD F0,F4,F6 Ex ROB6
F4 M[10] LD F4,0(R3) Y ROB5
Reorder Buffer --
F2
BNEZ F2,<…> N ROB4
DIVD F2,F10,F6 N ROB3
F10 ADDD F10,F4,F0 N ROB2
Oldest
What about memory F0 LD F0,10(R2) N ROB1
hazards???
Registers To
Memory
Dest from
Dest
2 ADDD R(F4),ROB1 Memory
3 DIVD ROB2,R(F6)
Dest
Reservation 1 10+R2
Stations
FP adders FP multipliers
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:236: The whole walk, one row per snapshot:
- part19.md:346: The head finally finishes Start from the state after the eighth snapshot of the speculative example. Then two events happen, one after the other. First, LD F0,10(R2) (ROB1) writes its result on...

Best unmarked candidates:

- part19.md:64 (0.21, The Reorder Buffer): The reorder buffer is the new structure that slide 5 adds to Tomasulo's machine. It changes where finished results...
- part19.md:171 (0.20, The Listing): text LD F0 10 R2 ADDD F10 F4 F0 DIVD F2 F10 F6 BNEZ F2 Exit LD F4 0 R3 ADDD F0 F4 F9 SD F4 0 R3 ... Exit:

### L42-19: Notes

Preview: [../../web-content/slides/L42-19.webp](../../web-content/slides/L42-19.webp). Content words: 28.

```text
Notes
If a branch is mispredicted, recovery is done by flushing the ROB
of all entries that appear after the mispredicted branch
- Entries before the branch are allowed to continue
- Restart the fetch at the correct branch successor
When an instruction commits or is flushed from the ROB then
the corresponding slots become available for subsequent
instructions
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:388: The reorder buffer has one rule: results leave only from the head, in program order. This section shows that one rule handling three surprises: a wrong branch guess, a load and a store that touch...
- part19.md:414: What commit does for each kind of entry Take the reorder buffer of the speculative example once all seven entries are done. For each of these, say what changes in the registers, in memory and in...

Best unmarked candidates:

- part19.md:745 (0.09, Quick Revision: Speculation and...): The reorder buffer Field Holds Where :- :- :- instruction type ==branch, store or register operation== Entry...
- part19.md:153 (0.03, The Four Steps of Speculative Tomasulo): l42-four-steps The four steps of speculative Tomasulo (slide 9) as a flow, with the condition for each step and the...

### L42-20: Avoiding Memory Hazards

Preview: [../../web-content/slides/L42-20.webp](../../web-content/slides/L42-20.webp). Content words: 54.

```text
Avoiding Memory Hazards
WAW and WAR hazards through memory are eliminated with
speculation because actual updating of memory occurs in order,
- When a store is at head of the ROB, and hence, no earlier loads or stores can
still be pending
RAW hazards through memory are maintained by two restrictions:
1. Not allowing a load to initiate the second step of its execution if any active ROB
entry occupied by a store has a Destination field that matches the value of the
Address field of the load, and
2. Maintaining the program order for the computation of an effective address of a
load with respect to all earlier stores.
These restrictions ensure that any load that accesses a memory
location written to by an earlier store cannot perform the memory
access until the store has written the data
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:445: The eighth snapshot asks a question: "What about memory hazards???". Registers are protected by the reorder buffer, but loads and stores also touch memory. Can a speculated store update memory out...
- part19.md:460: May the load read memory? The reorder buffer holds a store ST 0(R3),F4 with R3 = 100, issued before a load LD F8,0(R5) . The load is ready to access memory. For each case, say whether it may, and...

Best unmarked candidates:

- part19.md:9 (0.52, ): Slide 2 lists eight topics, and five of them have slides in this deck. This chapter follows those five in order:...
- part19.md:758 (0.12, Quick Revision: Speculation and...): Memory and exceptions - WAW and WAR through memory vanish because a store writes memory only at the ==head== of the...

### L42-21: Exceptions and Interrupts

Preview: [../../web-content/slides/L42-21.webp](../../web-content/slides/L42-21.webp). Content words: 37.

```text
Exceptions and Interrupts
Technique for both precise interrupts/exceptions and speculation:
in-order completion and in-order commit
- If we speculate and are wrong, need to back up and restart execution to
point at which we predicted incorrectly
- This is exactly same as need to do with precise exceptions
Exceptions are handled by not recognizing the exception until
instruction that caused it is ready to commit in ROB
- If a speculated instruction raises an exception, the exception is recorded in
the ROB
- This is why reorder buffers are used in all new processors
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:488: An exception, such as a divide by zero, stops the normal run of a program. If a speculated instruction raises one, and the branch before it turns out mispredicted, the exception should never have...
- part19.md:501: What a write at once would break Take the machine of Lecture 37, where Write Result writes the register file at once, and suppose it also ran past BNEZ as the snapshots do. So ADDD F0,F4,F6 ,...

Best unmarked candidates:

- part19.md:253 (0.51, Snapshots One to Eight): - Fourth snapshot. Register F0 now has two pending writers, ROB1 and ROB6. The first add, issued before ROB6, names...
- part19.md:758 (0.07, Quick Revision: Speculation and...): Memory and exceptions - WAW and WAR through memory vanish because a store writes memory only at the ==head== of the...

### L42-22: Getting CPI < 1:

Preview: [../../web-content/slides/L42-22.webp](../../web-content/slides/L42-22.webp). Content words: 60.

```text
Getting CPI < 1:
Issuing Multiple Instructions (Ops)/Cycle
Vector Processing: Explicit coding of independent loops as
operations on large vectors of numbers
- Multimedia instructions being added to many processors
Superscalar: Varying no. instructions/cycle (1 to 8), scheduled
by compiler or by HW (Tomasulo)
- IBM PowerPC, Sun UltraSparc, DEC Alpha, Pentium 4
(Very) Long Instruction Words (V)LIW:
Fixed number of instructions (4-16) scheduled by the compiler;
put ops into wide templates
- Intel Architecture-64 (IA-64) 64-bit address
Parallel processing:
- Intel Core 2 Duo
∗ Anticipated success of multiple instructions lead to
Instructions Per Clock cycle (IPC) vs. CPI
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:558: Every machine so far issues at most one instruction per clock cycle. Then even with no stall at all, a program of 100 instructions needs at least 100 cycles. So with one issue per cycle, clock...

Best unmarked candidates:

- part19.md:580 (0.21, Four Ways to Issue More per Cycle): Flavour Instructions issued per cycle Execution order Who schedules :- :- :- :- statically scheduled superscalar...
- part19.md:586 (0.17, Four Ways to Issue More per Cycle): A superscalar processor is one that issues a varying number of instructions per cycle. A VLIW processor issues a...

### L42-23: Getting CPI below 1

Preview: [../../web-content/slides/L42-23.webp](../../web-content/slides/L42-23.webp). Content words: 42.

```text
Getting CPI below 1
CPI ≥ 1 if issue only 1 instruction every clock cycle
Multiple-issue processors come in 3 flavors:
1. Statically-scheduled superscalar processors,
2. Dynamically-scheduled superscalar processors, and
3. VLIW (very long instruction word) processors
Two types of superscalar processors issue varying numbers of
instructions per clock
- Use in-order execution if they are statically scheduled, or
- Out-of-order execution if they are dynamically scheduled
VLIW processors, in contrast, issue a fixed number of instructions
formatted either as one large instruction or as a fixed instruction
packet with the parallelism among instructions explicitly indicated
by the instruction (Intel/HP Itanium)
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:576: Slide 23 restates the limit: CPI ≥ 1 if issue only 1 instruction every clock cycle . Multiple issue , issuing more than one instruction per cycle, comes in three flavours:

Best unmarked candidates:

- part19.md:703 (0.71, Scheduling for Static Dual Issue): Given. 6 operations, at most 2 independent ones per cycle, 3 cycles. (a) a VLIW machine with 4 slots per...
- part19.md:560 (0.34, Multiple Issue: Getting CPI below 1): Every machine so far issues at most one instruction per clock cycle. Then even with no stall at all, a program of...

### L42-24: Issuing Multiple Instructions/Cycle

Preview: [../../web-content/slides/L42-24.webp](../../web-content/slides/L42-24.webp). Content words: 27.

```text
Issuing Multiple Instructions/Cycle
Superscalar MIPS: 2 instructions, 1 FP & 1 anything (non FP
arithmetic op)
- Fetch 64-bits/clock cycle
- More ports for register files
Type PipeStages
Int. instruction IF ID EX MEM WB
FP instruction IF ID EX MEM WB
Int. instruction IF ID EX MEM WB
FP instruction IF ID EX MEM WB
Int. instruction IF ID EX MEM WB
FP instruction IF ID EX MEM WB
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:590: The simplest multiple issue machine starts two instructions per cycle. Slide 24 builds one from the five stage pipeline of the MIPS (Microprocessor without Interlocked Pipeline Stages) instruction...

Best unmarked candidates:

- part19.md:627 (0.52, Scheduling for Static Dual Issue): Slide 26 shows the datapath of a MIPS processor with static dual issue. Its pairing rule differs from slide 24. Each...
- part19.md:775 (0.08, Quick Revision: Speculation and...): Term Also written as Defined at Card text :- :- :- :- hardware speculation speculating l42-speculation Guessing a...

### L42-25: Scheduling Static Multiple Issue

Preview: [../../web-content/slides/L42-25.webp](../../web-content/slides/L42-25.webp). Content words: 25.

```text
Scheduling Static Multiple Issue
Compiler must remove some/all hazards
- Reorder instructions into issue packets
- No dependencies within a packet
- Possibly some dependencies between packets
Varies between ISAs; compiler must know!
- Pad with nop if necessary
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:613: In a statically scheduled machine the hardware does not reorder anything. So the compiler must choose which instructions go together. Slide 25 lists what it must do:
- part19.md:648: Packing a loop into dual-issue packets A MIPS machine issues packets of one ALU or branch instruction and one load or store, as on slide 26. A packet holds no dependence of any kind,...

Best unmarked candidates:

- part19.md:764 (0.17, Quick Revision: Speculation and...): Multiple issue Flavour Issued per cycle Execution Scheduled by :- :- :- :- static superscalar ==varying== ==in...
- part19.md:629 (0.16, Scheduling for Static Dual Issue): Reading the drawing, the second slot adds these parts:

### L42-26: MIPS with Static Dual Issue

Preview: [../../web-content/slides/L42-26.webp](../../web-content/slides/L42-26.webp). Content words: 7. Flags: check.

```text
MIPS with Static Dual Issue
BITS Pilani, Pilani Campus
```

Mapped to:

- part19.md:625: Slide 26 shows the datapath of a MIPS processor with static dual issue. Its pairing rule differs from slide 24. Each packet holds one ALU or branch instruction and one load or store, in place of...

Best unmarked candidates:

- part19.md:650 (0.69, Scheduling for Static Dual Issue): Packing a loop into dual-issue packets A MIPS machine issues packets of one ALU or branch instruction and one load...
- part19.md:764 (0.58, Quick Revision: Speculation and...): Multiple issue Flavour Issued per cycle Execution Scheduled by :- :- :- :- static superscalar ==varying== ==in...

### L42-27: Thank You!

Preview: [../../web-content/slides/L42-27.webp](../../web-content/slides/L42-27.webp). Content words: 9. Flags: skipped.

```text
Thank You!
27
Computer Architecture CS F342 BITS Pilani, Pilani Campus
```

Skipped: closing slide (Thank You); no teachable content
Mapped to: nothing yet.

Best unmarked candidates:

- part19.md:5 (0.03, ): The title slide names another course, Advanced Computer Architecture. This course teaches the deck as Lectures 42...
- part19.md:307 (0.01, Cycle Numbers for the Snapshots (an...): Entry Issue Start = 1 + later of issue and operand write Complete = start + latency − 1 Write = complete + 1 Commit...
