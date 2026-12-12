# Slide coverage audit

Generated 2026-12-12 by `node web-app/scripts/slide-audit.ts` from the `{slides:...}` markers in `web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. Rerunning it regenerates every column except Verdict, which is kept per slide.

How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.

Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide's content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.

| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |
|---|---|---|---|---|---|---|---|
| TM1-1 | CS F351 Theory of Computation | 155 | part20.md:1 | 10% | 50% | check |  |
| TM1-2 | Recap… | 225 | part20.md:5 | 58% | 84% | check |  |
| TM1-3 | Turing Machine | 337 | part20.md:15, part20.md:722 | 93% | 97% |  |  |
| TM1-4 | Transition of Turing Machine | 236 | part20.md:45 | 63% | 95% |  |  |
| TM1-5 | Transition Function of Turing Machine | 480 | part20.md:73 | 59% | 95% | check |  |
| TM1-6 | Formal Definition of Turing Machine (TM) | 310 | part20.md:110 | 62% | 85% |  |  |
| TM1-7 | Example | 63 | part20.md:144 | 86% | 100% |  |  |
| TM1-8 | The a^n b^n machine built step by step (1 of 10) | 89 | part20.md:168, part20.md:180 | 27% | 91% | check |  |
| TM1-9 | The a^n b^n machine built step by step (2 of 10) | 89 | part20.md:180 | 18% | 91% | check |  |
| TM1-10 | The a^n b^n machine built step by step (3 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-11 | The a^n b^n machine built step by step (4 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-12 | The a^n b^n machine built step by step (5 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-13 | The a^n b^n machine built step by step (6 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-14 | The a^n b^n machine built step by step (7 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-15 | The a^n b^n machine built step by step (8 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-16 | The a^n b^n machine built step by step (9 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-17 | The a^n b^n machine built step by step (10 of 10) | 90 | part20.md:180 | 25% | 92% | check |  |
| TM1-18 | Representation of Turing Machine | 195 | part20.md:197 | 80% | 100% |  |  |
| TM1-19 | Language of Turing Machine | 523 | part20.md:512 | 81% | 97% |  |  |
| TM2-1 | CS F351 Theory of Computation | 155 | part21.md:1 | 10% | 50% | check |  |
| TM2-2 | Recap… | 272 | part21.md:5 | 85% | 92% |  |  |
| TM2-3 | Recap… | 441 | part21.md:13 | 74% | 95% |  |  |
| TM2-4 | Language of Turing Machine | 522 | part21.md:27 | 33% | 97% | check |  |
| TM2-5 | Configuration of Turing Machine | 377 | part21.md:33 | 63% | 83% |  |  |
| TM2-6 | Configuration of Turing Machine…… | 56 | part21.md:57 | 14% | 86% | check |  |
| TM2-7 | Configuration of Turing Machine… | 81 | part21.md:71, part21.md:151 | 29% | 86% | check |  |
| TM2-8 | Some Standard Configurations | 382 | part21.md:108 | 59% | 79% | check |  |
| TM2-9 | Some Standard Configurations... | 350 | part21.md:202 | 39% | 61% | check |  |
| TM2-10 | More Designing Examples | 92 | part21.md:272, part21.md:597 | 100% | 100% |  |  |
| TM2-11 | Equal 0s and 1s machine, continued | 10 | part21.md:284 | 100% | 100% | needs eyes |  |
| TM3-1 | CS F351 Theory of Computation | 153 | part22.md:1 | 10% | 50% | check |  |
| TM3-2 | Today's Agenda… | 73 | part22.md:5 | 60% | 80% |  |  |
| TM3-3 | Multi-tape Turing Machine | 324 | part22.md:9, part22.md:58 | 75% | 97% |  |  |
| TM3-4 | Multi-tape Turing Machine… | 354 | part22.md:62, part22.md:206, part22.md:312 | 52% | 79% | check |  |
| TM3-5 | Transition function of Multi-tape Turing Machine | 190 | part22.md:38 | 75% | 100% |  |  |
| TM3-6 | Example | 88 | part22.md:106 | 64% | 100% |  |  |
| TM3-7 | Two tape palindrome machine, build step 1 of 8 | 49 | part22.md:118 | 25% | 88% | check |  |
| TM3-8 | Two tape palindrome machine, build step 2 of 8 | 50 | part22.md:118 | 25% | 88% | check |  |
| TM3-9 | Two tape palindrome machine, build step 3 of 8 | 50 | part22.md:118 | 25% | 88% | check |  |
| TM3-10 | Two tape palindrome machine, build step 4 of 8 | 51 | part22.md:118 | 33% | 89% | check |  |
| TM3-11 | Two tape palindrome machine, build step 5 of 8 | 51 | part22.md:118 | 33% | 89% | check |  |
| TM3-12 | Two tape palindrome machine, build step 6 of 8 | 51 | part22.md:118 | 33% | 89% | check |  |
| TM3-13 | Two tape palindrome machine, build step 7 of 8 | 51 | part22.md:118 | 33% | 89% | check |  |
| TM3-14 | Two tape palindrome machine, build step 8 of 8 | 51 | part22.md:118, part22.md:149, part22.md:239 | 33% | 89% | check |  |
| TM3-15 | Two Stack Machine | 250 | part22.md:341 | 76% | 95% |  |  |
| TM3-16 | Queue Machine | 111 | part22.md:415 | 55% | 91% | check |  |
| TM3-17 | DTM against NTM transitions | 66 | part22.md:653, part22.md:657 | 83% | 100% |  |  |
| TM3-18 | Non-Deterministic Turing Machine (NTM)… | 242 | part22.md:683 | 43% | 90% | check |  |
| TM3-19 | Transition Function of NTM | 257 | part22.md:695 | 70% | 91% |  |  |
| TM3-20 | Example NTM | 14 | part22.md:713 | 100% | 100% | needs eyes |  |
| TM3-21 | Configuration graphs of a DTM and an NTM | 38 | part22.md:734 | 100% | 100% | needs eyes |  |
| TM3-22 | Configuration graph of an NTM fragment | 62 | part22.md:748 | 57% | 100% | check |  |
| TM3-23 | Configuration of NTM | 234 | part22.md:780 | 48% | 96% | check |  |
| TM3-24 | Configuration Path | 512 | part22.md:784 | 39% | 82% | check |  |
| TM3-25 | Properties of Configuration Path | 501 | part22.md:793 | 56% | 89% | check |  |
| TM3-26 | Acceptance and Rejection Mechanism | 281 | part22.md:802 | 65% | 88% |  |  |
| TM3-27 | Equivalence of Deterministic and Nondeterministic TMs | 154 | part22.md:819 | 75% | 100% |  |  |
| TM3-28 | Equivalence of Deterministic and Nondeterministic TMs | 808 | part22.md:827, part22.md:834 | 72% | 90% |  |  |
| TM3-29 | More Examples of NTM | 83 | part22.md:922 | 33% | 89% | check |  |
| TM3-30 | Approach | 133 | part22.md:926 | 69% | 92% |  |  |
| TM3-31 | Composite numbers NTM, guessing phase | 58 | part22.md:936 | 29% | 86% | check |  |
| TM3-32 | Composite numbers NTM, checking phase | 106 | part22.md:974 | 55% | 91% | check |  |
| DC1-1 | CS F351 Theory of Computation | 177 | part23.md:1 | 9% | 55% | check |  |
| DC1-2 | Outline | 103 |  |  | 75% | skipped |  |
| DC1-3 | Machine Encodings | 371 | part23.md:5 | 82% | 93% |  |  |
| DC1-4 | Universal Turing Machine | 215 | part23.md:41, part23.md:51 | 82% | 91% |  |  |
| DC1-5 | Universal Turing Machine | 182 | part23.md:47 | 50% | 100% | check |  |
| DC1-6 | Universal Turing Machine… | 211 | part23.md:86 | 93% | 100% |  |  |
| DC1-7 | ADFA | 231 | part23.md:102 | 88% | 94% |  |  |
| DC1-8 | ANFA | 218 | part23.md:144 | 88% | 94% |  |  |
| DC1-9 | AREX | 231 | part23.md:169 | 94% | 94% |  |  |
| DC1-10 | EDFA | 234 | part23.md:185 | 100% | 100% |  |  |
| DC1-11 | EQDFA | 257 | part23.md:244 | 94% | 100% |  |  |
| DC1-12 | ACFG | 360 | part23.md:302 | 83% | 100% |  |  |
| DC1-13 | ECFG | 321 | part23.md:369 | 92% | 96% |  |  |
| DC1-14 | EQCFG | 93 | part23.md:431 | 63% | 75% |  |  |
| DC2-1 | Closure Properties of Decidable and | 58 | part24.md:1 | 67% | 100% |  |  |
| DC2-2 | Union for Decidable Languages | 344 | part24.md:5, part24.md:233 | 53% | 90% | check |  |
| DC2-3 | Union for Turing Recognizable Languages | 372 | part24.md:19 | 63% | 91% |  |  |
| DC2-4 | Union for Turing Recognizable Languages... | 431 | part24.md:29 | 57% | 92% | check |  |
| DC2-5 | Concatenation for Turing Recognizable Languages | 333 | part24.md:79 | 37% | 87% | check |  |
| DC2-6 | Intersection for Turing Recognizable Languages | 316 | part24.md:127 | 37% | 89% | check |  |
| DC2-7 | Complement under Decidable Languages | 183 | part24.md:140 | 65% | 95% |  |  |
| DC2-8 | Complement under Turing Recognizable Languages | 195 | part24.md:150, part24.md:154 | 69% | 92% |  |  |
| DC2-9 | Proof Idea | 418 | part24.md:170 | 81% | 94% |  |  |
| DC2-10 | Unrestricted Grammars (Type 0 Grammars) | 364 | part24.md:463, part24.md:467 | 95% | 100% |  |  |
| DC2-11 | Example | 142 | part24.md:486, part24.md:657 | 90% | 95% |  |  |
| DC2-12 | More Examples…… | 162 | part24.md:558 | 80% | 95% |  |  |
| DC2-13 | Summary | 153 | part24.md:586 | 88% | 88% |  |  |
| UD1-1 | CS F351 Theory of Computation | 144 | part25.md:1 | 0% | 47% | check |  |
| UD1-2 | Undecidability | 268 | part25.md:5 | 65% | 90% |  |  |
| UD1-3 | Representing Turing Machine | 504 | part25.md:21 | 54% | 89% | check |  |
| UD1-4 | Representing Turing Machine... | 560 | part25.md:29, part25.md:323 | 73% | 93% |  |  |
| UD1-5 | Non-Turing Recognizable Language | 198 | part25.md:63 | 45% | 82% | check |  |
| UD1-6 | Concept of Diagonalization | 166 | part25.md:83 | 19% | 62% | check |  |
| UD1-7 | Non-Turing Recognizable Language… | 312 | part25.md:127 | 30% | 87% | check |  |
| UD1-8 | Undecidable Languages | 207 | part25.md:144 | 59% | 94% | check |  |
| UD1-9 | Theorem: ATM is undecidable. | 162 | part25.md:156 | 47% | 93% | check |  |
| UD1-10 | Design of N... | 300 | part25.md:170 | 44% | 96% | check |  |
| UD1-11 | N accepts <N> ⇐⇒ H rejects <N,<N>> ⇐⇒ N does not accept <N> This is a | 92 | part25.md:188 | 86% | 100% |  |  |
| UD1-12 | Important Points to Remember… | 219 | part25.md:220 | 47% | 87% | check |  |
| UD1-13 | Relationship Summary of Various Classes | 117 | part25.md:238 | 43% | 79% | check |  |
| UD1-14 | Halting Problem | 200 | part25.md:264 | 31% | 88% | check |  |
| UD1-15 | Halting Problem... | 497 | part25.md:276 | 72% | 94% |  |  |
| UD2-1 | CS F351 Theory of Computation | 140 | part26.md:1 | 6% | 47% | check |  |
| UD2-2 | Undecidable Problems | 111 | part26.md:5 | 78% | 89% |  |  |
| UD2-3 | Reductions | 241 | part26.md:14 | 76% | 90% |  |  |
| UD2-4 | Turing Machine with Output | 253 | part26.md:27 | 74% | 93% |  |  |
| UD2-5 | Turing Machine with Output… | 566 | part26.md:39 | 72% | 94% |  |  |
| UD2-6 | Computable Functions and Reductions… | 561 | part26.md:60 | 61% | 92% |  |  |
| UD2-7 | Computable Functions…… | 47 | part26.md:93 | 0% | 83% | check |  |
| UD2-8 | Proposition | 280 | part26.md:107 | 64% | 86% |  |  |
| UD2-9 | The general pattern of a reduction | 18 | part26.md:125 | 100% | 100% | needs eyes |  |
| UD2-10 | Corollary | 271 | part26.md:139 | 62% | 81% |  |  |
| UD2-11 | Applications of Reduction | 222 | part26.md:246 | 38% | 95% | check |  |
| UD2-12 | Reduction Function f | 426 | part26.md:264 | 70% | 97% |  |  |
| UD2-13 | More Examples | 223 | part26.md:333 | 33% | 90% | check |  |
| UD2-14 | Reduction Function f | 124 | part26.md:343 | 47% | 93% | check |  |
| UD2-15 | Proof of Correctness | 205 | part26.md:352 | 52% | 90% | check |  |
| UD2-16 | Example | 251 | part26.md:368 | 25% | 83% | check |  |
| UD2-17 | Reduction Function f | 166 | part26.md:378 | 52% | 91% | check |  |
| UD2-18 | Proof of Correctness | 205 | part26.md:387 | 33% | 81% | check |  |
| UD2-19 | Next Example | 229 | part26.md:429 | 32% | 91% | check |  |
| UD2-20 | Reduction Function f | 273 | part26.md:441 | 55% | 91% | check |  |
| UD2-21 | Proof of Correctness | 348 | part26.md:459 | 69% | 86% |  |  |
| UD3-1 | CS F351 Theory of Computation | 165 | part27.md:1 | 15% | 55% | check |  |
| UD3-2 | Property of Languages | 424 | part27.md:5 | 74% | 96% |  |  |
| UD3-3 | Rice's Theorem | 221 | part27.md:39 | 75% | 90% |  |  |
| UD3-4 | Proof | 240 | part27.md:53 | 50% | 92% | check |  |
| UD3-5 | Reduction Function F | 293 | part27.md:67 | 44% | 94% | check |  |
| UD3-6 | Proof of Correctness | 145 | part27.md:89 | 23% | 85% | check |  |
| UD3-7 | Proof of Case 2 | 209 | part27.md:108 | 32% | 89% | check |  |
| UD3-8 | Proof of Case 2… | 137 | part27.md:119 | 33% | 83% | check |  |
| UD3-9 | Applications of Rice's Theorem | 125 | part27.md:153, part27.md:207 | 56% | 67% | check |  |
| CX1-1 | CS F351 Theory of Computation | 159 | part28.md:1 | 11% | 44% | check |  |
| CX1-2 | Points to be Covered… | 129 | part28.md:5 | 75% | 100% |  |  |
| CX1-3 | The Limits of Decidability | 164 | part28.md:9 | 91% | 100% |  |  |
| CX1-4 | The Limits of Decidability… | 267 | part28.md:15 | 82% | 95% |  |  |
| CX1-5 | Running Time of TM | 372 | part28.md:21 | 92% | 100% |  |  |
| CX1-6 | Definitions | 393 | part28.md:69 | 76% | 97% |  |  |
| CX1-7 | Time and Space Complexity Classes | 171 | part28.md:89 | 80% | 100% |  |  |
| CX1-8 | Time and Space of Non-deterministic TMs | 254 | part28.md:105 | 68% | 100% |  |  |
| CX1-9 | Time and Space Complexity Classes | 148 | part28.md:111 | 90% | 100% |  |  |
| CX1-10 | The Classes P and NP | 292 | part28.md:133 | 100% | 100% |  |  |
| CX1-11 | Alternate Definition of NP | 305 | part28.md:161 | 91% | 95% |  |  |
| CX1-12 | Graph Isomorphism Problem | 148 | part28.md:190 | 33% | 60% | check |  |
| CX1-13 | Graph Isomorphism Problem… | 114 | part28.md:202 | 62% | 69% |  |  |
| CX1-14 | Graph Isomorphism Problem… | 205 | part28.md:206 | 57% | 76% | check |  |
| CX1-15 | Graph Isomorphism Problem | 292 | part28.md:216 | 36% | 76% | check |  |
| CX1-16 | Clique Problem: NP Class Certificate | 288 | part28.md:249, part28.md:326 | 81% | 81% |  |  |
| CX1-17 | Co-NP | 309 | part28.md:294 | 81% | 100% |  |  |
| CX1-18 | Relationship between P, NP and Co-NP | 92 | part28.md:307 | 86% | 100% |  |  |
| CX2-1 | CS F351 Theory of Computation | 174 | part29.md:1 | 9% | 45% | check |  |
| CX2-2 | Relationship between P, NP and Co-NP | 91 | part29.md:5 | 67% | 100% |  |  |
| CX2-3 | Polynomial-time Reductions | 134 | part29.md:9 | 55% | 82% | check |  |
| CX2-4 | NP-Completeness | 199 | part29.md:27 | 27% | 87% | check |  |
| CX2-5 | Properties of NP-Complete Problems | 362 | part29.md:36 | 62% | 100% |  |  |
| CX2-6 | NP-Hard Problems | 307 | part29.md:60 | 44% | 72% | check |  |
| CX2-7 | NP-Hard Problems… | 171 | part29.md:72 | 46% | 85% | check |  |
| CX2-8 | First NP-Complete Problem | 234 | part29.md:94 | 89% | 100% |  |  |
| CX2-9 | Satisfiability Problem (SAT) | 383 | part29.md:100 | 69% | 100% |  |  |
| CX2-10 | Few Definitions | 165 | part29.md:137 | 67% | 100% |  |  |
| CX2-11 | Is SAT in NP? | 304 | part29.md:150 | 90% | 100% |  |  |
| CX2-12 | More NP-Complete Problems | 277 | part29.md:167 | 53% | 57% | check |  |
| CX2-13 | Proof of Correctness | 262 | part29.md:184, part29.md:298 | 90% | 100% |  |  |
| CX2-14 | More NP-Complete Problems | 256 | part29.md:252 | 74% | 95% |  |  |
| CX2-15 | Relationship between complexity classes | 38 | part29.md:274 | 40% | 100% | needs eyes, check |  |

## Details

### TM1-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/TM1-1.webp](../../web-content/slides/TM1-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Turing Machine: A Mathematical Model
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part20.md:1: A finite automaton remembers only which of its few states it is in. A pushdown automaton adds a stack, but it can look only at the top of it. This chapter meets a machine that can read, write and...

Best unmarked candidates:

- part20.md:19 (0.03, The Turing Machine Model): - It was introduced by Alan Turing in 1936. That is before electronic computers were built (an addition, for...
- part20.md:743 (0.02, Quick Revision: Turing Machines): The model - Unlike an FA or a PDA, a TM's head moves ==in both directions== and can ==write== on the tape. The model...

### TM1-2: Recap…

Preview: [../../web-content/slides/TM1-2.webp](../../web-content/slides/TM1-2.webp). Content words: 19. Flags: check.

```text
Recap…
Finite Automaton
Finite control
Input is read in one direction.
No memory.
Pushdown Automaton
Finite control
Input is read in one direction.
Memory is restricted to be in the form of a stack (however the stack length
is unbounded).
CS F351 Theory of Computation
2
```

Mapped to:

- part20.md:5: Suppose a machine must accept aabb but reject aabbb . While it reads the a's, it has to remember how many it has seen. That number can be as large as the input is long, so no fixed amount of...

Best unmarked candidates:

- part20.md:30 (0.17, The Turing Machine Model): tm1-fa-pda-tm A finite automaton, a pushdown automaton and a Turing machine compared: finite control, where the...
- part20.md:38 (0.11, The Turing Machine Model): Finite automaton Pushdown automaton Turing machine :- :- :- :- Finite control yes yes yes How the input is read...

### TM1-3: Turing Machine

Preview: [../../web-content/slides/TM1-3.webp](../../web-content/slides/TM1-3.webp). Content words: 30.

```text
Turing Machine
Introduced by Alan Turing in 1936.
Mathematical model: It can model the computation of any computing device.
Finite control and Infinite Memory in the form of a tape (all cells are
accessible).
Input can be read in both directions.
Has a designated accept state and reject state.
The computation halts when the Turing machine enters one of these two states.
3 CS F351 Theory of Computation
```

Mapped to:

- part20.md:15: The fix is to give the machine one long strip of cells that it can read and write. It may walk over the strip in either direction. Slide 3 lists what this machine has.
- part20.md:722: Is the tape just a stack? A classmate says: "A Turing machine's tape is only a stack that it can read from both sides. So Turing machines accept the same languages as pushdown automata." Give a...

Best unmarked candidates:

- part20.md:94 (0.55, The Transition Function, the Input...): So the tape of this deck has a left end, at cell 0, and runs on without end to the right. Slide 3 of the next deck...
- part20.md:520 (0.16, Language of a Turing Machine): - M accepts w : it enters q A and halts. - M rejects w : it enters q R and halts. In the slides' table this is a...

### TM1-4: Transition of Turing Machine

Preview: [../../web-content/slides/TM1-4.webp](../../web-content/slides/TM1-4.webp). Content words: 19.

```text
Transition of Turing Machine
A transition rule of a Turing machine has the following form
δ(p, X) = (q, Y, L)
This means that from state p, on reading the symbol X on the tape, the
machine moves to state q, replaces X with Y and moves the tape head
to the left L.
4
CS F351 Theory of Computation
```

Mapped to:

- part20.md:45: A DFA's move needs two facts: its state and the symbol it reads. A Turing machine also writes and walks. So each of its moves must say three things: the next state, the symbol to write and the...

Best unmarked candidates:

- part20.md:743 (0.14, Quick Revision: Turing Machines): The model - Unlike an FA or a PDA, a TM's head moves ==in both directions== and can ==write== on the tape. The model...
- part20.md:780 (0.10, Quick Revision: Turing Machines): Term Also written as Defined at Card text :- :- :- :- Turing machine Turing machines; TM; TMs tm1-model A machine...

### TM1-5: Transition Function of Turing Machine

Preview: [../../web-content/slides/TM1-5.webp](../../web-content/slides/TM1-5.webp). Content words: 37. Flags: check.

```text
Transition Function of Turing Machine
The transition function has the following form
δ : Q × Γ → Q × Γ × {L, R}
The input to a Turing machine is written in the tape itself.
We can do this since the tape can be read in both directions.
We assume that the input alphabet Σ is a subset of the tape alphabet Γ.
Also, we assume that there is a blank symbol, t ∈ Γ and t Σ.
Initially, the tape contains the input w and the remaining cells are filled up with blank symbol.
If the tape head ever tries to move left from the leftmost cell, then it stays at its current position.
5 CS F351 Theory of Computation
```

Mapped to:

- part20.md:73: One rule says what to do in one situation. The machine needs a rule for every situation it can meet, and that collection is a function.

Best unmarked candidates:

- part20.md:170 (0.52, Building the Machine Slide by Slide): Slides 8 to 17 build the machine one or two arrows at a time, and each arrow does one job of the plan. The machine...
- part20.md:750 (0.15, Quick Revision: Turing Machines): The formal definition Part Meaning Where :- :- :- Q ==the set of states== 7-tuple ==the input alphabet== 7-tuple...

### TM1-6: Formal Definition of Turing Machine (TM)

Preview: [../../web-content/slides/TM1-6.webp](../../web-content/slides/TM1-6.webp). Content words: 26.

```text
Formal Definition of Turing Machine (TM)
A Turing machine is a tuple M = (Q, Σ, Γ, δ, q0, qA, qR), where
Q is the set of states,
Σ is the input alphabet,
Γ is the tape alphabet, such that Σ ⊆ Γ and there exists a symbol t ∈ Γ \ Σ,
δ : Q × Γ → Q × Γ × {L, R} is the transition function,
qo is the start state,
qA is the accept state,
qR is the reject state, where qA ≠ qR.
CS F351 Theory of Computation
6
```

Mapped to:

- part20.md:110: Everything above fits into one list of seven things, and once you give these seven things the machine is fixed completely.

Best unmarked candidates:

- part20.md:51 (0.39, Formal Definition of a Turing Machine): (p, X) = (q, Y, L)
- part20.md:57 (0.37, Formal Definition of a Turing Machine): redraws the slide's picture of this rule.

### TM1-7: Example

Preview: [../../web-content/slides/TM1-7.webp](../../web-content/slides/TM1-7.webp). Content words: 7.

```text
Example
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
7
```

Mapped to:

- part20.md:144: Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb , aaabbb and so on, and reject every other string over a, b . Since n 1 , the...

Best unmarked candidates:

- part20.md:440 (0.05, Strings the Machine Rejects): Design a machine for a nb 2n Design a Turing machine over = a, b for the language a nb 2n n 1 : some a's followed by...
- part20.md:548 (0.05, Language of a Turing Machine): - A language L is Turing recognizable if some TM M has L = L(M) . On a string outside L such an M may reject or may...

### TM1-8: The a^n b^n machine built step by step (1 of 10)

Preview: [../../web-content/slides/TM1-8.webp](../../web-content/slides/TM1-8.webp). Content words: 11. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
8
```

Mapped to:

- part20.md:168: Slides 8 to 17 build the machine one or two arrows at a time, and each arrow does one job of the plan. The machine runs on the tape of Slide 5 , with a left end at cell 0. It never needs the left...
- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:87 (0.52, The Transition Function, the Input...): - The input is written on the tape itself. A DFA reads its input from outside, one symbol at a time. A TM starts...
- part20.md:71 (0.51, Formal Definition of a Turing Machine): On a drawing of a machine, this rule is an arrow from p to q labelled X, Y, L : read X , write Y , move left. The...

### TM1-9: The a^n b^n machine built step by step (2 of 10)

Preview: [../../web-content/slides/TM1-9.webp](../../web-content/slides/TM1-9.webp). Content words: 11. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
9
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:225 (0.52, Transition Diagram and Transition Table): - The blank is written B. The last column of the slide is headed B, and row D, column B holds "E, B, R". This B is...
- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...

### TM1-10: The a^n b^n machine built step by step (3 of 10)

Preview: [../../web-content/slides/TM1-10.webp](../../web-content/slides/TM1-10.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
10
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...
- part20.md:296 (0.05, Running the Machine on $aabb$): tm-run preset=tm1-anbn input=aabb step=0 Step through the 13 moves. Before each one, find the table cell it will...

### TM1-11: The a^n b^n machine built step by step (4 of 10)

Preview: [../../web-content/slides/TM1-11.webp](../../web-content/slides/TM1-11.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
11
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...
- part20.md:296 (0.05, Running the Machine on $aabb$): tm-run preset=tm1-anbn input=aabb step=0 Step through the 13 moves. Before each one, find the table cell it will...

### TM1-12: The a^n b^n machine built step by step (5 of 10)

Preview: [../../web-content/slides/TM1-12.webp](../../web-content/slides/TM1-12.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
12
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...
- part20.md:172 (0.06, Building the Machine Slide by Slide): tm1-anbn-stages The a nb n machine as the slides build it: (a) one round, Slides 8 to 12; (b) the loops that later...

### TM1-13: The a^n b^n machine built step by step (6 of 10)

Preview: [../../web-content/slides/TM1-13.webp](../../web-content/slides/TM1-13.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
13
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:172 (0.55, Building the Machine Slide by Slide): tm1-anbn-stages The a nb n machine as the slides build it: (a) one round, Slides 8 to 12; (b) the loops that later...
- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...

### TM1-14: The a^n b^n machine built step by step (7 of 10)

Preview: [../../web-content/slides/TM1-14.webp](../../web-content/slides/TM1-14.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
14
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...
- part20.md:172 (0.06, Building the Machine Slide by Slide): tm1-anbn-stages The a nb n machine as the slides build it: (a) one round, Slides 8 to 12; (b) the loops that later...

### TM1-15: The a^n b^n machine built step by step (8 of 10)

Preview: [../../web-content/slides/TM1-15.webp](../../web-content/slides/TM1-15.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
15
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:172 (0.56, Building the Machine Slide by Slide): tm1-anbn-stages The a nb n machine as the slides build it: (a) one round, Slides 8 to 12; (b) the loops that later...
- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...

### TM1-16: The a^n b^n machine built step by step (9 of 10)

Preview: [../../web-content/slides/TM1-16.webp](../../web-content/slides/TM1-16.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
16
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:146 (0.13, A Turing Machine for $\{a^nb^n \mid...): Slide 7 asks: Design a Turing Machine for the following language L = a nb n n 1 . The machine must accept ab , aabb...
- part20.md:296 (0.05, Running the Machine on $aabb$): tm-run preset=tm1-anbn input=aabb step=0 Step through the 13 moves. Before each one, find the table cell it will...

### TM1-17: The a^n b^n machine built step by step (10 of 10)

Preview: [../../web-content/slides/TM1-17.webp](../../web-content/slides/TM1-17.webp). Content words: 12. Flags: check.

```text
Example…
Design a Turing Machine for the following language
L= {anbn|n ≥ 1}
CS F351 Theory of Computation
17
```

Mapped to:

- part20.md:180: The ten slides, one arrow at a time Each step names the slide, the arrow it adds, and the job that arrow does. 1. A to B, label a, X, R ( Slide 8 ). In state A the head is on the leftmost unmarked...

Best unmarked candidates:

- part20.md:229 (0.53, Transition Diagram and Transition Table): Every other cell matches the diagram of Slide 17 . Check. Count the rules both ways.
- part20.md:96 (0.52, The Transition Function, the Input...): The slide prints the blank as a small mark that looks like a "t" ( t and t ). It is the blank symbol, written in...

### TM1-18: Representation of Turing Machine

Preview: [../../web-content/slides/TM1-18.webp](../../web-content/slides/TM1-18.webp). Content words: 10.

```text
Representation of Turing Machine
Transition Diagram Transition Table Notation
State a b X Y B
A B, X, R Halt Halt D, Y, R Halt
B B, a R C, Y, L Halt B, Y, R Halt
C C, a, L Halt A, X, R C, Y, L Halt
D Halt Halt Halt D, Y, R E, B, R
E Halt Halt Halt Halt Halt
18
```

Mapped to:

- part20.md:197: A drawing is easy to follow by eye, but an exam answer often needs every rule in a grid where nothing can be missed. Slide 18 shows the finished transition diagram beside a transition table that...

Best unmarked candidates:

- part20.md:96 (0.53, The Transition Function, the Input...): The slide prints the blank as a small mark that looks like a "t" ( t and t ). It is the blank symbol, written in...
- part20.md:520 (0.10, Language of a Turing Machine): - M accepts w : it enters q A and halts. - M rejects w : it enters q R and halts. In the slides' table this is a...

### TM1-19: Language of Turing Machine

Preview: [../../web-content/slides/TM1-19.webp](../../web-content/slides/TM1-19.webp). Content words: 31.

```text
Language of Turing Machine
Observe that there can be strings on which M neither accepts nor rejects
(basically goes into an infinite loop).
M is said to be a halting TM, if ∀w ∈ Σ* ,
M either accepts w or rejects w. - L(M) = {w | M accepts w}.
A language L is said to be Turing-recognizable if there exists a TM M such
that L = L(M).
A language L is said to be Turing-decidable (or simply decidable) if there exists a halting TM M
such that L = L(M).
Remark: Turing-recognizable languages are also called recursively
enumerable languages and Turing-decidable languages are also called
recursive languages.
CS F351 Theory of Computation
19
```

Mapped to:

- part20.md:512: Every DFA stops when its input runs out. A Turing machine has no such moment. Its head can walk past the input onto the blanks and keep going, so a run may never end.

Best unmarked candidates:

- part20.md:772 (0.21, Quick Revision: Turing Machines): Languages of Turing machines - A run accepts, rejects or ==loops==; "does not accept" means ==rejects or loops==....
- part20.md:724 (0.12, Practice with a Machine That Can Loop): Is the tape just a stack? A classmate says: "A Turing machine's tape is only a stack that it can read from both...

### TM2-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/TM2-1.webp](../../web-content/slides/TM2-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Turing Machine: A Mathematical Model
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part21.md:1: In the first Turing machine chapter you followed a machine by watching its head move along the tape. That works for a short run. An exam answer needs more: a run written on paper, line by line, so...

Best unmarked candidates:

- part21.md:426 (0.01, Questions on This Machine): The computation on 110 Write the computation of the equal counts machine of TM2-11 on the input 110 , one...
- part21.md:341 (0.01, Running the Machine on 0110): Find. The computation of the machine on 0110 , and whether it accepts.

### TM2-2: Recap…

Preview: [../../web-content/slides/TM2-2.webp](../../web-content/slides/TM2-2.webp). Content words: 26.

```text
Recap…
A Turing machine consists of three parts
A finite-state control that issues the commands
an infinite tape for input
a tape head that can read and write a single tape cell.
At each step, the Turing machine
writes a symbol to the tape cell under the tape head,
changes state, and
moves the tape head to the left or to the right.
2
```

Mapped to:

- part21.md:5: The deck opens with three recap slides. They repeat what the formal definition of a Turing machine already taught. So this section only reminds you of it, and adds the few points the recap slides...

Best unmarked candidates:

- part21.md:19 (0.13, The Blank B and the Edge Label X, Y, D): Next comes the picture of the tape at the start. The slide writes: At startup, the Turing machine begins with an...
- part21.md:23 (0.11, The Blank B and the Edge Label X, Y, D): Last, the edge label. The slide writes a transition as X, Y, D . In the slide's words, it means "upon reading X...

### TM2-3: Recap…

Preview: [../../web-content/slides/TM2-3.webp](../../web-content/slides/TM2-3.webp). Content words: 38.

```text
Recap…
The tape alphabet can contain any number of symbols, but always contains
at least one blank symbol, denoted by 'B'
At startup, the Turing machine begins with an infnite tape of blank symbols with the input
written at some location.
The tape head is positioned at the start of the input.
In addition, Blank symbols can also be found at the end of an input.
Each transition is of the following form
X, Y, D
Implies "upon reading X replace it with symbol Y and move the tape head in direction
D (which is either Left 'L' or Right 'R')".
3
```

Mapped to:

- part21.md:13: Slide TM2-3 fixes two pieces of notation and one picture of the tape that the rest of this chapter uses.

Best unmarked candidates:

- part21.md:7 (0.16, Recap: The Machine from Part 20): The deck opens with three recap slides. They repeat what the formal definition of a Turing machine already taught....
- part21.md:11 (0.15, Recap: The Machine from Part 20): At each step the machine does three things together. It writes a symbol into the cell under the head, it goes to a...

### TM2-4: Language of Turing Machine

Preview: [../../web-content/slides/TM2-4.webp](../../web-content/slides/TM2-4.webp). Content words: 30. Flags: check.

```text
Language of Turing Machine
Observe that there can be strings on which M neither accepts nor rejects
(basically goes into an infinite loop).
M is said to be a halting TM, if ∀w ∈ Σ* ,
M either accepts w or rejects w. - L(M) = {w | M accepts w}.
A language L is said to be Turing-recognizable if there exists a TM M such
that L = L(M).
A language L is said to be Turing-decidable (or simply decidable) if there exists a halting TM M
such that L = L(M).
Remark: Turing-recognizable languages are also called recursively
enumerable languages and Turing-decidable languages are also called
recursive languages.
CS F351 Theory of Computation
4
```

Mapped to:

- part21.md:27: Slide TM2-4 is TM1-19 again, word for word, so halting TMs, Turing recognizable and decidable languages are not taught twice here. In short: on one input a machine accepts, rejects, or runs...

Best unmarked candidates:

- part21.md:780 (0.06, Quick Revision: Configurations and...): Accept, reject, loop - M accepts w when a list C 0, , C k exists with C 0 the ==start configuration==, each C i-1 C...
- part21.md:261 (0.06, Accepting and Rejecting, Written as...): So keep three outcomes apart. "Rejects" means the computation ends in q R . "Does not accept" means it rejects or...

### TM2-5: Configuration of Turing Machine

Preview: [../../web-content/slides/TM2-5.webp](../../web-content/slides/TM2-5.webp). Content words: 30.

```text
Configuration of Turing Machine
Let M = (Q, Σ, Γ, δ, q0, qA, qR) be a TM.
A configuration of the TM M is a snapshot of the TM at a given instant. It consists
of
i) the current state,
ii) the current tape contents, and
iii) the current position of the tape head.
We denote a configuration as uqv, where u, v ∈ Γ* and q ∈ Q, if
i) q is the current state,
ii) uv is the current tape contents, and
iii) the tape head points to the first symbol in v.
CS F351 Theory of Computation
5
```

Mapped to:

- part21.md:33: Suppose you stop a Turing machine halfway through a run and want to restart it tomorrow from exactly the same point. Writing down the state alone is not enough. The same state with different tape...

Best unmarked candidates:

- part21.md:764 (0.17, Quick Revision: Configurations and...): Configurations - A configuration records the current ==state==, the current ==tape contents== and the current ==head...
- part21.md:793 (0.09, Quick Revision: Configurations and...): Term Also written as Defined at Card text :- :- :- :- configuration configurations; uqv tm2-configurations A...

### TM2-6: Configuration of Turing Machine……

Preview: [../../web-content/slides/TM2-6.webp](../../web-content/slides/TM2-6.webp). Content words: 7. Flags: check.

```text
Configuration of Turing Machine……
CS F351 Theory of Computation
6
```

Mapped to:

- part21.md:57: Slide TM2-6 draws the same definition as a picture, with no text besides the label "Configuration uqv". Look first at the oval at the top: it is the finite-state control, and the small circle...

Best unmarked candidates:

- part21.md:147 (0.07, Yields, and the Start, Accept and...): An accept configuration is any configuration u q A v : any tape and any head position, as long as the state is the...
- part21.md:145 (0.07, Yields, and the Start, Accept and...): Now the three special configurations. The slide writes: Start configuration: q 0w , where w is the input to the...

### TM2-7: Configuration of Turing Machine…

Preview: [../../web-content/slides/TM2-7.webp](../../web-content/slides/TM2-7.webp). Content words: 7. Flags: check.

```text
Configuration of Turing Machine…
Turing Machine Configuration
CS F351 Theory of Computation 7
```

Mapped to:

- part21.md:71: A configuration on its own is a still picture. Slide TM2-7 shows how one step of the machine turns one configuration into the next.
- part21.md:151: Does one configuration yield another? Use the three edges of the machine piece on TM2-7 : (Q, a) = (S, X, R) , (S, b) = (P, Y, R) and (Q, b) = (P, z, L) . - (a) The machine is in state S. The tape...

Best unmarked candidates:

- part21.md:147 (0.07, Yields, and the Start, Accept and...): An accept configuration is any configuration u q A v : any tape and any head position, as long as the state is the...
- part21.md:145 (0.07, Yields, and the Start, Accept and...): Now the three special configurations. The slide writes: Start configuration: q 0w , where w is the input to the...

### TM2-8: Some Standard Configurations

Preview: [../../web-content/slides/TM2-8.webp](../../web-content/slides/TM2-8.webp). Content words: 29. Flags: check.

```text
Some Standard Configurations
A configuration C1 yields a configuration C2 in one step (denoted as C1
⇒ C2), if M can go from C1 to C2 in one transition step.
Start configuration: q0w, where w is the input to the Turing machine.
That is the head is pointing to the leftmost tape symbol.
Accept configuration: Any configuration of the form uqAv, where u, v ∈ Γ*
Reject configuration: Any configuration of the form uqRv, where u, v ∈ Γ* .
CS F351 Theory of Computation
8
```

Mapped to:

- part21.md:108: The two steps above need a name. So do three special kinds of configuration: the one a run starts from, and the two it can stop in. Slide TM2-8 gives these names.

Best unmarked candidates:

- part21.md:764 (0.14, Quick Revision: Configurations and...): Configurations - A configuration records the current ==state==, the current ==tape contents== and the current ==head...
- part21.md:793 (0.09, Quick Revision: Configurations and...): Term Also written as Defined at Card text :- :- :- :- configuration configurations; uqv tm2-configurations A...

### TM2-9: Some Standard Configurations...

Preview: [../../web-content/slides/TM2-9.webp](../../web-content/slides/TM2-9.webp). Content words: 18. Flags: check.

```text
Some Standard Configurations...
M accepts a string w, if ∃ a sequence of configurations C0, C1, . . . ,
Ck, such that,
i) C0 is the start configuration,
ii) for 1 ≤ i ≤ k, Ci−1 ⇒ Ci , and
iii) Ck is an accept configuration.
M rejects a string w, if ∃ a sequence of configurations C0, C1, . . . , Ck,
such that,
i) C0 is the start configuration,
ii) for 1 ≤ i ≤ k, Ci−1 ⇒ Ci , and
iii) Ck is a reject configuration.
CS F351 Theory of Computation
9
```

Mapped to:

- part21.md:202: One step is now exact, so a whole run is just a list of configurations, each one yielding the next. Slide TM2-9 uses such lists to say what "accepts" and "rejects" mean.

Best unmarked candidates:

- part21.md:764 (0.09, Quick Revision: Configurations and...): Configurations - A configuration records the current ==state==, the current ==tape contents== and the current ==head...
- part21.md:793 (0.07, Quick Revision: Configurations and...): Term Also written as Defined at Card text :- :- :- :- configuration configurations; uqv tm2-configurations A...

### TM2-10: More Designing Examples

Preview: [../../web-content/slides/TM2-10.webp](../../web-content/slides/TM2-10.webp). Content words: 10.

```text
More Designing Examples
Consider this language over Σ = {0, 1}and L = { w ∈ Σ* | w has the
same number of 0s and 1s }
10
```

Mapped to:

- part21.md:272: A finite automaton cannot check that a string has as many 0s as 1s. It would need to remember a count that grows without limit, and the pumping lemma of page A shows the language is not regular. A...
- part21.md:597: The slide's title, "More Designing Examples", invites you to design machines of your own. The two questions below use the same tools, marking and walking back, on languages where the order of the...

Best unmarked candidates:

- part21.md:300 (0.12, The Machine on the Slide): tm2-eq01-machine The machine of TM2-11 for equal numbers of 0s and 1s: start state A, accept state E, with the blank...
- part21.md:518 (0.10, Questions on This Machine): Twice as many 0s as 1s Change the equal counts machine so that it accepts exactly the strings over 0, 1 with twice...

### TM2-11: Equal 0s and 1s machine, continued

Preview: [../../web-content/slides/TM2-11.webp](../../web-content/slides/TM2-11.webp). Content words: 1. Flags: needs eyes.

```text
Example…..
```

Mapped to:

- part21.md:284: A machine cannot "cross off" with a pen, so it writes a new symbol over the old one. Slide TM2-11 turns the idea into five states. It uses a mark : the tape symbol X, written over a 0 or a 1 once...

Best unmarked candidates:

- part21.md:280 (0.17, Designing a Machine: Equal Numbers...): Slide TM2-10 states the task. The slide writes: Consider this language over = 0, 1 and L = w w has the same number...
- part21.md:274 (0.16, Designing a Machine: Equal Numbers...): A finite automaton cannot check that a string has as many 0s as 1s. It would need to remember a count that grows...

### TM3-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/TM3-1.webp](../../web-content/slides/TM3-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Non-Deterministic Turing Machine
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part22.md:1: The Turing machine (TM) of part 20 has one tape and one head that moves one cell at a time. A natural question is whether a richer machine could do more. It might have several tapes, two stacks in...

Best unmarked candidates:

- part22.md:677 (0.03, Machines That May Choose Their Move): A deterministic Turing machine (DTM) is the machine of part 20 : one rule, or none, for each state and symbol. A...
- part22.md:1161 (0.01, Quick Revision: Nondeterministic...): Term Also written as Defined at Card text :- :- :- :- multi-tape Turing machine multi-tape TM; multitape Turing...

### TM3-2: Today's Agenda…

Preview: [../../web-content/slides/TM3-2.webp](../../web-content/slides/TM3-2.webp). Content words: 10.

```text
Today's Agenda…
Multi-Tape TM
Two Stack Machine
Queue Machine
Non-deterministic TM
2
```

Mapped to:

- part22.md:5: The deck covers four models in this order: the multi-tape TM, the two stack machine, the queue machine and the nondeterministic TM. The course handout adds a fifth model that no slide teaches, the...

Best unmarked candidates:

- part22.md:635 (0.09, Quick Revision: Multi-tape, Two...): Models of this chapter Model What it adds How a one tape TM keeps up Where :- :- :- :- k tape TM k tapes, each head...
- part22.md:1161 (0.05, Quick Revision: Nondeterministic...): Term Also written as Defined at Card text :- :- :- :- multi-tape Turing machine multi-tape TM; multitape Turing...

### TM3-3: Multi-tape Turing Machine

Preview: [../../web-content/slides/TM3-3.webp](../../web-content/slides/TM3-3.webp). Content words: 32.

```text
Multi-tape Turing Machine
The TM is allowed to have k tapes.
It has a separate head in each of the k tapes.
In each transition step, each tape replaces the bit under its
respective head and moves left/right/static.
We can simulate all the k tapes using a single tape.
The contents of the different tapes are written side by side,
separated by some marker symbol.
CS F351 Theory of Computation
3
```

Mapped to:

- part22.md:9: Think about checking whether 0110 is a palindrome, a string that reads the same forwards and backwards, with one tape. The head must walk to the right end to read the last symbol, then walk back...
- part22.md:58: A one tape machine has one head, so it cannot sit on k cells at once. The slide's idea is to write the contents of the k tapes side by side on the one tape, separated by a marker symbol, here ....

Best unmarked candidates:

- part22.md:71 (0.25, Simulating k Tapes on One Tape): , 0 ,1 ,1 ,0 , , ,
- part22.md:77 (0.25, Simulating k Tapes on One Tape): ,0 , 1 ,1 ,0 , ,0 , ,

### TM3-4: Multi-tape Turing Machine…

Preview: [../../web-content/slides/TM3-4.webp](../../web-content/slides/TM3-4.webp). Content words: 29. Flags: check.

```text
Multi-tape Turing Machine…
What if the contents of a tape increases?
For each additional symbol added to a tape we shift the contents on the right
side, to the right by one cell.
How do we keep track of the head positions for each
individual tape?
For each tape symbol, say a, in the original TM we add another symbol a`.
This new symbol is used to keep track of the head position in each tape's
portion.
CS F351 Theory of Computation
4
```

Mapped to:

- part22.md:62: Slide 4 answers the two questions this layout raises.
- part22.md:206: The routine of Simulating k Tapes on One Tape can now run on a real step of the palindrome machine. Step 4 of the trace is a good one, because both tapes grow in it. Tape 1 grows first, so the...
- part22.md:312: One compare step on the single tape After step 10 of the palindrome run on 0110 , tape 1 is 0 110 and tape 2 is 011 0 , in state q 2 . During the run head 1 has visited the blank left of the input...

Best unmarked candidates:

- part22.md:13 (0.35, Multi-tape Turing Machines): A multi-tape Turing machine has k tapes, for a fixed number k 1 , and a separate head on each tape. The slide...
- part22.md:24 (0.34, Multi-tape Turing Machines): tm3-ktape A three tape Turing machine: one finite control, three tapes and one head on each tape.

### TM3-5: Transition function of Multi-tape Turing Machine

Preview: [../../web-content/slides/TM3-5.webp](../../web-content/slides/TM3-5.webp). Content words: 8.

```text
Transition function of Multi-tape Turing Machine
δ : Q × (Γ1 , Γ2 , ………, ΓK) → (Q × (Γ1 , Γ2 , ………, ΓK) × (L,
R, S), (L, R, S), (L, R, S) ----- K times is the transition
function,
In general Q × ΓK → (Q × ΓK × (L, R, S)K is the transition
function
5
```

Mapped to:

- part22.md:38: A rule of a one tape machine names one state, one symbol read, one symbol to write and one move. In part 20 it is written (p, X) = (q, Y, L) : in state p reading X , the machine goes to state q ,...

Best unmarked candidates:

- part22.md:13 (0.29, Multi-tape Turing Machines): A multi-tape Turing machine has k tapes, for a fixed number k 1 , and a separate head on each tape. The slide...
- part22.md:24 (0.26, Multi-tape Turing Machines): tm3-ktape A three tape Turing machine: one finite control, three tapes and one head on each tape.

### TM3-6: Example

Preview: [../../web-content/slides/TM3-6.webp](../../web-content/slides/TM3-6.webp). Content words: 11.

```text
Example
Design a Multi-tape Turing machine for checking whether a binary
string is a palindrome or not.
6
```

Mapped to:

- part22.md:106: Slide 6 asks for a multi-tape machine that checks whether a binary string is a palindrome . A palindrome reads the same from both ends: 0110 , 010 and the empty string are palindromes, and 0100 is...

Best unmarked candidates:

- part22.md:212 (0.10, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:13 (0.10, Multi-tape Turing Machines): A multi-tape Turing machine has k tapes, for a fixed number k 1 , and a separate head on each tape. The slide...

### TM3-7: Two tape palindrome machine, build step 1 of 8

Preview: [../../web-content/slides/TM3-7.webp](../../web-content/slides/TM3-7.webp). Content words: 8. Flags: check.

```text
Multi-Tape Turing Machine
CS F351 Theory of Computation
7
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:22 (0.64, Multi-tape Turing Machines): The slides do not say where the input starts. These notes use the usual convention, an addition from Sipser. The...
- part22.md:212 (0.33, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,

### TM3-8: Two tape palindrome machine, build step 2 of 8

Preview: [../../web-content/slides/TM3-8.webp](../../web-content/slides/TM3-8.webp). Content words: 8. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
8
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:212 (0.33, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:241 (0.22, One Step of the Palindrome Machine...): Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a...

### TM3-9: Two tape palindrome machine, build step 3 of 8

Preview: [../../web-content/slides/TM3-9.webp](../../web-content/slides/TM3-9.webp). Content words: 8. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
9
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:42 (0.62, The Transition Function with k Tapes): Take the two tape palindrome machine of Slide 9 , with k = 2 . In state q 0 , when both heads read a blank, it goes...
- part22.md:212 (0.33, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,

### TM3-10: Two tape palindrome machine, build step 4 of 8

Preview: [../../web-content/slides/TM3-10.webp](../../web-content/slides/TM3-10.webp). Content words: 9. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
10
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:212 (0.32, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:241 (0.22, One Step of the Palindrome Machine...): Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a...

### TM3-11: Two tape palindrome machine, build step 5 of 8

Preview: [../../web-content/slides/TM3-11.webp](../../web-content/slides/TM3-11.webp). Content words: 9. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
11
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:212 (0.32, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:241 (0.22, One Step of the Palindrome Machine...): Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a...

### TM3-12: Two tape palindrome machine, build step 6 of 8

Preview: [../../web-content/slides/TM3-12.webp](../../web-content/slides/TM3-12.webp). Content words: 9. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
12
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:212 (0.32, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:241 (0.22, One Step of the Palindrome Machine...): Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a...

### TM3-13: Two tape palindrome machine, build step 7 of 8

Preview: [../../web-content/slides/TM3-13.webp](../../web-content/slides/TM3-13.webp). Content words: 9. Flags: check.

```text
Multi-Tape Turing Machine…
CS F351 Theory of Computation
13
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...

Best unmarked candidates:

- part22.md:212 (0.32, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:241 (0.22, One Step of the Palindrome Machine...): Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a...

### TM3-14: Two tape palindrome machine, build step 8 of 8

Preview: [../../web-content/slides/TM3-14.webp](../../web-content/slides/TM3-14.webp). Content words: 9. Flags: check.

```text
Multi-Tape Turing Machine…
14
CS F351 Theory of Computation
```

Mapped to:

- part22.md:118: Building the palindrome machine, slide by slide Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges. 1. Copy a 0 ( Slide 7 ). A loop on q 0 :...
- part22.md:149: A machine you have only read is a machine you have not tested, so run it. The rules come from ; keep it in view while you follow the rows.
- part22.md:239: Three runs of the palindrome machine Use the two tape palindrome machine of . For each input, write the run as a table with one row per step, until the machine halts. Each row gives the state,...

Best unmarked candidates:

- part22.md:212 (0.31, One Step of the Palindrome Machine...): ,0 ,1 ,1 , 0 , ,0 ,1 ,1 , ,
- part22.md:216 (0.20, One Step of the Palindrome Machine...): Find. The single tape after the simulator has done step 4.

### TM3-15: Two Stack Machine

Preview: [../../web-content/slides/TM3-15.webp](../../web-content/slides/TM3-15.webp). Content words: 21.

```text
Two Stack Machine
Two stacks: The two stacks store the contents of the tape
on the left side and right side of the tape head respectively.
2 stack machine is the subset of single tape machine and
vice versa.
2 stack machine is equivalent to the single tape turing machine.
CS F351 Theory of Computation
15
```

Mapped to:

- part22.md:341: A pushdown automaton from page B has one stack, and it cannot recognize a nb nc n n 1 . After the stack has counted the a s against the b s, nothing is left to count the c s. Give the machine a...

Best unmarked candidates:

- part22.md:635 (0.13, Quick Revision: Multi-tape, Two...): Models of this chapter Model What it adds How a one tape TM keeps up Where :- :- :- :- k tape TM k tapes, each head...
- part22.md:459 (0.11, Queue Machines): So a machine with two stacks can do everything a queue machine does: it keeps the queue in its two stacks. By Two...

### TM3-16: Queue Machine

Preview: [../../web-content/slides/TM3-16.webp](../../web-content/slides/TM3-16.webp). Content words: 11. Flags: check.

```text
Queue Machine
Can be simulated using two stacks.
Queue machine is equivalent to the turing
machine.
CS F351 Theory of Computation
16
```

Mapped to:

- part22.md:415: A stack gives back the last thing put in. A queue gives back the first thing put in, like a line of people at a counter: you join at the back and leave from the front. Putting a symbol in at the...

Best unmarked candidates:

- part22.md:635 (0.25, Quick Revision: Multi-tape, Two...): Models of this chapter Model What it adds How a one tape TM keeps up Where :- :- :- :- k tape TM k tapes, each head...
- part22.md:644 (0.17, Quick Revision: Multi-tape, Two...): Facts to recall - A k tape transition: : Q == k == Q k == L, R, S k ==. Transition function - When a head moves onto...

### TM3-17: DTM against NTM transitions

Preview: [../../web-content/slides/TM3-17.webp](../../web-content/slides/TM3-17.webp). Content words: 6.

```text
Non-Deterministic Turing Machine
Deterministic TM Non-Deterministic TM
17
```

Mapped to:

- part22.md:653: Every machine so far has exactly one thing to do at each step. This chapter lets a machine choose among several moves, as a nondeterministic finite automaton (NFA) chooses on page A. It asks what...
- part22.md:657: Suppose a machine has to decide whether a number is composite: whether it has a factor other than 1 and itself. A deterministic machine has to search for a factor, for example by trying the...

Best unmarked candidates:

- part22.md:699 (0.09, The Transition Function of an NTM): The new uses the power set . For a set S , the power set 2 S is the set of all subsets of S . For example, if S = 1,...
- part22.md:831 (0.09, Every NTM Has an Equivalent DTM): - Every DTM is an NTM. This direction is trivial, in the slide's word: a DTM rule (q, X) = (p, Y, D) is the NTM rule...

### TM3-18: Non-Deterministic Turing Machine (NTM)…

Preview: [../../web-content/slides/TM3-18.webp](../../web-content/slides/TM3-18.webp). Content words: 21. Flags: check.

```text
Non-Deterministic Turing Machine (NTM)…
Given a TM M and an input w to M, from any configuration
C, M can only move to a unique configuration C`.
However, we can also define a nondeterministic variant in
which the machine can move to multiple configurations.
CS F351 Theory of Computation
18
```

Mapped to:

- part22.md:683: A configuration is a snapshot of the machine: the state, the tape and the head position, written uqv with the head on the first symbol of v ( part 21 ). The slide writes: from any configuration C,...

Best unmarked candidates:

- part22.md:677 (0.13, Machines That May Choose Their Move): A deterministic Turing machine (DTM) is the machine of part 20 : one rule, or none, for each state and symbol. A...
- part22.md:788 (0.10, Accepting by Some Path): - its nodes are the configurations of M on input x ; - there is an arrow from a configuration C 1 to a configuration...

### TM3-19: Transition Function of NTM

Preview: [../../web-content/slides/TM3-19.webp](../../web-content/slides/TM3-19.webp). Content words: 23.

```text
Transition Function of NTM
NTM is defined in the same way as a deterministic TM,
except for the transition function.
The transition function of a NTM is defined as
δ : Q × Γ → 2Q×Γ×{L,R}
In other words, from a single (state, symbol) pair the machine can have
multiple transitions.
CS F351 Theory of Computation
19
```

Mapped to:

- part22.md:695: A deterministic transition function gives one triple (state, symbol to write, move) for each state and symbol. An NTM needs to give a set of triples, possibly with several in it, possibly with...

Best unmarked candidates:

- part22.md:44 (0.16, The Transition Function with k Tapes): (q 0, ( , )) = (q 1, ( , ), (L, S))
- part22.md:50 (0.15, The Transition Function with k Tapes): : Q k Q k L, R, S k

### TM3-20: Example NTM

Preview: [../../web-content/slides/TM3-20.webp](../../web-content/slides/TM3-20.webp). Content words: 3. Flags: needs eyes.

```text
Example of NTM
20
```

Mapped to:

- part22.md:713: Slide 20 gives a small NTM over the input alphabet a , with no language stated. Its states are A (the start), B, C, D and two halting states. The slide names the halting states A1 and R1 and draws...

Best unmarked candidates:

- part22.md:924 (0.21, Example: An NTM for Composite Numbers): Slide 29 asks for an NTM for L = 1 n n is a composite . A composite number is a whole number n that is a product n =...
- part22.md:1048 (0.15, A Full Run on 1111): Accept, reject or loop for the composite NTM For the composite numbers NTM of and , decide whether it accepts,...

### TM3-21: Configuration graphs of a DTM and an NTM

Preview: [../../web-content/slides/TM3-21.webp](../../web-content/slides/TM3-21.webp). Content words: 5. Flags: needs eyes.

```text
Configuration Graphs of DTM and NTM
DTM NTM
21
```

Mapped to:

- part22.md:734: Write every configuration of a run as a node, and draw an arrow from each configuration to each configuration it can move to in one step. The picture is the run's configuration graph. For a...

Best unmarked candidates:

- part22.md:831 (0.21, Every NTM Has an Equivalent DTM): - Every DTM is an NTM. This direction is trivial, in the slide's word: a DTM rule (q, X) = (p, Y, D) is the NTM rule...
- part22.md:764 (0.18, Building a Configuration Graph): Find. Every configuration the graph shows, with the rule that gives it.

### TM3-22: Configuration graph of an NTM fragment

Preview: [../../web-content/slides/TM3-22.webp](../../web-content/slides/TM3-22.webp). Content words: 7. Flags: check.

```text
Configuration Graph of NTM
Non-Deterministic TM Configuration Graph
22
```

Mapped to:

- part22.md:748: Slide 22 builds a real configuration graph from a part of an NTM. It shows states Q, P, R, S, T and U and some of their rules. The arrows without a label that leave the drawn states are rules on...

Best unmarked candidates:

- part22.md:746 (0.14, Configuration Graphs): The NTM picture is a graph, not a tree. Two branches can reach the same configuration, and the graph draws that...
- part22.md:738 (0.14, Configuration Graphs): tm3-config-graphs Configuration graphs of a DTM (a single path from C start to C accept) and of an NTM (branching...

### TM3-23: Configuration of NTM

Preview: [../../web-content/slides/TM3-23.webp](../../web-content/slides/TM3-23.webp). Content words: 23. Flags: check.

```text
Configuration of NTM
Given a nondeterministic TM M and an input w to M, from any
configuration C, M can move to multiple configurations in one
step.
Acceptance criterion: The machine accepts if some sequence of
transitions leads to an accept state.
CS F351 Theory of Computation
23
```

Mapped to:

- part22.md:780: A deterministic machine has one run, so "accepts" means that run ends in q A . An NTM has many runs on the same input, so accepting needs a new rule. The slide writes: Acceptance criterion: The...

Best unmarked candidates:

- part22.md:685 (0.14, One Configuration or Several): A configuration is a snapshot of the machine: the state, the tape and the head position, written uqv with the head...
- part22.md:788 (0.10, Accepting by Some Path): - its nodes are the configurations of M on input x ; - there is an arrow from a configuration C 1 to a configuration...

### TM3-24: Configuration Path

Preview: [../../web-content/slides/TM3-24.webp](../../web-content/slides/TM3-24.webp). Content words: 28. Flags: check.

```text
Configuration Path
Given a Turing machine M and an input x to M, the configuration
graph of M on x, denoted as GM,x is defined as follows: -
the vertices of GM,x are the configurations of the machine M on input x, and
there is an edge from a configuration C1 to a configuration C2 if there is a one step
transition of M from C1 to C2, on the input x.
Hence, it is a graphical representation of the computation of M on x.
A computation path is a path in GM,x starting from the start
configuration.
M accepts x if and only if there is a path from the start configuration to an accept
configuration in GM,x
CS F351 Theory of Computation
24
```

Mapped to:

- part22.md:784: Slide 24 states this with the graph. For a Turing machine M and an input x , the configuration graph G M,x is this graph:

Best unmarked candidates:

- part22.md:1141 (0.08, Quick Revision: Nondeterministic...): NTM definitions - An NTM is the same 7 tuple as a DTM, except : Q == 2 Q L, R ==, the ==power set== of the triples....
- part22.md:746 (0.07, Configuration Graphs): The NTM picture is a graph, not a tree. Two branches can reach the same configuration, and the graph draws that...

### TM3-25: Properties of Configuration Path

Preview: [../../web-content/slides/TM3-25.webp](../../web-content/slides/TM3-25.webp). Content words: 36. Flags: check.

```text
Properties of Configuration Path
If M is deterministic then the outdegree of GM,x is at most one. On the
other hand, if M is nondeterministic then the outdegree can be arbitrary.
A vertex in GM,x has outdegree zero if and only if it corresponds to an accept or reject
configuration.
Technically, GM,x can be infinite, however if the size of the tape is
bounded, then GM,x is finite.
Although by definition GM,x contains all possible configurations, but we will usually
be interested in only those configurations in GM,x that are reachable from the start
configuration.
CS F351 Theory of Computation
25
```

Mapped to:

- part22.md:793: The number of arrows that leave a node is its outdegree . It tells you at once whether the machine has a choice there.

Best unmarked candidates:

- part22.md:1141 (0.10, Quick Revision: Nondeterministic...): NTM definitions - An NTM is the same 7 tuple as a DTM, except : Q == 2 Q L, R ==, the ==power set== of the triples....
- part22.md:791 (0.09, Accepting by Some Path): So the graph is a picture of everything M can do on x . A computation path is a path in G M,x that starts at the...

### TM3-26: Acceptance and Rejection Mechanism

Preview: [../../web-content/slides/TM3-26.webp](../../web-content/slides/TM3-26.webp). Content words: 17.

```text
Acceptance and Rejection Mechanism
Accept
If any branch of the computation accepts, then the NTM will accept.
Reject
If all branches of the computation halt and reject (i.e., no branches accept but all
computations halt), then the NTM will reject
Loop
Computation continues. Some branches in the computation history are infinite.
26
```

Mapped to:

- part22.md:802: A deterministic machine on one input does one of three things: accepts, rejects or runs forever, which is called looping. An NTM has many branches, so the slide says how the branches combine into...

Best unmarked candidates:

- part22.md:1048 (0.08, A Full Run on 1111): Accept, reject or loop for the composite NTM For the composite numbers NTM of and , decide whether it accepts,...
- part22.md:782 (0.06, Accepting by Some Path): A deterministic machine has one run, so "accepts" means that run ends in q A . An NTM has many runs on the same...

### TM3-27: Equivalence of Deterministic and Nondeterministic TMs

Preview: [../../web-content/slides/TM3-27.webp](../../web-content/slides/TM3-27.webp). Content words: 16.

```text
Equivalence of Deterministic and Nondeterministic TMs
Every NTM has an equivalent DTM.
Approach
Simulate N.
Simulate all branches of computation.
Search for any way N can Accept.
27
```

Mapped to:

- part22.md:819: A real computer cannot guess. If NTMs recognized some language no DTM recognizes, no real computer could recognize that language. The slide says this never happens: Every NTM has an equivalent DTM...

Best unmarked candidates:

- part22.md:829 (0.15, Every NTM Has an Equivalent DTM): The slide writes: The class of languages accepted by deterministic TMs is the same as the class of languages...
- part22.md:831 (0.09, Every NTM Has an Equivalent DTM): - Every DTM is an NTM. This direction is trivial, in the slide's word: a DTM rule (q, X) = (p, Y, D) is the NTM rule...

### TM3-28: Equivalence of Deterministic and Nondeterministic TMs

Preview: [../../web-content/slides/TM3-28.webp](../../web-content/slides/TM3-28.webp). Content words: 60.

```text
Equivalence of Deterministic and Nondeterministic TMs
The class of languages accepted by deterministic TMs is the same as the class of
languages accepted by nondeterministic TMs.
One direction is trivial since deterministic TMs are also nondeterministic TMs.
To see the other direction, consider a NDTM N.
We will give the rough sketch of the design of a deterministic TM M, such that L(M) = L(N).
Let x be an input. The machine M essentially does a breadth first search on the
configuration graph GN,x by traversing it in a level wise manner.
M maintains a queue data structure which initially has a start configuration.
In every iteration, M dequeues a configuration and enqueues all its children into the queue.
If an accept configuration is encountered at any stage then them M halts and accepts.
If the queue becomes empty (that is all configurations reachable from the start configuration are
traversed) then M halts and rejects.
CS F351 Theory of Computation
28
```

Mapped to:

- part22.md:827: The slide writes: The class of languages accepted by deterministic TMs is the same as the class of languages accepted by nondeterministic TMs . "Accepted" here means recognized: the claim is that...
- part22.md:834: The DTM M must look at every branch of N , but it can only do one thing at a time. Breadth first search (BFS) is an order in which to visit the configurations. Level 0 is the start configuration,...

Best unmarked candidates:

- part22.md:1161 (0.08, Quick Revision: Nondeterministic...): Term Also written as Defined at Card text :- :- :- :- multi-tape Turing machine multi-tape TM; multitape Turing...
- part22.md:1148 (0.06, Quick Revision: Nondeterministic...): Outcomes and the simulation Outcome of an NTM Condition on its branches Where :- :- :- accept ==some branch...

### TM3-29: More Examples of NTM

Preview: [../../web-content/slides/TM3-29.webp](../../web-content/slides/TM3-29.webp). Content words: 9. Flags: check.

```text
More Examples of NTM
Consider the following language
L = {1n | n is a composite}
Design the NTM for L
29
```

Mapped to:

- part22.md:922: Slide 29 asks for an NTM for L = 1 n n is a composite . A composite number is a whole number n that is a product n = i j with both factors at least 2. So 4 = 2 2 , 6 = 2 3 and 9 = 3 3 are...

Best unmarked candidates:

- part22.md:717 (0.34, An Example NTM): tm3-ntm-example The NTM of TM3-20: from A, reading a, the machine may go to B or to C.
- part22.md:1120 (0.23, A Full Run on 1111): Design an NTM by guess and check Design an NTM for L = 1 n n = k k for some k 1 , the perfect squares in unary, by...

### TM3-30: Approach

Preview: [../../web-content/slides/TM3-30.webp](../../web-content/slides/TM3-30.webp). Content words: 13.

```text
Approach
Consider the following language
L = {1n | n is a composite}
Non-deterministically guess two factors.
Deterministically run the multiplication.
30
```

Mapped to:

- part22.md:926: To show n is composite you need a pair of factors. Finding them takes search, but checking a given pair takes only one multiplication. The slide's approach splits the work that way:...

Best unmarked candidates:

- part22.md:1161 (0.08, Quick Revision: Nondeterministic...): Term Also written as Defined at Card text :- :- :- :- multi-tape Turing machine multi-tape TM; multitape Turing...
- part22.md:942 (0.05, The Guessing Phase): tm3-composite-guess The guessing phase of the composite numbers NTM (TM3-31): it writes =, then the right factor,...

### TM3-31: Composite numbers NTM, guessing phase

Preview: [../../web-content/slides/TM3-31.webp](../../web-content/slides/TM3-31.webp). Content words: 7. Flags: check.

```text
Example…
Consider the following language
L = {1n | n is a composite}
31
```

Mapped to:

- part22.md:936: Slide 31 writes the guess to the left of the input, so the tape ends up as 1 i , x , 1 j = 1 n : two unary factors, a times sign x , an equals sign and the input. The machine moves left the whole...

Best unmarked candidates:

- part22.md:978 (0.24, The Checking Phase): tm3-composite-check The checking phase of the composite numbers NTM (TM3-32), with the slide's correction made: the...
- part22.md:924 (0.21, Example: An NTM for Composite Numbers): Slide 29 asks for an NTM for L = 1 n n is a composite . A composite number is a whole number n that is a product n =...

### TM3-32: Composite numbers NTM, checking phase

Preview: [../../web-content/slides/TM3-32.webp](../../web-content/slides/TM3-32.webp). Content words: 11. Flags: check.

```text
Example……
Consider the following language
L = {1n | n is a composite}
Correction Note: In state F, replace
B, B, L, with, Z, Z, L
32
```

Mapped to:

- part22.md:974: The guess is now on the tape, and Slide 32 checks it with no more choices. The idea is long multiplication in unary. For each 1 of the left factor i , mark j ones of the input, one for each 1 of...

Best unmarked candidates:

- part22.md:940 (0.70, The Guessing Phase): The slides use the same letters for different states on Slide 31 and Slide 32 : B, C, D, E, F, H and I appear on...
- part22.md:1148 (0.62, Quick Revision: Nondeterministic...): Outcomes and the simulation Outcome of an NTM Condition on its branches Where :- :- :- accept ==some branch...

### DC1-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/DC1-1.webp](../../web-content/slides/DC1-1.webp). Content words: 22. Flags: check.

```text
CS F351 Theory of Computation
Decidability Properties of Regular and Context
Free Languages
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part23.md:1: So far every Turing machine has worked on plain strings such as aabb . This chapter hands a Turing machine a whole machine or grammar as its input, and asks questions about it. Does this...

Best unmarked candidates:

- part23.md:699 (0.06, Quick Revision: Decidability of...): Numbers to remember - An NFA with k states gives a DFA with at most == 2 k == states. A NFA - In CNF a string of...
- part23.md:679 (0.06, Quick Revision: Decidability of...): Encodings and the universal TM - A machine is written as a string so that classes of machines become ==languages==....

### DC1-2: Outline

Preview: [../../web-content/slides/DC1-2.webp](../../web-content/slides/DC1-2.webp). Content words: 8. Flags: skipped.

```text
Outline
More examples of Turing Decidable languages
Encoded machines
Turing Machines that operate on encoded machines
2
```

Skipped: outline (agenda) slide; its three items are the headings of this chapter
Mapped to: nothing yet.

Best unmarked candidates:

- part23.md:45 (0.04, The Universal Turing Machine): Slide 4 answers yes. There is a TM U , the universal Turing machine , that takes the encoded description of any TM M...
- part23.md:202 (0.03, Is a DFA's Language Empty: $E_{DFA}$): Notice the direction of the answer: the decider accepts when the DFA accepts nothing . Slide 10 adds: notice that E...

### DC1-3: Machine Encodings

Preview: [../../web-content/slides/DC1-3.webp](../../web-content/slides/DC1-3.webp). Content words: 28.

```text
Machine Encodings
We want to encode a machine as a string!
This allows us to define classes of machines as languages!
Encoding are finite objects and must contain encoding of:
1. List of states
2. Input and tape alphabets
3. Transition function
4. Initial and final states, etc.
Let <M> represent the encoding of machine M
Let <M, w> represent the encoding of machine M and string w
We assume that the machine that uses the encoding can interpret it
3
```

Mapped to:

- part23.md:5: A Turing machine reads only strings from its tape. So if we want a TM to answer "does this DFA accept 0101 ?", the DFA itself must first be written down as a string.

Best unmarked candidates:

- part23.md:679 (0.13, Quick Revision: Decidability of...): Encodings and the universal TM - A machine is written as a string so that classes of machines become ==languages==....
- part23.md:705 (0.04, Quick Revision: Decidability of...): Term Also written as Defined at Card text :- :- :- :- encode encoding; encodings; encoded dc1-encodings To write a...

### DC1-4: Universal Turing Machine

Preview: [../../web-content/slides/DC1-4.webp](../../web-content/slides/DC1-4.webp). Content words: 11.

```text
Universal Turing Machine
There is a Turing Machine U known as Universal Turing Machine that
takes the encoded description of any Turing Machine M and its data x
(<M>, <x>), then simulate M on x.
A universal turing machine can thus simulate any other machine.
4
```

Mapped to:

- part23.md:41: Every TM so far does one job: the a nb n machine of part 20 checks a nb n and nothing else. A real computer is different: one machine runs any program you give it. Can one Turing machine run any...
- part23.md:51: The picture on Slide 4 shows this. A box labelled Universal Turing Machine reads an infinite tape holding 0 ,1 ,0 ,0 ,1 ,1 ,0 ,0 ,0 . Beside it hangs the Turing machine description: a state...

Best unmarked candidates:

- part23.md:49 (0.93, The Universal Turing Machine): Slide 5 repeats the definition and calls U a Turing machine simulator . Slide 4 writes the input as the pair ( M , x...
- part23.md:96 (0.24, The Machine H on Slide 6): So the machine the slide builds is the universal machine U . It accepts exactly the pairs M, w with M accepting w ,...

### DC1-5: Universal Turing Machine

Preview: [../../web-content/slides/DC1-5.webp](../../web-content/slides/DC1-5.webp). Content words: 10. Flags: check.

```text
Universal Turing Machine
A turing machine simulator
There is a Turing machine U known as universal Turing machine that
takes the encoded description of any Turing machine M and its data x
(< M , x >), then simulate M on x.
5
```

Mapped to:

- part23.md:47: Slide 5 repeats the definition and calls U a Turing machine simulator . Slide 4 writes the input as the pair ( M , x ) and Slide 5 as M, x ; both mean the description of M followed by the data x...

Best unmarked candidates:

- part23.md:45 (0.64, The Universal Turing Machine): Slide 4 answers yes. There is a TM U , the universal Turing machine , that takes the encoded description of any TM M...
- part23.md:62 (0.39, The Universal Turing Machine): It is easiest to build U with three tapes, one for each of these things. Part 22 shows how to turn it into a...

### DC1-6: Universal Turing Machine…

Preview: [../../web-content/slides/DC1-6.webp](../../web-content/slides/DC1-6.webp). Content words: 15.

```text
Universal Turing Machine…
Input: <M,w>
Goal: Build another TM called "H", that will output:
"accept" if M accepts w, and
"reject" otherwise
An algorithm for H:
Simulate M on w
H(<M,w>) = accept, if M accepts w
H(<M,w>) = reject, if M does does not accept w
6
```

Mapped to:

- part23.md:86: Slide 6 sets a goal. On input M, w , build a TM called H that outputs "accept" if M accepts w , and "reject" otherwise. The algorithm it gives is: simulate M on w ; H( M, w ) = accept if M accepts...

Best unmarked candidates:

- part23.md:45 (0.40, The Universal Turing Machine): Slide 4 answers yes. There is a TM U , the universal Turing machine , that takes the encoded description of any TM M...
- part23.md:78 (0.37, The Universal Turing Machine): dc1-utm The universal TM U on input M, w : it keeps a copy of M 's tape, state and head, and ends by accepting,...

### DC1-7: ADFA

Preview: [../../web-content/slides/DC1-7.webp](../../web-content/slides/DC1-7.webp). Content words: 16.

```text
ADFA
ADFA = {< D, w> | D is a DFA that accepts string w}
TM M = On input < D, w>, where D is a DFA and w is a string:
1. Simulate D on w
2. If the simulation ends in an accept state of D, then accept <D,w>
else the simulation must end in a reject state of D, so reject <D,w>
Hence, ADFA is decidable
7
```

Mapped to:

- part23.md:102: Now that machines and grammars are strings, questions about them are languages. Each of the next slides takes one question, writes it as a language, and gives a TM that decides it. The work in...

Best unmarked candidates:

- part23.md:242 (0.10, Is a DFA's Language Empty: $E_{DFA}$): Answer. No accept state is reachable, so L(D 2) = and the E DFA decider accepts D 2 .
- part23.md:574 (0.10, Do Two Grammars Generate the Same...): Given. D 1 , with start state q 0 , accept state q 1 and transitions q 0 0 q 0 , q 0 1 q 1 , q 1 0 q 0 , q 1 1 q 1 ....

### DC1-8: ANFA

Preview: [../../web-content/slides/DC1-8.webp](../../web-content/slides/DC1-8.webp). Content words: 17.

```text
ANFA
ANFA = {< B, w> | B is a NFA that accepts string w}
TM N = On input < B, w>, where B is a NFA and w is a string:
1. Convert NFA B to an equivalent DFA C using subset construction procedure
2. Run TM M on < C, w>
3. If M accepts, then accept
else reject
Hence, ANFA is decidable
8
```

Mapped to:

- part23.md:144: A nondeterministic finite automaton (NFA) may have several moves for one symbol, so "simulate it" is not one path any more. The trick on Slide 8 is to turn the NFA into a DFA first and then reuse...

Best unmarked candidates:

- part23.md:179 (0.12, Does a Regular Expression Generate a...): 1. Convert the regular expression R into an equivalent DFA A . Page A shows how: build an NFA piece by piece from R...
- part23.md:112 (0.07, Does a DFA Accept a String: $A_{DFA}$): A DFA = D, w D is a DFA that accepts string w

### DC1-9: AREX

Preview: [../../web-content/slides/DC1-9.webp](../../web-content/slides/DC1-9.webp). Content words: 16.

```text
AREX
AREX = {< R, w> | R is a regular expressions that generates string w}
TM P = On input < R, w>, where R is a Regular Expression and w is a
string:
1. Convert Regular Expression R to an equivalent DFA A
2. Run TM M on < A, w>
3. If M accepts, then accept
else reject
Hence, AREX is decidable
9
```

Mapped to:

- part23.md:169: A regular expression is a third way to describe a regular language, and Slide 9 handles it with the same move: convert, then reuse.

Best unmarked candidates:

- part23.md:154 (0.08, Does an NFA Accept a String: $A_{NFA}$): 1. Convert the NFA B into an equivalent DFA C using the subset construction (page A, the notes on NFA to DFA...
- part23.md:306 (0.07, Does a Grammar Generate a String:...): A CFG = G, w G is a CFG that generates string w

### DC1-10: EDFA

Preview: [../../web-content/slides/DC1-10.webp](../../web-content/slides/DC1-10.webp). Content words: 19.

```text
EDFA
EDFA = {< D> | D is a DFA and L(D) = ∅}
TM T = On input < D>, where D is a DFA:
1.Check if there is any path in the DFA from the start state to an
accept using BFS.
2. If no such path exist then accept else reject
Notice that EDFA is a language:
It's a set of strings
Each string is an encoded DFA
10
```

Mapped to:

- part23.md:185: Now the question is about a whole language, not one string. Does a DFA accept anything at all? Trying strings one by one never ends when the answer is "nothing", because there are infinitely many...

Best unmarked candidates:

- part23.md:567 (0.12, Do Two Grammars Generate the Same...): A decider for "accepts every string" Let ALL DFA = D D is a DFA and L(D) = , the DFAs that accept every string over...
- part23.md:574 (0.10, Do Two Grammars Generate the Same...): Given. D 1 , with start state q 0 , accept state q 1 and transitions q 0 0 q 0 , q 0 1 q 1 , q 1 0 q 0 , q 1 1 q 1 ....

### DC1-11: EQDFA

Preview: [../../web-content/slides/DC1-11.webp](../../web-content/slides/DC1-11.webp). Content words: 16.

```text
EQDFA
EQDFA = {< A, B> | A and B are DFAs and L(A) = L(B)}
TM F = On input < A, B>, where A and B are DFAs:
1. Construct a DFA C such that L(C) = (L(A) ∩ L(B)') ∪ (L(A)' ∩ L(B))
2. Run TM T on input <C> to see if C is empty
3. If T accepts, accept
1. else reject
L(C) is the symmetric difference of L(A) and L(B)
L(C) = ∅ iff L(A) = L(B)
11
```

Mapped to:

- part23.md:244: Two DFAs may look completely different and still accept the same strings. We cannot compare them string by string, since there are infinitely many. Slide 11 turns the question into an emptiness...

Best unmarked candidates:

- part23.md:699 (0.11, Quick Revision: Decidability of...): Numbers to remember - An NFA with k states gives a DFA with at most == 2 k == states. A NFA - In CNF a string of...
- part23.md:195 (0.09, Is a DFA's Language Empty: $E_{DFA}$): The slide's TM T , here the E DFA decider, on input D :

### DC1-12: ACFG

Preview: [../../web-content/slides/DC1-12.webp](../../web-content/slides/DC1-12.webp). Content words: 24.

```text
ACFG
ACFG = {< G, w> | G is a CFG that generates string w }
TM S = On input < G, w>, where G is a CFG and w is a string:
1. Convert G to an equivalent grammar in Chomsky Normal Form (CNF) (say
G`)
1. If w = ∈, then ∃ exist a derivation of w w.r.t. G` having 1 step.
2. If w ≠ ∈, then ∃ exist a derivation of w w.r.t. G` having 2|w|-1 steps.
2. List all derivations with 2n-1 steps, where |w| = n
3. If any of these derivations generate w, then accept
else reject
12
```

Mapped to:

- part23.md:302: Now grammars. A grammar's derivations can go on for ever: with the rules S SS and S , the derivation S SS SSS never has to stop. So "try derivations until one gives w " never halts when w is not...

Best unmarked candidates:

- part23.md:550 (0.11, Do Two Grammars Generate the Same...): Why the A CFG decider needs Chomsky normal form A classmate skips step 1 of the A CFG decider. On input G, w they...
- part23.md:554 (0.09, Do Two Grammars Generate the Same...): Answer. On G, b the classmate's machine never halts. Every length has more derivations to list, and none ever ends...

### DC1-13: ECFG

Preview: [../../web-content/slides/DC1-13.webp](../../web-content/slides/DC1-13.webp). Content words: 26.

```text
ECFG
ECFG = {< G> | G is a CFG and L(G) = ∅ }
TM R = On input < G>, where G is a CFG:
1. Mark all terminal symbols in G
2. Repeat until no new variables get marked:
Mark all occurrences of any variable that is the LHS of a rule whose entire RHS is
marked
Example: if A → PQR is a rule and P, Q, and R are all marked, then mark all occurrences of A
in G
3. If the start symbol is not marked, then accept
else reject
13
```

Mapped to:

- part23.md:369: Does a grammar generate any string at all? As with E DFA , testing strings one by one never ends when the answer is no. The way out is to work backwards from the terminals and find out which...

Best unmarked candidates:

- part23.md:503 (0.07, Do Two Grammars Generate the Same...): Given. The four rule lines of G Q above; start S ; terminals a , b , c . Find. The marks after each pass, the...
- part23.md:705 (0.04, Quick Revision: Decidability of...): Term Also written as Defined at Card text :- :- :- :- encode encoding; encodings; encoded dc1-encodings To write a...

### DC1-14: EQCFG

Preview: [../../web-content/slides/DC1-14.webp](../../web-content/slides/DC1-14.webp). Content words: 8.

```text
EQCFG
EQCFG = {< G1, G2> | G1 and G2 are two CFGs and L(G1) = 𝐿(G2)}
Not Decidable
Is EQCFG Turing Recognizable ?
14
```

Mapped to:

- part23.md:431: For DFAs, equality was decided by building the symmetric difference and testing it for emptiness. The natural next question is whether the same works for grammars.

Best unmarked candidates:

- part23.md:705 (0.03, Quick Revision: Decidability of...): Term Also written as Defined at Card text :- :- :- :- encode encoding; encodings; encoded dc1-encodings To write a...
- part23.md:96 (0.01, The Machine H on Slide 6): So the machine the slide builds is the universal machine U . It accepts exactly the pairs M, w with M accepting w ,...

### DC2-1: Closure Properties of Decidable and

Preview: [../../web-content/slides/DC2-1.webp](../../web-content/slides/DC2-1.webp). Content words: 6.

```text
Closure Properties of Decidable and
Turing Recognizable Languages
```

Mapped to:

- part24.md:1: Suppose you already have a machine for one language and a machine for another. Can you build, without starting from scratch, a machine for the strings in either language, or in both? This chapter...

Best unmarked candidates:

- part24.md:456 (0.24, Quick Revision: Closure Properties): The complement theorem - L is decidable ==if and only if== L and L are both Turing recognizable. The theorem - The...
- part24.md:447 (0.24, Quick Revision: Closure Properties): Which class is closed under which operation Operation Decidable Turing recognizable Where :- :- :- :- union ==yes==:...

### DC2-2: Union for Decidable Languages

Preview: [../../web-content/slides/DC2-2.webp](../../web-content/slides/DC2-2.webp). Content words: 30. Flags: check.

```text
Union for Decidable Languages
Decidable languages are closed under union
Suppose L1 and L2 are two decidable languages accepted by halting TMs M1
and M2 respectively.
The machine M for L1 ∪ L2 will be designed as follows:
Given an input x, simulate M1 on x.
If M1 accepts then accept, else simulate M2 on x. If M2 accepts
then accept else reject.
Hence, L(M) = L1 ∪ L2
start equation union
CS F351 Theory of Computation
2
```

Mapped to:

- part24.md:5: Take two languages that halting machines decide, and ask for a machine for their union. Each machine always stops with a yes or a no, so the simplest plan works: ask one, then ask the other.
- part24.md:233: These questions use the machines of this chapter; each one needs a machine or a count of steps written out.

Best unmarked candidates:

- part24.md:144 (0.22, Complement of Decidable Languages): Slide DC2-7 assumes that L is decidable via a halting TM M . The machine M' , on input x , simulates M on x . The...
- part24.md:148 (0.13, Complement of Decidable Languages): Here the promise that M halts is what makes "else accept" work. If M were only a recognizer and looped on some x L ,...

### DC2-3: Union for Turing Recognizable Languages

Preview: [../../web-content/slides/DC2-3.webp](../../web-content/slides/DC2-3.webp). Content words: 35.

```text
Union for Turing Recognizable Languages
Now suppose L1 and L2 are two Turing recognizable languages
accepted by TMs M1 and M2 respectively.
Since L1 and L2 are Turing recognizable languages, therefore for strings that
do not belong to these languages, the corresponding machines may not even
halt.
The previous design of machine will not work because we can
have a scenario where M2 accepts x but M1 loops forever.
CS F351 Theory of Computation
3
```

Mapped to:

- part24.md:19: Now drop the promise that the machines stop. Slide DC2-3 takes two Turing recognizable languages L 1 and L 2 , with TMs M 1 and M 2 such that L(M 1) = L 1 and L(M 2) = L 2 . The slide writes: for...

Best unmarked candidates:

- part24.md:39 (0.22, Running Two Machines in Parallel): After one machine rejects, M simply goes on with the other alone, because that one may still accept. So L(M) = L 1 L...
- part24.md:43 (0.20, Running Two Machines in Parallel): dc2-union-machines Two ways to combine M 1 and M 2 for a union: one after the other, which needs halting machines...

### DC2-4: Union for Turing Recognizable Languages...

Preview: [../../web-content/slides/DC2-4.webp](../../web-content/slides/DC2-4.webp). Content words: 37. Flags: check.

```text
Union for Turing Recognizable Languages...
Design of Machine M: Simultaneously simulate M1 and M2 on
input x.
In other words, we design a machine M that executes one step of M1, followed by
one step of M2, then again one step of M1 and so on.
If either M1 or M2 accept x then M must accept.
If both reject, then M should reject.
Similarly, if one machine rejects and another machine goes into an infinite loop,
then machine M must go into an infinite loop.
Hence, L(M) = L1 ∪ L2
start equation union
CS F351 Theory of Computation
4
```

Mapped to:

- part24.md:29: Slide DC2-4 builds the machine that takes turns. The slide writes: Design of Machine M: Simultaneously simulate M 1 and M 2 on input x. It then says what "simultaneously" means: M executes one...

Best unmarked candidates:

- part24.md:23 (0.35, Union of Turing Recognizable Languages): So the machine of DC2-2 breaks. The slide writes: The previous design of machine will not work because we can have a...
- part24.md:21 (0.34, Union of Turing Recognizable Languages): Now drop the promise that the machines stop. Slide DC2-3 takes two Turing recognizable languages L 1 and L 2 , with...

### DC2-5: Concatenation for Turing Recognizable Languages

Preview: [../../web-content/slides/DC2-5.webp](../../web-content/slides/DC2-5.webp). Content words: 30. Flags: check.

```text
Concatenation for Turing Recognizable Languages
Suppose L1 and L2 are two Turing recognizable languages accepted by
TMs M1 and M2 respectively.
The design of TM M for input x is as follows
Non-deterministically partition x = x1 x2
Simulate M1 on x1. If M1 rejects, then reject
if M1 accepts then simulate M2 on x2.
if M2 accepts then accept else reject.
Hence L(M) = L1. L2
5
CS F351 Theory of Computation
```

Mapped to:

- part24.md:79: Joining two languages end to end gives a new kind of problem. The machine is given one string and must find where the first part ends. The concatenation L 1 L 2 is the set of strings x 1x 2 with x...

Best unmarked candidates:

- part24.md:133 (0.25, Intersection of Turing Recognizable...): 1. Simulate M 1 on x . If M 1 rejects, then reject. 2. If M 1 accepts, simulate M 2 on x . If M 2 accepts then...
- part24.md:131 (0.17, Intersection of Turing Recognizable...): Slide DC2-6 takes recognizers M 1 and M 2 for L 1 and L 2 . The machine M on input x :

### DC2-6: Intersection for Turing Recognizable Languages

Preview: [../../web-content/slides/DC2-6.webp](../../web-content/slides/DC2-6.webp). Content words: 27. Flags: check.

```text
Intersection for Turing Recognizable Languages
Suppose L1 and L2 are two turing recognizable languages via TMs
M1 and M2 respectively.
The design of TM M on input x is as follows:
Simulate M1 on x. If M1 rejects, then reject.
If M1 accepts, then simulate M2 on x, if M2 accepts then accept, else
reject.
Hence, L(M) = L1 ∩ L2
start equation intersection
CS F351 Theory of Computation
6
```

Mapped to:

- part24.md:127: For the intersection L 1 L 2 , the strings in both languages, the machine must hear "yes" from both. Here a loop does no harm, as the steps below show.

Best unmarked candidates:

- part24.md:89 (0.21, Concatenation of Turing Recognizable...): 1. Nondeterministically partition x = x 1x 2 : each branch picks one place to cut. 2. Simulate M 1 on x 1 . If M 1...
- part24.md:87 (0.19, Concatenation of Turing Recognizable...): Slide DC2-5 uses a nondeterministic TM M . On input x it does this:

### DC2-7: Complement under Decidable Languages

Preview: [../../web-content/slides/DC2-7.webp](../../web-content/slides/DC2-7.webp). Content words: 20.

```text
Complement under Decidable Languages
Assume L is decidable via a halting TM M
The design of M` is as follows:
For input x, simulate M on x.
If M accepts then reject else accept.
Hence L(M`) = L`
CS F351 Theory of Computation
7
```

Mapped to:

- part24.md:140: The complement of L is the set of all strings over the same alphabet that are not in L . These notes write it L ; the slides write L (L with a backquote), and they name the machine for it M ,...

Best unmarked candidates:

- part24.md:11 (0.20, Union of Decidable Languages): Slide DC2-2 proves it by building the machine. M 1 and M 2 are halting TMs (machines that accept or reject every...
- part24.md:174 (0.15, The Complement Theorem): Only if: decidable gives two recognizers. If L is decidable, then L is Turing recognizable, because a halting TM is...

### DC2-8: Complement under Turing Recognizable Languages

Preview: [../../web-content/slides/DC2-8.webp](../../web-content/slides/DC2-8.webp). Content words: 13.

```text
Complement under Turing Recognizable Languages
Turing recognizable languages are not closed
under complement operation.
Theorem: A language L is decidable if both L and
L` are Turing recognizable.
CS F351 Theory of Computation
8
```

Mapped to:

- part24.md:150: Slide DC2-8 makes two statements. The first: Turing recognizable languages are not closed under complement operation. There is a Turing recognizable language whose complement is not Turing...
- part24.md:154: A recognizer for L says "yes" for the strings in L but may say nothing for the others. A recognizer for L says "yes" for exactly those others. Each one covers the silence of the other.

Best unmarked candidates:

- part24.md:174 (0.31, The Complement Theorem): Only if: decidable gives two recognizers. If L is decidable, then L is Turing recognizable, because a halting TM is...
- part24.md:226 (0.22, The Complement Theorem): A consequence that later parts use: if L is Turing recognizable but not decidable, then L is not Turing...

### DC2-9: Proof Idea

Preview: [../../web-content/slides/DC2-9.webp](../../web-content/slides/DC2-9.webp). Content words: 31.

```text
Proof Idea
If L is decidable then it is Turing recognizable. Moreover, since decidable
languages are closed under complement, L` is also Turing recognizable.
Suppose L is Turing recognizable via a TM M and L is Turing recognizable via a TM M`
Given an input x, simulate x on both the machines M and M`
simultaneously
If M accepts then accept and if M` accepts then reject.
Observe that since the string x either belongs to L` or L therefore one of the two machines
must accept x.
CS F351 Theory of Computation
9
```

Mapped to:

- part24.md:170: Slide DC2-9 , headed "Proof Idea", proves the two directions.

Best unmarked candidates:

- part24.md:144 (0.15, Complement of Decidable Languages): Slide DC2-7 assumes that L is decidable via a halting TM M . The machine M' , on input x , simulates M on x . The...
- part24.md:164 (0.13, The Complement Theorem): The complement theorem L is decidable both L and L are Turing recognizable.

### DC2-10: Unrestricted Grammars (Type 0 Grammars)

Preview: [../../web-content/slides/DC2-10.webp](../../web-content/slides/DC2-10.webp). Content words: 19.

```text
Unrestricted Grammars (Type 0 Grammars)
G = (Σ,V,S,P), where
Σ is the set of terminal symbols,
V is the set of non-terminal/variable symbols (V ∩ Σ = ∅),
start equation empty set
S ∈ V is the start symbol, and
P is a finite set of rules or productions.
Each production is of the form α → β for any α, β ∈ (V ∪ Σ)*
with α containing at least one non-terminal symbol.
Such a production can also be written as γAδ → β for any β, γ, δ ∈ (V ∪Σ)* ,
and for any A ∈ V.
10
```

Mapped to:

- part24.md:463: The context-free grammars of page B have a single variable on the left of every rule. So a rule can never look at the symbols around the variable it rewrites. That is why no context-free grammar...
- part24.md:467: Slide DC2-10 , headed "Unrestricted Grammars (Type 0 Grammars)", defines the grammar as a tuple G = ( , V, S, P) :

Best unmarked candidates:

- part24.md:850 (0.19, Quick Revision: Unrestricted...): Term Also written as Defined at Card text :- :- :- :- closed under closure; closed dc2-union-decidable A class of...
- part24.md:488 (0.16, A Grammar for a^n b^n c^n): Slide DC2-11 designs an unrestricted grammar for L = a nb nc n n > 0 . The slide writes the start symbol S (S with a...

### DC2-11: Example

Preview: [../../web-content/slides/DC2-11.webp](../../web-content/slides/DC2-11.webp). Content words: 21.

```text
Example
Design an unrestricted grammar for the following language
L = {anbncn | n > 0}.
S`→FS
S→ABCS | ABC
CA→AC, BA→AB, CB→BC
A→a
aA→aa, aB→ab, bB→bb, bC→bc, cC→cc
FA→a
11
```

Mapped to:

- part24.md:486: Slide DC2-11 designs an unrestricted grammar for L = a nb nc n n > 0 . The slide writes the start symbol S (S with a backquote), here S' . Its rules, grouped by their job:
- part24.md:657: These questions use the grammars of DC2-11 and DC2-12 and the functions of the last section.

Best unmarked candidates:

- part24.md:562 (0.34, A Second Example, and Where It Fails): The rules on the slide are S' FS , S ABCS ABC , the three swaps CA AC , BA AB , CB BC , and these conversions:
- part24.md:570 (0.27, A Second Example, and Where It Fails): So the intended plan is the plan of DC2-11: build, sort, and convert A nB nC n left to right into a n , then n free...

### DC2-12: More Examples……

Preview: [../../web-content/slides/DC2-12.webp](../../web-content/slides/DC2-12.webp). Content words: 20.

```text
More Examples……
Design an unrestricted grammar for the following language
L = {anwnan | w= {a,b}+ n > 0}.
S`→ FS
S→ABCS|ABC
CA→AC
BA→AB
CB→BC
FA→ a, aA→ aa
aB→aa, aB→ab
bB→ba, bB→bb
bC→ba, aC→aa
12
```

Mapped to:

- part24.md:558: Slide DC2-12 asks for a grammar for a second language and uses the same build and sort rules with new conversion rules. Its language is printed as L = a nw na n w = a,b +, n > 0 . Read literally,...

Best unmarked candidates:

- part24.md:490 (0.28, A Grammar for a^n b^n c^n): Group Rules Job :- :- :- Start S' FS put a marker F at the front Build S ABCS ABC make n copies of ABC , so equal...
- part24.md:518 (0.23, A Grammar for a^n b^n c^n): Line Sentential form Rule used :- :- :- 0 S' start symbol 1 FS S' FS 2 FABCS S ABCS 3 FABCABC S ABC 4 FABACBC CA AC...

### DC2-13: Summary

Preview: [../../web-content/slides/DC2-13.webp](../../web-content/slides/DC2-13.webp). Content words: 8.

```text
Summary
Given an unrestricted grammar G, there exists a
Turing machine M such that L (M) = L (G).
Given a Turing machine M, there exists an
unrestricted grammar G such that L (G) = L (M).
13
```

Mapped to:

- part24.md:586: The two examples show a grammar sorting and checking, as a machine does. Slide DC2-13 says that the two models are equally strong. The slide writes: Given an unrestricted grammar G, there exists a...

Best unmarked candidates:

- part24.md:469 (0.12, Unrestricted Grammars and Turing...): Slide DC2-10 , headed "Unrestricted Grammars (Type 0 Grammars)", defines the grammar as a tuple G = ( , V, S, P) :
- part24.md:482 (0.10, Unrestricted Grammars and Turing...): Rules with context A rule of an unrestricted grammar can look at the symbols around the one it rewrites, and can...

### UD1-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/UD1-1.webp](../../web-content/slides/UD1-1.webp). Content words: 17. Flags: check.

```text
CS F351 Theory of Computation
Undecidability
Instructor: Shashank Gupta
Associate Professor
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part25.md:1: Most languages met so far, such as a nb n , the palindromes and A DFA , have had a Turing machine that decides them. This chapter shows that the luck runs out. Some languages have no recognizer at...

Best unmarked candidates:

- part25.md:49 (0.02, Writing Every Turing Machine as a Number): The slide writes: If a natural number does not correspond to any TM then associate it with some fixed TM (say a TM...
- part25.md:327 (0.02, Questions on Undecidability): The number of a machine, both ways Machines are numbered as on Slide 4: put a 1 in front of the bit string and read...

### UD1-2: Undecidability

Preview: [../../web-content/slides/UD1-2.webp](../../web-content/slides/UD1-2.webp). Content words: 20.

```text
Undecidability
Church-Turing Thesis: Anything that can be computed can be
computed using a Turing machine.
The Church-Turing thesis essentially says that our notion of
algorithms as being a step-by-step procedure of solving a
problem, is the same as that of Turing machine algorithms.
CS F351 Theory of Computation
2
```

Mapped to:

- part25.md:5: A proof that "no Turing machine answers this question" would matter little if some other kind of computer could answer it. So before proving limits of Turing machines, the course states why those...

Best unmarked candidates:

- part25.md:508 (0.31, Questions on Undecidability): What the Church-Turing thesis claims A classmate says: "The Church-Turing thesis is proved in this course:...
- part25.md:527 (0.27, Quick Revision: Undecidability): Definitions and numbers - The Church-Turing thesis: anything that can be computed can be computed by ==a Turing...

### UD1-3: Representing Turing Machine

Preview: [../../web-content/slides/UD1-3.webp](../../web-content/slides/UD1-3.webp). Content words: 35. Flags: check.

```text
Representing Turing Machine
Every TM has a finite description (states, transition function, etc.).
A TM can be represented using a finite string consisting of symbols from some finite
alphabet.
It can be converted into a binary string.
Description of a TM can be thought of as a finite string over {0, 1}.
If the description contains k different symbols, then for each symbol associate a string
over {0, 1}
Replace every symbol by its corresponding bit string.
We get a string over {0, 1} for every TM.
We denote this description of a TM M as <M> which implies the encodings of M.
CS F351 Theory of Computation
3
```

Mapped to:

- part25.md:21: To argue about all Turing machines at once, we want to line them up in one list: a first machine, a second, a third, and so on. A machine is a picture of states and arrows, which cannot be lined...

Best unmarked candidates:

- part25.md:51 (0.08, Writing Every Turing Machine as a Number): After this rule, two things hold, as the slide says. Every natural number corresponds to some TM , its own machine...
- part25.md:327 (0.07, Questions on Undecidability): The number of a machine, both ways Machines are numbered as on Slide 4: put a 1 in front of the bit string and read...

### UD1-4: Representing Turing Machine...

Preview: [../../web-content/slides/UD1-4.webp](../../web-content/slides/UD1-4.webp). Content words: 44.

```text
Representing Turing Machine...
Using the bit string representation described earlier, we can associate
a natural number to every bit string in the following natural way.
Append a 1 to the left of the string (to distinguish between preceding 0's) and convert
it to decimal.
If a natural number does not correspond to any TM then associate it
with some fixed TM (say a TM that accepts all strings).
By the above scheme, every natural number corresponds to some TM and for every
TM there is at least one natural number representing it.
For i ≥ 1, let Mi denote the i-th TM. This gives us a surjective function from natural
numbers to the set of all TMs.
CS F351 Theory of Computation
4
```

Mapped to:

- part25.md:29: Slide 4 turns each bit string into a natural number. Reading the bit string as a binary number does not quite work: 01 and 1 would both be the number 1, so the leading zeros would be lost. The...
- part25.md:323: These questions use the numbering of Turing machines, the diagonal argument, the proposition about complements and the halting problem.

Best unmarked candidates:

- part25.md:73 (0.53, A Language No Turing Machine Recognizes): Shortest first is needed. Pure dictionary order would put 0, 00, 000, first, and the string 1 would never get a...
- part25.md:65 (0.08, A Language No Turing Machine Recognizes): There are as many Turing machines as natural numbers, one list M 1, M 2, M 3, . Each recognizes one language. Is...

### UD1-5: Non-Turing Recognizable Language

Preview: [../../web-content/slides/UD1-5.webp](../../web-content/slides/UD1-5.webp). Content words: 22. Flags: check.

```text
Non-Turing Recognizable Language
There exists a language that is not Turing
recognizable.
Proof
Let s1, s2, . . . be the lexicographic ordering of all
binary strings.
Define Ld = {si | Mi does not accept si }.
5 CS F351 Theory of Computation
```

Mapped to:

- part25.md:63: There are as many Turing machines as natural numbers, one list M 1, M 2, M 3, . Each recognizes one language. Is every language one of them? Slide 5 says no: There exists a language that is not...

Best unmarked candidates:

- part25.md:224 (0.07, The Complement of A_TM): - A TM is undecidable ( A TM Is Undecidable ); - A TM is Turing recognizable ( The Language A TM ); - hence, A TM is...
- part25.md:242 (0.07, Relationship of the Classes): co-Turing recognizable = L L is Turing recognizable

### UD1-6: Concept of Diagonalization

Preview: [../../web-content/slides/UD1-6.webp](../../web-content/slides/UD1-6.webp). Content words: 21. Flags: check.

```text
Concept of Diagonalization
Ld = {si | Mi does not accept si }
Consider the following Matrix Oij
S1 S2 S3 …. …. ….
M1 1 0 0
M2 1 1 0
M3 0 1 0
….
….
….
Oij = 1 if Mi accepts Sj
Oij = 0 otherwise.
Add strings sj s.t. Ojj = 0
6
```

Mapped to:

- part25.md:83: Slide 6 puts all the machines and all the strings into one table. Row i is the machine M i , column j is the string s j , and the entry is

Best unmarked candidates:

- part25.md:550 (0.03, Quick Revision: Undecidability): Term Also written as Defined at Card text :- :- :- :- Church-Turing thesis Church Turing thesis ud1-church-turing...
- part25.md:535 (0.03, Quick Revision: Undecidability): Which language is where Language Turing recognizable? Decidable? Where :- :- :- :- L d ==no== no Diagonalization A...

### UD1-7: Non-Turing Recognizable Language…

Preview: [../../web-content/slides/UD1-7.webp](../../web-content/slides/UD1-7.webp). Content words: 23. Flags: check.

```text
Non-Turing Recognizable Language…
Suppose Ld is Turing recognizable.
Then, there is a TM Mi such that Ld = L(Mi ) (that is, Mi is the i-th TM
in the sequence defined earlier).
Now, Mi accepts si ⇒ si does not belong to Ld ⇒ si does
not belong to L(Mi ) ⇒ Mi does not accept si.
Therefore, we have a contradiction and hence, Ld is not Turing
recognizable.
CS F351 Theory of Computation
7
```

Mapped to:

- part25.md:127: The check above works for three rows, and the same move works for every row: L d was built to disagree with machine M i on the string s i . Slide 7 turns this into a proof by contradiction.

Best unmarked candidates:

- part25.md:494 (0.52, Questions on Undecidability): Answer. (a) decidable; (b) Turing recognizable only; (c) co-Turing recognizable only; (d) co-Turing recognizable...
- part25.md:224 (0.07, The Complement of A_TM): - A TM is undecidable ( A TM Is Undecidable ); - A TM is Turing recognizable ( The Language A TM ); - hence, A TM is...

### UD1-8: Undecidable Languages

Preview: [../../web-content/slides/UD1-8.webp](../../web-content/slides/UD1-8.webp). Content words: 17. Flags: check.

```text
Undecidable Languages
Consider the language
ATM = {<M, w> | M accepts w}.
It is easy to show that ATM is Turing recognizable.
Given an input <M,w>
Simulate M on w.
if M accepts w, then accept and
if M rejects w, then reject.
CS F351 Theory of Computation
8
```

Mapped to:

- part25.md:144: L d is a strange language, built only to beat the list. The next language is a question everyone wants answered: given a machine and a string, does the machine accept the string? Slide 8 defines

Best unmarked candidates:

- part25.md:160 (0.30, A_TM Is Undecidable): Suppose A TM is decidable. Then there is a halting TM H that, on input M, w , accepts if M accepts w and rejects if...
- part25.md:162 (0.29, A_TM Is Undecidable): ud1-h-box The supposed decider H for A TM (UD1-9): input the pair of M and w, an accept exit when M accepts w and a...

### UD1-9: Theorem: ATM is undecidable.

Preview: [../../web-content/slides/UD1-9.webp](../../web-content/slides/UD1-9.webp). Content words: 15. Flags: check.

```text
Theorem: ATM is undecidable.
Suppose ATM is decidable.
Then there exists a halting TM H that on input <M, w>,
accepts if M accepts w and rejects if M does not accept w.
CS F351 Theory of Computation
9
```

Mapped to:

- part25.md:156: Could a cleverer machine than the simulator decide A TM , by spotting the loops in advance? Slide 9 proves that no machine can. The proof is by contradiction again, and it reuses the trick of the...

Best unmarked candidates:

- part25.md:433 (0.54, Questions on Undecidability): N on three different inputs Assume, as on Slide 9, a halting TM H that decides A TM , and build N from it as on...
- part25.md:280 (0.14, Building a Decider for A_TM from One...): The machine H' on input the pair of M and w H' has H built in. 1. Input. Read M, w , where M is a TM and w a string....

### UD1-10: Design of N...

Preview: [../../web-content/slides/UD1-10.webp](../../web-content/slides/UD1-10.webp). Content words: 25. Flags: check.

```text
Design of N...
Using H, construct another machine N as follows:
Input: <M>
Simulate H on <M,<M>>. (A description of H is included into the machine N.)
If H rejects then accept else reject.
Note that the machine H is a halting TM, hence N is also a halting
TM. Now consider what happens when the machine N is provided
with the input <N>.
CS F351 Theory of Computation
10
```

Mapped to:

- part25.md:170: Slide 10 uses H to build a new machine N .

Best unmarked candidates:

- part25.md:433 (0.55, Questions on Undecidability): N on three different inputs Assume, as on Slide 9, a halting TM H that decides A TM , and build N from it as on...
- part25.md:192 (0.18, A_TM Is Undecidable): Now the slide asks the question that breaks it: what happens when the machine N is provided with the input <N >?...

### UD1-11: N accepts <N> ⇐⇒ H rejects <N,<N>> ⇐⇒ N does not accept <N> This is a

Preview: [../../web-content/slides/UD1-11.webp](../../web-content/slides/UD1-11.webp). Content words: 7.

```text
N accepts <N> ⇐⇒ H rejects <N,<N>> ⇐⇒ N does not accept <N> This is a
contradiction.
Hence ATM is undecidable.
11
```

Mapped to:

- part25.md:188: Now the slide asks the question that breaks it: what happens when the machine N is provided with the input <N >? redraws Slide 11 .

Best unmarked candidates:

- part25.md:441 (0.13, Questions on Undecidability): Given. H accepts M, w when M accepts w and rejects it otherwise, always halting. N on M runs H on M, M and answers...
- part25.md:174 (0.11, A_TM Is Undecidable): The machine N built from H N takes one input, the encoding M of a machine. 1. Make the pair. Write M, M : the...

### UD1-12: Important Points to Remember…

Preview: [../../web-content/slides/UD1-12.webp](../../web-content/slides/UD1-12.webp). Content words: 15. Flags: check.

```text
Important Points to Remember…
We have
ATM is undecidable
ATM is Turing recognizable
Hence, ATM ` is not Turing recognizable
Proposition: If a language L is undecidable and Turing
recognizable then L` is not Turing recognizable.
CS F351 Theory of Computation
12
```

Mapped to:

- part25.md:220: We now know two facts about A TM that pull in opposite directions. Slide 12 puts them together:

Best unmarked candidates:

- part25.md:420 (0.55, Questions on Undecidability): Answer. H TM is Turing recognizable and undecidable, so by the proposition of Slide 12 its complement H TM is not...
- part25.md:242 (0.11, Relationship of the Classes): co-Turing recognizable = L L is Turing recognizable

### UD1-13: Relationship Summary of Various Classes

Preview: [../../web-content/slides/UD1-13.webp](../../web-content/slides/UD1-13.webp). Content words: 14. Flags: check.

```text
Relationship Summary of Various Classes
co-Turing recognizable = {L | L` is Turing recognizable}.
A TM ATM
13 CS F351 Theory of Computation
```

Mapped to:

- part25.md:238: With A TM and its complement placed, the languages of the whole course fit into one picture. Slide 13 first defines one more class:

Best unmarked candidates:

- part25.md:490 (0.54, Questions on Undecidability): Placing languages in the class picture Place each language in the picture of Slide 13 (Turing recognizable only,...
- part25.md:232 (0.07, The Complement of A_TM): Proposition (UD1-12) If a language L is undecidable and Turing recognizable, then L is not Turing recognizable.

### UD1-14: Halting Problem

Preview: [../../web-content/slides/UD1-14.webp](../../web-content/slides/UD1-14.webp). Content words: 16. Flags: check.

```text
Halting Problem
The halting problem is defined as
HTM = {<M, w> | M halts on w}
Let us show the undecidability of the halting problem by
proving that if the halting problem is decidable then ATM is also
decidable
CS F351 Theory of Computation
14
```

Mapped to:

- part25.md:264: A programmer would often like to know whether a program halts on its input, before running it forever. For Turing machines this question is a language too. Slide 14 defines

Best unmarked candidates:

- part25.md:280 (0.18, Building a Decider for A_TM from One...): The machine H' on input the pair of M and w H' has H built in. 1. Input. Read M, w , where M is a TM and w a string....
- part25.md:318 (0.18, Building a Decider for A_TM from One...): Mistakes with the halting problem - Skipping step 2 and simulating M at once. It is tempting because step 3 alone...

### UD1-15: Halting Problem...

Preview: [../../web-content/slides/UD1-15.webp](../../web-content/slides/UD1-15.webp). Content words: 32.

```text
Halting Problem...
Suppose HTM is decidable via a halting TM H.
Using H, we will construct a halting TM H` for ATM as follows:
TM H`: Input: <M, w> where M is a TM and w is a string
Simulate H on <M, w>.
If H rejects <M, w> then reject.
If H accepts then simulate M on w.
- If M accepts w then accept and if M rejects w then reject.
Observe that when we simulate M on w in the above algorithm it will always halt.
This is because if M does not halt on w then H rejects in Step 2 itself and we do not proceed to Step 3.
H is a halting TM for ATM (which is a contradiction)
Hence, HTM is undecidable.
15 CS F351 Theory of Computation
```

Mapped to:

- part25.md:276: This slide carries out the plan: it turns a decider for the halting problem into a decider for A TM . Slide 15 reuses the letter H for a different machine: here H is a decider for H TM , not for A...

Best unmarked candidates:

- part25.md:420 (0.60, Questions on Undecidability): Answer. H TM is Turing recognizable and undecidable, so by the proposition of Slide 12 its complement H TM is not...
- part25.md:470 (0.58, Questions on Undecidability): Decide H TM from a decider for A TM Slide 15 shows that a decider for H TM would give a decider for A TM . Show the...

### UD2-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/UD2-1.webp](../../web-content/slides/UD2-1.webp). Content words: 17. Flags: check.

```text
CS F351 Theory of Computation
Reductions
Instructor: Shashank Gupta
Associate Professor
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part26.md:1: Proving a language undecidable from scratch is hard: part 25 needed a diagonal argument to do it once, for A TM . This chapter shows how to reuse that one hard proof. If a known hard problem can...

Best unmarked candidates:

- part26.md:276 (0.01, The Reduction Function for $E_{TM}$): draws M' .
- part26.md:64 (0.01, Mapping Reductions): Slide 6 gives two definitions.

### UD2-2: Undecidable Problems

Preview: [../../web-content/slides/UD2-2.webp](../../web-content/slides/UD2-2.webp). Content words: 9.

```text
Undecidable Problems
Membership Problem
ATM = {<M, w> | M is a TM that accepts w}
Halting Problem
HTM = {<M, w> | M is a TM that halts on w}
2
```

Mapped to:

- part26.md:5: Every reduction starts from a problem we already know is hard. Slide 2 recalls the two that part 25 settles.

Best unmarked candidates:

- part26.md:258 (0.13, $E_{TM}$: Is a Machine's Language Empty?): M does not accept w L(M') =
- part26.md:252 (0.12, $E_{TM}$: Is a Machine's Language Empty?): E TM = M M is a TM and L(M) =

### UD2-3: Reductions

Preview: [../../web-content/slides/UD2-3.webp](../../web-content/slides/UD2-3.webp). Content words: 29.

```text
Reductions
Converting one problem to another.
Examples
Going around in a city reduces to ability to read a map
Getting good grades reduces to solving problems
Finding max/min reduces to sorting
Multiplication reduces to addition (doing it several times)
3 CS F351 Theory of Computation
```

Mapped to:

- part26.md:14: Suppose you can read a map but have never been to a city. You can still get around it, because getting around has been turned into map reading. Slide 3 calls this converting one problem to another .

Best unmarked candidates:

- part26.md:66 (0.12, Mapping Reductions): - A function f : is computable if there is a TM M with an output tape such that, for every x , M halts with f(x)...
- part26.md:64 (0.11, Mapping Reductions): Slide 6 gives two definitions.

### UD2-4: Turing Machine with Output

Preview: [../../web-content/slides/UD2-4.webp](../../web-content/slides/UD2-4.webp). Content words: 27.

```text
Turing Machine with Output
Henceforth, we will also discuss the TMs that compute a
general function as opposed to outputting just accept or reject.
We will assume that a TM has three tapes, namely
a read-only input tape,
a read-write work tape and
a write-only output tape.
CS F351 Theory of Computation
4
```

Mapped to:

- part26.md:27: So far a TM answered only yes or no. To translate one problem into another, a machine must produce a new string as its answer: the translated input.

Best unmarked candidates:

- part26.md:50 (0.50, Turing Machines with Output): ud2-tm-output A TM with output: a read-only input tape, a read-write work tape and a write-only output tape whose...
- part26.md:48 (0.39, Turing Machines with Output): shows the three tapes for a small example: a machine that outputs the last symbol of its input.

### UD2-5: Turing Machine with Output…

Preview: [../../web-content/slides/UD2-5.webp](../../web-content/slides/UD2-5.webp). Content words: 36.

```text
Turing Machine with Output…
Since the output tape is write-only, the tape head of the output tape is
restricted to move only from left to right.
There is a special halting state in the TM.
On any input, as soon as the TM enters the halting state, the computation of the TM
stops and whatever string is written on the output tape, is the output of the TM on that
particular input.
For a TM M and on an input x, we will denote M(x) to be the output
of M on x.
A TM with output is a TM that has input, work and output tapes s.t. ∀x ∈ Σ*, the TM
start equation for all start equation element of
computes a string y ∈ Σ* before entering the halting sate.
start equation element of
CS F351 Theory of Computation
5
```

Mapped to:

- part26.md:39: Slide 5 adds the details.

Best unmarked candidates:

- part26.md:33 (0.34, Turing Machines with Output): - a read-only input tape , which holds the input and is never changed; - a read-write work tape , scratch space for...
- part26.md:31 (0.30, Turing Machines with Output): Slide 4 says that from now on we also discuss TMs that compute a general function , as opposed to outputting just...

### UD2-6: Computable Functions and Reductions…

Preview: [../../web-content/slides/UD2-6.webp](../../web-content/slides/UD2-6.webp). Content words: 38.

```text
Computable Functions and Reductions…
Definition: A function f : Σ* → Σ* is said to be computable if ∃ a TM M
start equation there exists
with output tape, s.t. ∀x ∈ Σ*, M halts with f(x) written on its output tape.
start equation for all start equation element of
Definition: We say that a language L1 reduces to a language L2 if ∃ a
start equation there exists
computable function f, s.t. ∀x ∈ Σ* , x ∈ L1 ⇐⇒ f(x) ∈ L2.
start equation for all
This is denoted as L1 ≤m L2
Note that f is a function, hence every string gets mapped to some
string. But every string in L2 or L2` need not to have a pre-image.
The m in the notation of reduction stands for "many-to-one".
6 CS F351 Theory of Computation
```

Mapped to:

- part26.md:60: A reduction between two languages translates inputs. It sends every "yes" string of the first language to a "yes" string of the second, and every "no" string to a "no" string. A machine must be...

Best unmarked candidates:

- part26.md:553 (0.13, Quick Revision: Reductions): Term Also written as Defined at Card text :- :- :- :- reduction reductions; reduces to; reduces ud2-reduction-idea...
- part26.md:526 (0.12, Quick Revision: Reductions): Definitions - A TM with output has a read-only ==input== tape, a read-write ==work== tape and a write-only...

### UD2-7: Computable Functions……

Preview: [../../web-content/slides/UD2-7.webp](../../web-content/slides/UD2-7.webp). Content words: 6. Flags: check.

```text
Computable Functions……
CS F351 Theory of Computation
7
```

Mapped to:

- part26.md:93: Slide 7 draws the definition, and redraws it.

Best unmarked candidates:

- part26.md:66 (0.12, Mapping Reductions): - A function f : is computable if there is a TM M with an output tape such that, for every x , M halts with f(x)...
- part26.md:113 (0.10, Using a Reduction: Proposition,...): Proof. Let f be the computable function with x L 1 f(x) L 2 for every x , and let M be a decider for L 2 . The slide...

### UD2-8: Proposition

Preview: [../../web-content/slides/UD2-8.webp](../../web-content/slides/UD2-8.webp). Content words: 22.

```text
Proposition
If L1 ≤m L2 and L2 is decidable then L1 is decidable.
Proof: Let f be the computable function such that for all x ∈ Σ* , x ∈ L1 ⇐⇒
f(x) ∈ L2.
Let M be a decider for L2. We can then construct a decider for L1
as follows:
Given x ∈ Σ*, first compute f(x).
Simulate M on f(x).
If M accepts then accept else reject.
8 CS F351 Theory of Computation
```

Mapped to:

- part26.md:107: A reduction is useful because it carries answers from one language to the other. If we can decide L 2 , we can decide L 1 by translating first.

Best unmarked candidates:

- part26.md:210 (0.63, The Corollary): A reduction between two decidable languages Let = 0, 1 . Let L 1 be the strings with an even number of 1s, and L 2 =...
- part26.md:218 (0.61, The Corollary): Given. L 1 : even number of 1s. L 2 : even length. f(w) = 1 k with k the number of 1s in w . Find. (a) The check on...

### UD2-9: The general pattern of a reduction

Preview: [../../web-content/slides/UD2-9.webp](../../web-content/slides/UD2-9.webp). Content words: 2. Flags: needs eyes.

```text
The General Pattern
9
```

Mapped to:

- part26.md:125: Slide 9 draws the proof as a machine, and redraws it.

Best unmarked candidates:

- part26.md:111 (0.13, Using a Reduction: Proposition,...): Slide 8 states the proposition : if L 1 m L 2 and L 2 is decidable, then L 1 is decidable.
- part26.md:115 (0.12, Using a Reduction: Proposition,...): 1. Given x , first compute f(x) . 2. Simulate M on f(x) . 3. If M accepts, accept; else reject.

### UD2-10: Corollary

Preview: [../../web-content/slides/UD2-10.webp](../../web-content/slides/UD2-10.webp). Content words: 21.

```text
Corollary
Let L1 and L2 be two languages such that L1 ≤m L2.
If L1 is undecidable then L2 is undecidable.
If L1 is not Turing recognizable then L2 is not Turing recognizable.
If L1 ≤m L2 then intuitively it means that L1 is not harder
than L2.
In other words, a solution to L2 would give a solution to L1
10 CS F351 Theory of Computation
```

Mapped to:

- part26.md:139: The proposition carries "decidable" from L 2 back to L 1 . Turned round, it carries "undecidable" forward from L 1 to L 2 , and that is how reductions prove new languages hard.

Best unmarked candidates:

- part26.md:113 (0.11, Using a Reduction: Proposition,...): Proof. Let f be the computable function with x L 1 f(x) L 2 for every x , and let M be a decider for L 2 . The slide...
- part26.md:123 (0.11, Using a Reduction: Proposition,...): The same construction with a recognizer M for L 2 gives a recognizer for L 1 (an addition, needed for the corollary...

### UD2-11: Applications of Reduction

Preview: [../../web-content/slides/UD2-11.webp](../../web-content/slides/UD2-11.webp). Content words: 21. Flags: check.

```text
Applications of Reduction
Consider the language
ETM = {<M> | M is a TM and L(M) = ∅}.
Claim: ATM` ≤m ETM
We will construct a computable function f that takes as input
<M,w> and produces an output <M`> such that M does not
accept w ⇐⇒ L(M`) = ∅.
CS F351 Theory of Computation
11
```

Mapped to:

- part26.md:246: For deterministic finite automata (DFAs), emptiness was decidable by a search of the state graph ( part 23 ). For Turing machines, a search cannot work, because a TM can run for ever on one input....

Best unmarked candidates:

- part26.md:268 (0.15, The Reduction Function for $E_{TM}$): Input M, w . Output M' , where M' on input x does this:
- part26.md:341 (0.12, $EQ_{TM}$: Do Two Machines Have the...): The claim is E TM m EQ TM : a computable f that takes M and outputs M 1, M 2 with L(M) = L(M 1) = L(M 2) .

### UD2-12: Reduction Function f

Preview: [../../web-content/slides/UD2-12.webp](../../web-content/slides/UD2-12.webp). Content words: 30.

```text
Reduction Function f
Input: <M, w>
Construct a TM M` that on input x does the following (note that M` has description of M
and w hardcoded into its description):
Simulate M on w. If M accepts w, then accept if x = w
Else reject
Output: <M`>
Proof of Correctness: Now, M does not accept w ⇒ M` does not accept any input ⇒
L(M`) = ∅
M accepts w ⇒ M` accepts only the string w ⇒ L(M`) = {w}
Therefore, M does not accept w ⇐⇒ L(M`) = ∅ and hence, ATM` ≤m ETM
This proves that ETM is not Turing recognizable.
CS F351 Theory of Computation
12
```

Mapped to:

- part26.md:264: The trick is to build a machine whose whole language depends on one hidden question: does M accept w ? Slide 12 gives f .

Best unmarked candidates:

- part26.md:258 (0.17, $E_{TM}$: Is a Machine's Language Empty?): M does not accept w L(M') =
- part26.md:542 (0.17, Quick Revision: Reductions): The reductions on the slides Reduction f outputs Conclusion Where :- :- :- :- A TM m E TM M' : if M accepts w ,...

### UD2-13: More Examples

Preview: [../../web-content/slides/UD2-13.webp](../../web-content/slides/UD2-13.webp). Content words: 21. Flags: check.

```text
More Examples
Consider the language
EQTM = {<M1, M2> | M1, M2 are TMs and L(M1) = L(M2)}.
Claim: ETM ≤m EQTM.
We will construct a computable function f that takes as input
<M> and produces an output <M1, M2> such that L(M) = ∅
⇐⇒ L(M1) = L(M2).
CS F351 Theory of Computation
13
```

Mapped to:

- part26.md:333: Once one language is known to be hard, it can be the starting point of the next reduction. Slide 13 uses E TM , just shown not Turing recognizable, to treat

Best unmarked candidates:

- part26.md:372 (0.07, $CON_{TM}$: Is One Language the...): CON TM = M 1, M 2, M 3 M 1, M 2, M 3 are TMs and L(M 1) = L(M 2) L(M 3)
- part26.md:356 (0.06, $EQ_{TM}$: Do Two Machines Have the...): L(M) = L(M 1) = L(M 1) = L(M 2)

### UD2-14: Reduction Function f

Preview: [../../web-content/slides/UD2-14.webp](../../web-content/slides/UD2-14.webp). Content words: 15. Flags: check.

```text
Reduction Function f
Input: <M>
Set M1 := M
Construct a TM M2 that rejects all inputs (i.e. L(M2) =
∅).
Output: <M1, M2>
CS F351 Theory of Computation
14
```

Mapped to:

- part26.md:343: Slide 14 gives f . Input M .

Best unmarked candidates:

- part26.md:268 (0.23, The Reduction Function for $E_{TM}$): Input M, w . Output M' , where M' on input x does this:
- part26.md:276 (0.21, The Reduction Function for $E_{TM}$): draws M' .

### UD2-15: Proof of Correctness

Preview: [../../web-content/slides/UD2-15.webp](../../web-content/slides/UD2-15.webp). Content words: 21. Flags: check.

```text
Proof of Correctness
Now, L(M) = ∅ ⇐⇒ L(M1) = ∅ ⇐⇒ L(M1) = L(M2)
Therefore, L(M) = ∅ ⇐⇒ L(M1) = L(M2) and hence
ETM ≤m EQTM.
Similarly, other direction can also be proved
This proves that EQTM is not Turing recognizable.
CS F351 Theory of Computation
15
```

Mapped to:

- part26.md:352: Proof of correctness ( Slide 15 ). The slide writes one chain:

Best unmarked candidates:

- part26.md:286 (0.11, The Reduction Function for $E_{TM}$): Proof of correctness , as on the slide, with the loop case added.
- part26.md:461 (0.09, $REG_{TM}$: Is a Machine's Language...): Proof of correctness ( Slide 21 ), with the loop case added.

### UD2-16: Example

Preview: [../../web-content/slides/UD2-16.webp](../../web-content/slides/UD2-16.webp). Content words: 24. Flags: check.

```text
Example
Consider the language CONTM = {<M1, M2, M3> | M1, M2,
M3 are TMs and L(M1) = L(M2) · L(M3)}.
Claim: EQTM ≤m CONTM.
We will construct a computable function f that takes as input
<N1, N2> and produces an output <M1, M2, M3> such that
L(N1) = L(N2) ⇐⇒ L(M1) = L(M2) · L(M3).
CS F351 Theory of Computation
16
```

Mapped to:

- part26.md:368: The same copying trick works for a question about concatenation. The concatenation of two languages, A B , is the set of strings uv with u A and v B (page A). Slide 16 defines

Best unmarked candidates:

- part26.md:341 (0.05, $EQ_{TM}$: Do Two Machines Have the...): The claim is E TM m EQ TM : a computable f that takes M and outputs M 1, M 2 with L(M) = L(M 1) = L(M 2) .
- part26.md:66 (0.05, Mapping Reductions): - A function f : is computable if there is a TM M with an output tape such that, for every x , M halts with f(x)...

### UD2-17: Reduction Function f

Preview: [../../web-content/slides/UD2-17.webp](../../web-content/slides/UD2-17.webp). Content words: 23. Flags: check.

```text
Reduction Function f
Input: <N1, N2>
Set M1 := N1 and M2 := N2.
Construct a TM M3 that accepts the only string epsilon
and rejects every other string.
Output: <M1, M2, M3>
CS F351 Theory of Computation
17
```

Mapped to:

- part26.md:378: The function ( Slide 17 ). Input N 1, N 2 .

Best unmarked candidates:

- part26.md:276 (0.18, The Reduction Function for $E_{TM}$): draws M' .
- part26.md:268 (0.18, The Reduction Function for $E_{TM}$): Input M, w . Output M' , where M' on input x does this:

### UD2-18: Proof of Correctness

Preview: [../../web-content/slides/UD2-18.webp](../../web-content/slides/UD2-18.webp). Content words: 21. Flags: check.

```text
Proof of Correctness
Now, L(N1) = L(N2) ⇐⇒ L(N1) = L(N2) ·
{epsilon} ⇐⇒ L(M1) = L(M2) · L(M3)
Therefore, L(N1) = L(N2) ⇐⇒ L(M1) = L(M2) ·
L(M3) and hence EQTM ≤m CONTM.
This proves that CONTM is not Turing recognizable.
CS F351 Theory of Computation
18
```

Mapped to:

- part26.md:387: Proof of correctness ( Slide 18 ). Concatenating with changes nothing: u = u for every string u , so L(N 2) = L(N 2) . Hence

Best unmarked candidates:

- part26.md:286 (0.09, The Reduction Function for $E_{TM}$): Proof of correctness , as on the slide, with the loop case added.
- part26.md:354 (0.09, $EQ_{TM}$: Do Two Machines Have the...): Proof of correctness ( Slide 15 ). The slide writes one chain:

### UD2-19: Next Example

Preview: [../../web-content/slides/UD2-19.webp](../../web-content/slides/UD2-19.webp). Content words: 22. Flags: check.

```text
Next Example
Consider the language REGTM = {<M> | M is a TM and L(M) is
regular}.
Claim: ATM`≤m REGTM.
We will construct a computable function f that takes as input
<M, w> and produces an output <M`> such that M does not
accept w ⇐⇒ L(M`) is regular.
CS F351 Theory of Computation
19
```

Mapped to:

- part26.md:429: Now a question about the kind of language a machine has. Slide 19 defines

Best unmarked candidates:

- part26.md:258 (0.14, $E_{TM}$: Is a Machine's Language Empty?): M does not accept w L(M') =
- part26.md:252 (0.14, $E_{TM}$: Is a Machine's Language Empty?): E TM = M M is a TM and L(M) =

### UD2-20: Reduction Function f

Preview: [../../web-content/slides/UD2-20.webp](../../web-content/slides/UD2-20.webp). Content words: 22. Flags: check.

```text
Reduction Function f
Input: <M, w>
Construct a TM M` that on input x does the following (note that M` has
description of M and w hardcoded into its description)
Simulate M on w.
If M accepts w then check if x is of the form 0n1n or not. If so then accept
else reject.
If M rejects w then reject.
Output: <M`>
CS F351 Theory of Computation
20
```

Mapped to:

- part26.md:441: The function ( Slide 20 ). Input M, w . Output M' , where M' , with M and w hardcoded, on input x :

Best unmarked candidates:

- part26.md:270 (0.35, The Reduction Function for $E_{TM}$): 1. Simulate M on w . ( M' has the descriptions of M and w hardcoded , that is, written into its own rules, so it...
- part26.md:268 (0.32, The Reduction Function for $E_{TM}$): Input M, w . Output M' , where M' on input x does this:

### UD2-21: Proof of Correctness

Preview: [../../web-content/slides/UD2-21.webp](../../web-content/slides/UD2-21.webp). Content words: 29.

```text
Proof of Correctness
Now, M does not accept w =⇒ M` does not accept any input ⇒
L(M`) = ∅ ⇒ L(M`) is regular M accepts w ⇒ L(M`) = {0n 1n | n ≥
0} =⇒ L(M`) is not regular
Therefore, M does not accept w ⇐⇒ L(M`) is regular. Hence ATM` ≤m REGTM. This
proves that REGTM is not Turing recognizable.
Similar approach can be used to show that checking whether the
language of a TM is a CFL or not is undecidable
CS F351 Theory of Computation
21
```

Mapped to:

- part26.md:459: Proof of correctness ( Slide 21 ), with the loop case added.

Best unmarked candidates:

- part26.md:437 (0.15, $REG_{TM}$: Is a Machine's Language...): and claims A TM m REG TM , by a computable f from M, w to M' with: M does not accept w L(M') is regular.
- part26.md:258 (0.15, $E_{TM}$: Is a Machine's Language Empty?): M does not accept w L(M') =

### UD3-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/UD3-1.webp](../../web-content/slides/UD3-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Property of Languages and Rice's Theorem
Instructor: Shashank Gupta
Associate Professor
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part27.md:1: Part 26 proved, one reduction at a time, that some questions about machines have no decider. Two of them are "is the language of this machine empty?" and "is it regular?". Each proof built a new...

Best unmarked candidates:

- part27.md:430 (0.06, Questions on Rice's Theorem): Not a property of the language, yet undecidable Let HALT = M M halts on the empty input . - (a) Show that this is...
- part27.md:452 (0.05, Quick Revision: Rice's Theorem): Properties and the theorem - A property of languages is a function from languages to == 0, 1 ==; L satisfies P when...

### UD3-2: Property of Languages

Preview: [../../web-content/slides/UD3-2.webp](../../web-content/slides/UD3-2.webp). Content words: 27.

```text
Property of Languages
A property of a language is a function,
P : {set of all languages} → {0, 1}.
For a language L, if P(L) = 1 then we say that L satisfies P and if P(L) = 0 then we say that L does
not satisfy P.
Examples of properties of languages:
the language contains the string 01001
the language is empty
the language has 340 strings
A property P is said to be a non-trivial property of languages of Turing machines if
there exists two TMs M1 and M2 such that
P(L(M1)) = 0 and P(L(M2)) = 1.
CS F351 Theory of Computation
2
```

Mapped to:

- part27.md:5: Think of a yes or no question you could ask about any language: "does it contain the string 01001?", "is it empty?". A property of languages is such a question, written as a function.

Best unmarked candidates:

- part27.md:452 (0.18, Quick Revision: Rice's Theorem): Properties and the theorem - A property of languages is a function from languages to == 0, 1 ==; L satisfies P when...
- part27.md:471 (0.16, Quick Revision: Rice's Theorem): Term Also written as Defined at Card text :- :- :- :- property of a language property of languages; property;...

### UD3-3: Rice's Theorem

Preview: [../../web-content/slides/UD3-3.webp](../../web-content/slides/UD3-3.webp). Content words: 20.

```text
Rice's Theorem
Statement: Let P be a non-trivial property of languages of
TMs.
Then the language
LP = {<M> | L(M) satisfies P} is undecidable
In other words, any non-trivial property of recursive enumerable
language is undecidable.
CS F351 Theory of Computation
3
```

Mapped to:

- part27.md:39: Here is the problem Rice's theorem settles. You are handed the code M of a Turing machine and asked whether L(M) has some property P . Can a machine answer that for every M ? For any non-trivial P...

Best unmarked candidates:

- part27.md:452 (0.41, Quick Revision: Rice's Theorem): Properties and the theorem - A property of languages is a function from languages to == 0, 1 ==; L satisfies P when...
- part27.md:157 (0.33, Applying Rice's Theorem): Applying Rice's theorem to a language of machine codes 1. Is it a property of the language? Write the language as M...

### UD3-4: Proof

Preview: [../../web-content/slides/UD3-4.webp](../../web-content/slides/UD3-4.webp). Content words: 24. Flags: check.

```text
Proof
Case 1: P(∅) = 0
Since P is a non-trivial property, there exists a TM N such that P(L(N)) = 1.
We will show that ATM ≤m LP
We will construct a computable function f that takes as input <M,
w> and produces an output <M`> such that M accepts w ⇐⇒ L(M`)
satisfies P.
CS F351 Theory of Computation
4
```

Mapped to:

- part27.md:53: Slide UD3-4 takes Case 1: P( ) = 0 . P is non-trivial, so some language of a TM satisfies it. The slide writes: Since P is a non-trivial property, there exists a TM N such that P(L(N)) = 1 . The...

Best unmarked candidates:

- part27.md:23 (0.14, Properties of Languages): A property P is said to be a non-trivial property of languages of Turing machines if there exists two TMs M 1 and M...
- part27.md:452 (0.13, Quick Revision: Rice's Theorem): Properties and the theorem - A property of languages is a function from languages to == 0, 1 ==; L satisfies P when...

### UD3-5: Reduction Function F

Preview: [../../web-content/slides/UD3-5.webp](../../web-content/slides/UD3-5.webp). Content words: 18. Flags: check.

```text
Reduction Function F
Input: <M, w>
Construct a TM M` that on input x does the following (note that M` has a
description of N hardcoded into its description together with M and w):
Simulate M on w.
If M accepts w, then simulate N on x. If N accepts then accept and if N
rejects, then reject.
If M rejects w, then reject.
Output: <M`>
CS F351 Theory of Computation
5
```

Mapped to:

- part27.md:67: Slide UD3-5 gives f . On input M, w , f writes out a machine M' that, on its own input x , does this:

Best unmarked candidates:

- part27.md:339 (0.13, Questions on Rice's Theorem): Does the order inside M' matter? A classmate builds Case 1's M' the other way round: on input x , first simulate N...
- part27.md:91 (0.12, Case 1: P of the Empty Language Is 0): Slide UD3-6 proves that f is a reduction. The slide writes: M accepts w ⇒ L(M ) = L(N) ⇒ L(M ) satisfies P. Every...

### UD3-6: Proof of Correctness

Preview: [../../web-content/slides/UD3-6.webp](../../web-content/slides/UD3-6.webp). Content words: 13. Flags: check.

```text
Proof of Correctness
Now, M accepts w ⇒ L(M`) = L(N) ⇒ L(M`)
satisfies P
M does not accept w ⇒ L(M`) = ∅ ⇒ L(M`) does
not satisfy P
Therefore, ATM ≤m LP
6 CS F351 Theory of Computation
```

Mapped to:

- part27.md:89: Slide UD3-6 proves that f is a reduction. The slide writes: M accepts w ⇒ L(M ) = L(N) ⇒ L(M ) satisfies P. Every input x gets past step 1, and then M' answers exactly as N does. And: M does not...

Best unmarked candidates:

- part27.md:57 (0.26, Case 1: P of the Empty Language Is 0): M accepts w L(M') satisfies P
- part27.md:110 (0.16, Case 2: P of the Empty Language Is 1): In Case 1 the empty language was the "no" answer. When the empty language satisfies P , the same M' fails. If M does...

### UD3-7: Proof of Case 2

Preview: [../../web-content/slides/UD3-7.webp](../../web-content/slides/UD3-7.webp). Content words: 19. Flags: check.

```text
Proof of Case 2
Case 2: P(∅) = 1
We can reduce this to Case 1.
Consider the complement property P`, which is also a non-trivial property
of languages of TMs.
Since P(∅) = 1 therefore, P`(∅) = 0.
Hence, by Case 1 we have ATM ≤m LP`
7 CS F351 Theory of Computation
```

Mapped to:

- part27.md:108: In Case 1 the empty language was the "no" answer. When the empty language satisfies P , the same M' fails. If M does not accept w , then L(M') = now satisfies P ; if M accepts w , then L(M') =...

Best unmarked candidates:

- part27.md:55 (0.17, Case 1: P of the Empty Language Is 0): Slide UD3-4 takes Case 1: P( ) = 0 . P is non-trivial, so some language of a TM satisfies it. The slide writes:...
- part27.md:129 (0.17, Case 2: P of the Empty Language Is 1): ud3-case2-chain Case 2 of Rice's proof: Case 1 applied to the complement property P gives A TM m L P ; complementing...

### UD3-8: Proof of Case 2…

Preview: [../../web-content/slides/UD3-8.webp](../../web-content/slides/UD3-8.webp). Content words: 12. Flags: check.

```text
Proof of Case 2…
ATM ≤m LP` ⇒ A`TM ≤m L`P`
Observe that L`P` = < 𝑀 > 𝑃 𝐿 𝑀 = 0}
= {<M> | P(L(M) = 1}}
Therefore, A`TM ≤m LP
LP is undecidable.
CS F351 Theory of Computation
8
```

Mapped to:

- part27.md:119: Slide UD3-8 brings this back to P in three steps.

Best unmarked candidates:

- part27.md:458 (0.16, Quick Revision: Rice's Theorem): The proof Case Reduction Conclusion Where :- :- :- :- P( ) = 0 == A TM m L P ==, with M' = "run M on w , then N on x...
- part27.md:117 (0.12, Case 2: P of the Empty Language Is 1): So Case 1 applies to P , and the slide concludes A TM m L P : there is a computable f with M, w A TM f( M, w ) L P .

### UD3-9: Applications of Rice's Theorem

Preview: [../../web-content/slides/UD3-9.webp](../../web-content/slides/UD3-9.webp). Content words: 9. Flags: check.

```text
Applications of Rice's Theorem
EPSTM = {<M>: M is a TM and EPSilon ∈ L(M)}
ThreeTM = {<M>: M is a TM and | L(M)| ≤ 3}
FINTM = {<M>: M is a TM and L(M) is finite}
9
```

Mapped to:

- part27.md:153: Rice's theorem turns a whole family of questions into a check of two conditions. Slide UD3-9 lists three languages to apply it to.
- part27.md:207: The questions apply the steps card and the two cases of the proof to new languages and new constructions.

Best unmarked candidates:

- part27.md:49 (0.21, Rice's Theorem): For example, with P = "contains 01001", L P = M 01001 L(M) . Rice's theorem says no halting TM accepts exactly the...
- part27.md:41 (0.20, Rice's Theorem): Here is the problem Rice's theorem settles. You are handed the code M of a Turing machine and asked whether L(M) has...

### CX1-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/CX1-1.webp](../../web-content/slides/CX1-1.webp). Content words: 18. Flags: check.

```text
CS F351 Theory of Computation
Computational Complexity Theory
Instructor: Shashank Gupta
Associate Professor
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part28.md:1: The parts on decidability asked whether a machine can solve a problem at all. A decider that needs a billion years on a short input is no use in practice, though. This chapter starts complexity...

Best unmarked candidates:

- part28.md:13 (0.03, From Possible to Efficient): Slide CX1-3 puts the two questions side by side. In computability theory we ask: is it possible to solve problem L ?...
- part28.md:597 (0.01, Quick Revision: Complexity): Term Also written as Defined at Card text :- :- :- :- computability theory cx1-possible-efficient The study of which...

### CX1-2: Points to be Covered…

Preview: [../../web-content/slides/CX1-2.webp](../../web-content/slides/CX1-2.webp). Content words: 12.

```text
Points to be Covered…
Limits of Decidability
Time and Space Complexity of TMs
Deterministic and Non-Deterministic Complexity Classes
P and NP Classes
2
```

Mapped to:

- part28.md:5: Slide CX1-2 lists the plan. It starts with the limits of decidability and the time and space complexity of TMs. Then come the deterministic and nondeterministic complexity classes, and last the...

Best unmarked candidates:

- part28.md:149 (0.12, The Classes P and NP): The slide adds:
- part28.md:159 (0.10, The Classes P and NP): Every problem in P is in NP: a deterministic TM is a nondeterministic TM that never has a choice, so TIME(n k)...

### CX1-3: The Limits of Decidability

Preview: [../../web-content/slides/CX1-3.webp](../../web-content/slides/CX1-3.webp). Content words: 11.

```text
The Limits of Decidability
In computability theory, we ask the question
Is it possible to solve problem L?
In complexity theory, we ask the question
Is it possible to solve problem L efficiently?
3
```

Mapped to:

- part28.md:9: Sorting a list of a thousand numbers takes a computer far less than a second. Trying every order of the thousand numbers would take longer than the age of the universe. Both methods decide the...

Best unmarked candidates:

- part28.md:7 (0.10, ): Slide CX1-2 lists the plan. It starts with the limits of decidability and the time and space complexity of TMs. Then...
- part28.md:3 (0.09, ): The parts on decidability asked whether a machine can solve a problem at all. A decider that needs a billion years...

### CX1-4: The Limits of Decidability…

Preview: [../../web-content/slides/CX1-4.webp](../../web-content/slides/CX1-4.webp). Content words: 22.

```text
The Limits of Decidability…
A step of a Turing machine is one event where the
TM takes a transition.
Running a TM on different inputs might take a different number
of steps.
The number of steps a TM takes on some input is
sensitive to the length of the input.
How can we come up with a consistent measure of a machine's
runtime?
4
```

Mapped to:

- part28.md:15: To say "efficiently" we need a unit of cost. Slide CX1-4 writes: A step of a Turing machine is one event where the TM takes a transition. One step reads a symbol, writes one, moves the head and...

Best unmarked candidates:

- part28.md:7 (0.08, ): Slide CX1-2 lists the plan. It starts with the limits of decidability and the time and space complexity of TMs. Then...
- part28.md:27 (0.08, Running Time of a Turing Machine): The time complexity of a TM M is a function (typically denoted f (n)) that measures the worst-case number of steps M...

### CX1-5: Running Time of TM

Preview: [../../web-content/slides/CX1-5.webp](../../web-content/slides/CX1-5.webp). Content words: 25.

```text
Running Time of TM
The time complexity of a TM M is a function (typically denoted f (n))
that measures the worst-case number of steps M takes on any input of
length n.
n denotes the length of the input.
If M loops on some input of length k, then f (k) = ∞.
TM has time complexity f (n) = n + 1.
Any input of length n of the form 01010... halts after n + 1 steps.
Some inputs may take less/more time to halt, but time complexity considers the worst-
case complexity.
5
```

Mapped to:

- part28.md:21: One number per input is too much information: there are 2 n binary inputs of length n . One number per length is what we want. For each length we take the slowest input, so that the number is a...

Best unmarked candidates:

- part28.md:576 (0.21, Quick Revision: Complexity): Running time and classes - The time complexity of M is the ==worst-case== number of steps over all inputs of length...
- part28.md:81 (0.16, Running Time, Space and O-Notation): Slide CX1-6 gives the definitions for a deterministic TM M . The running time of M is t : N N if for every input x ,...

### CX1-6: Definitions

Preview: [../../web-content/slides/CX1-6.webp](../../web-content/slides/CX1-6.webp). Content words: 33.

```text
Definitions
Let M be a deterministic TM
The running time of M is said to be t: ℕ → ℕ if ∀x ∈ Σ*, M halts in at most
O(t (|x|)) steps.
The space required by M is said to be s: ℕ → ℕ if ∀x ∈ Σ*, M uses at most
O(s (|x|)) cells in its work tape.
Remarks
We assume the 3-tape model of a TM and count the space used in the work
tape only.
We always count the amount of resource used a function of the input length.
Since, we use the O-notation, we ignore multiplicative constants and lower
order terms.
6
```

Mapped to:

- part28.md:69: An exact step count such as 3n 2 + 5n + 2 depends on small details of how a machine is written. Two people who write the same algorithm get slightly different counts. What matters is how fast the...

Best unmarked candidates:

- part28.md:109 (0.17, Nondeterministic Machines): Slide CX1-8 writes, for a nondeterministic TM N : its running time is t if for every input x , every computation...
- part28.md:576 (0.11, Quick Revision: Complexity): Running time and classes - The time complexity of M is the ==worst-case== number of steps over all inputs of length...

### CX1-7: Time and Space Complexity Classes

Preview: [../../web-content/slides/CX1-7.webp](../../web-content/slides/CX1-7.webp). Content words: 10.

```text
Time and Space Complexity Classes
Let t: ℕ → ℕ
TIME(t(n)) = { L | ∃ a deterministic TM M having running time t(n)
s.t. L = L(M)}
Let s: ℕ → ℕ
SPACE(s(n)) = { L | ∃ a deterministic TM requiring s(n) space s.t. L =
L(M)}
7
```

Mapped to:

- part28.md:89: Once each machine has a running time, problems can be sorted by the cheapest machine that solves them. A complexity class is the set of all languages that some machine of a given kind decides...

Best unmarked candidates:

- part28.md:119 (0.40, Nondeterministic Machines): NSPACE(s(n)) = L an NDTM N using s(n) space s.t. L = L(N)
- part28.md:115 (0.39, Nondeterministic Machines): NTIME(t(n)) = L an NDTM N having running time t(n) s.t. L = L(N)

### CX1-8: Time and Space of Non-deterministic TMs

Preview: [../../web-content/slides/CX1-8.webp](../../web-content/slides/CX1-8.webp). Content words: 19.

```text
Time and Space of Non-deterministic TMs
Let N be a non-deterministic TM
The running time of N is said to be t: ℕ → ℕ if ∀x ∈ Σ*, every
computation path in N halts in at most O(t (|x|)) steps.
The space required by N is said to be s: ℕ → ℕ if ∀x ∈ Σ*, every
computation path of N uses at most O(s (|x|)) cells on its work tape
8
```

Mapped to:

- part28.md:105: A nondeterministic TM has a tree of computations, one path per sequence of choices. So its time must bound every path, not just one.

Best unmarked candidates:

- part28.md:81 (0.27, Running Time, Space and O-Notation): Slide CX1-6 gives the definitions for a deterministic TM M . The running time of M is t : N N if for every input x ,...
- part28.md:75 (0.18, Running Time, Space and O-Notation): For example, 3n 2 + 5n + 2 = O(n 2) , with c = 4 and n 0 = 6 :

### CX1-9: Time and Space Complexity Classes

Preview: [../../web-content/slides/CX1-9.webp](../../web-content/slides/CX1-9.webp). Content words: 10.

```text
Time and Space Complexity Classes
Let t: ℕ → ℕ
NTIME(t(n)) = { L | ∃ a NDTM N having running time t(n) s.t. L =
L(N)}
Let s: ℕ → ℕ
NSPACE(s(n)) = { L | ∃ a NDTM N using s(n) space s.t. L = L(N)}
9
```

Mapped to:

- part28.md:111: Slide CX1-9 defines the matching classes for a nondeterministic Turing machine (NDTM), the slides' short form:

Best unmarked candidates:

- part28.md:95 (0.50, Complexity Classes): TIME(t(n)) = L a deterministic TM M having running time t(n) s.t. L = L(M)
- part28.md:99 (0.46, Complexity Classes): SPACE(s(n)) = L a deterministic TM requiring s(n) space s.t. L = L(M)

### CX1-10: The Classes P and NP

Preview: [../../web-content/slides/CX1-10.webp](../../web-content/slides/CX1-10.webp). Content words: 23.

```text
The Classes P and NP
𝑃 = ‫≥𝑘ڂ‬0 𝑇𝐼𝑀𝐸 𝑛𝑘
𝑁𝑃 = ‫≥𝑘ڂ‬0 𝑁𝑇𝐼𝑀𝐸 𝑛𝑘
P is widely recognized as the class of problems having an efficient
solution. For e.g. Matrix multiplication, Sorting an array, Computing
the MST, Shortest Path
NP is said to be the class of problems whose solutions can be verified
efficiently (for e.g. suduco problem)
10
```

Mapped to:

- part28.md:133: A running time of n 2 or n 3 grows slowly enough that doubling the input only multiplies the time by 4 or 8. A running time of 2 n doubles with every extra symbol. The line between the two is the...

Best unmarked candidates:

- part28.md:165 (0.21, Verifiers and Certificates): The slide writes: L is said to be in NP if ∃ constants c > 0 and k 0 and a deterministic poly time TM V (also known...
- part28.md:188 (0.20, Verifiers and Certificates): Why do the two definitions of NP agree? Here is a sketch, as an addition. A nondeterministic machine can guess y one...

### CX1-11: Alternate Definition of NP

Preview: [../../web-content/slides/CX1-11.webp](../../web-content/slides/CX1-11.webp). Content words: 22.

```text
Alternate Definition of NP
L ∈ Σ* is said to be in NP if ∃ constants c > 0 and k ≥ 0 and a
deterministic poly time TM V (also known as Verifier) s.t. ∀x ∈ Σ*,
x ∈ L ⟺ ∃y ∈ Σ*, |y| ≤ c nk, V(x,y) = 1
V: Verifier, a deterministic poly time machine that takes two strings : an
input string x and string y.
y: Certificate/proof, a string whose length is polynomial in the length of
x (| x | = n)
11
```

Mapped to:

- part28.md:161: NP was defined with a nondeterministic machine, which nobody can build. Slide CX1-11 gives an equivalent definition with an ordinary deterministic machine and a hint.

Best unmarked candidates:

- part28.md:597 (0.11, Quick Revision: Complexity): Term Also written as Defined at Card text :- :- :- :- computability theory cx1-possible-efficient The study of which...
- part28.md:303 (0.08, co-NP and the Open Questions): So co-NP has checkable proofs for strings NOT in the language , as the slide stresses. The verifier C is the NP...

### CX1-12: Graph Isomorphism Problem

Preview: [../../web-content/slides/CX1-12.webp](../../web-content/slides/CX1-12.webp). Content words: 15. Flags: check.

```text
Graph Isomorphism Problem
Let G1 = (V1, E1) and G2 = (V2, E2) be any two graphs.
We say that G1 ≅ G2 if ∃ exist a bijective function f: V1 → V2 s.t.
∀ u, v ∈ V1, (u, v) ∈ E1 ⟺ (f(u), f(v)) ∈ E2
12
```

Mapped to:

- part28.md:190: Two drawings can show the same network with the vertices renamed and moved around. Trying every renaming is a slow way to decide whether two graphs are the same up to renaming. Checking one...

Best unmarked candidates:

- part28.md:210 (0.22, Graph Isomorphism: Verifying a...): The verifier for graph isomorphism 1. Check that f is a bijection. Every vertex of V 1 has an image, and no two...
- part28.md:204 (0.19, Graph Isomorphism: Verifying a...): Slide CX1-13 states the problem GI = G 1, G 2 G 1 and G 2 are graphs and G 1 G 2 and gives the NP algorithm: on...

### CX1-13: Graph Isomorphism Problem…

Preview: [../../web-content/slides/CX1-13.webp](../../web-content/slides/CX1-13.webp). Content words: 13.

```text
Graph Isomorphism Problem…
GI = {<G1, G2> | G1 and are G2 two graphs and G1 ≅ G2}
NP Algorithm for GI
Input: <G1, G2>
Certificate: f: V1→V2
13
```

Mapped to:

- part28.md:202: Slide CX1-13 states the problem GI = G 1, G 2 G 1 and G 2 are graphs and G 1 G 2 and gives the NP algorithm: on input G 1, G 2 , the certificate is the function f : V 1 V 2 .

Best unmarked candidates:

- part28.md:245 (0.22, Graph Isomorphism: Verifying a...): All 6 pairs pass, so the verifier accepts : G 1, G 2 GI .
- part28.md:230 (0.20, Graph Isomorphism: Verifying a...): Find. The verifier's answer.

### CX1-14: Graph Isomorphism Problem…

Preview: [../../web-content/slides/CX1-14.webp](../../web-content/slides/CX1-14.webp). Content words: 21. Flags: check.

```text
Graph Isomorphism Problem…
Verifier's Algorithm
Input: <G1, G2, f>
1. Checks if f is a bijective function. If not reject.
2. for every pair u, v ∈ V1 check that (u, v) ∈ E1 ⟺ (f(u), f(v)) ∈ E2
3. if the check fails for any pair, then reject else accept.
14
```

Mapped to:

- part28.md:206: Slide CX1-14 gives the verifier, on input G 1, G 2, f :

Best unmarked candidates:

- part28.md:196 (0.35, Graph Isomorphism: Verifying a...): (u, v) E 1 (f(u), f(v)) E 2
- part28.md:194 (0.25, Graph Isomorphism: Verifying a...): Slide CX1-12 defines it for graphs G 1 = (V 1, E 1) and G 2 = (V 2, E 2) , with V the vertices and E the edges. G 1...

### CX1-15: Graph Isomorphism Problem

Preview: [../../web-content/slides/CX1-15.webp](../../web-content/slides/CX1-15.webp). Content words: 25. Flags: check.

```text
Graph Isomorphism Problem
GI = {<G1, G2> | G1 and are G2 two graphs and G1 ≅ G2}
NP Algorithm for GI
Input: <G1, G2>
Certificate: f: V1→V2
Verifier's Algorithm
Input: <G1, G2, f>
1. Checks if f is a bijective function. If not reject.
2. for every pair u, v ∈ V1 check that (u, v) ∈ E1 ⟺ (f(u), f(v)) ∈ E2
3. if the check fails for any pair, then reject else accept.
15
```

Mapped to:

- part28.md:216: Slide CX1-15 repeats the problem, the certificate and the verifier on one slide. The verifier runs in polynomial time: with m vertices there are m(m - 1)/2 pairs, and each pair needs two edge...

Best unmarked candidates:

- part28.md:210 (0.32, Graph Isomorphism: Verifying a...): The verifier for graph isomorphism 1. Check that f is a bijection. Every vertex of V 1 has an image, and no two...
- part28.md:196 (0.30, Graph Isomorphism: Verifying a...): (u, v) E 1 (f(u), f(v)) E 2

### CX1-16: Clique Problem: NP Class Certificate

Preview: [../../web-content/slides/CX1-16.webp](../../web-content/slides/CX1-16.webp). Content words: 26.

```text
Clique Problem: NP Class Certificate
Clique = {<G, k> | G has a complete graph of size ≥ k}
NP Algorithm for Clique
Input: <G, k>
Certificate: U = {v1, v2, -----, vk} is a set of vertices
Verifier's Algorithm
I/P: <G, k, U>
1. For every pair of vertices vi, vj ∈ U s.t. i ≠ j, check if (vi, vj) ∈ E.
2. If this check fails for any pair, then reject else accept.
16
```

Mapped to:

- part28.md:249: In a network of people, a group in which everyone knows everyone else is a clique . Finding a large one by trying all groups is slow, but checking a proposed group is quick: look at each pair once.
- part28.md:326: These questions use running times, O-notation, verifiers and certificates.

Best unmarked candidates:

- part28.md:210 (0.13, Graph Isomorphism: Verifying a...): The verifier for graph isomorphism 1. Check that f is a bijection. Every vertex of V 1 has an image, and no two...
- part28.md:143 (0.10, The Classes P and NP): P = k 0 TIME(n k) NP = k 0 NTIME(n k)

### CX1-17: Co-NP

Preview: [../../web-content/slides/CX1-17.webp](../../web-content/slides/CX1-17.webp). Content words: 21.

```text
Co-NP
Class of all problems X such that X`∈ NP.
L is a language in co-NP implies that there is a polynomial
time certifier/verifier C such that
for s ∉ L there is a proof t of size polynomial in |s| such that C (s, t)
start equation not element of
correctly says NO.
for s ∈ L there is no proof t for which C(s,t) will say NO
co-NP has checkable proofs for strings NOT in the language.
17
```

Mapped to:

- part28.md:294: NP gives short proofs for "yes" answers. Some problems have short proofs for their "no" answers instead. Take cliques. To convince someone that a graph has a clique of size 50, you show it. To...

Best unmarked candidates:

- part28.md:311 (0.27, co-NP and the Open Questions): - Is NP = P? We know P NP . Nobody knows whether every problem with efficiently checkable proofs can also be solved...
- part28.md:309 (0.27, co-NP and the Open Questions): Slide CX1-18 writes co-NP = L L NP and asks two questions that nobody has answered:

### CX1-18: Relationship between P, NP and Co-NP

Preview: [../../web-content/slides/CX1-18.webp](../../web-content/slides/CX1-18.webp). Content words: 7.

```text
Relationship between P, NP and Co-NP
Co-NP = {L | L` ∈ NP}
Is NP = P ? (Open Problem)
Is NP = Co-NP ? (Open Problem)
18
```

Mapped to:

- part28.md:307: Slide CX1-18 writes co-NP = L L NP and asks two questions that nobody has answered:

Best unmarked candidates:

- part28.md:592 (0.36, Quick Revision: Complexity): The open questions - Known: P NP and P ==co-NP==. co-NP - Open: is ==NP = P==? Is ==NP = co-NP==? co-NP
- part28.md:303 (0.24, co-NP and the Open Questions): So co-NP has checkable proofs for strings NOT in the language , as the slide stresses. The verifier C is the NP...

### CX2-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/CX2-1.webp](../../web-content/slides/CX2-1.webp). Content words: 22. Flags: check.

```text
CS F351 Theory of Computation
Complexity Classes
Instructor: Shashank Gupta
Associate Professor and Applied AI faculty, APPCAIR
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part29.md:1: Part 28 defined P and nondeterministic polynomial time (NP) and left open whether they are equal. This chapter finds the hardest problems inside NP, the NP-complete ones. They are connected so...

Best unmarked candidates:

- part29.md:288 (0.04, Relationship between Complexity Classes): collects the chain of reductions of this chapter.
- part29.md:276 (0.02, Relationship between Complexity Classes): The chapter can now place every class in one picture. Slide CX2-15 has no text besides its title; redraws it.

### CX2-2: Relationship between P, NP and Co-NP

Preview: [../../web-content/slides/CX2-2.webp](../../web-content/slides/CX2-2.webp). Content words: 6.

```text
Relationship between P, NP and Co-NP
Co-NP = {L | L` ∈ NP}
Is NP = P ? (Open Problem)
Is NP = Co-NP ? (Open Problem)
2
```

Mapped to:

- part29.md:5: The deck opens with Slide CX2-2 , which repeats CX1-18 word for word, so co-NP and the open questions are not taught again here. In short: co-NP is the set of languages whose complement is in NP,...

Best unmarked candidates:

- part29.md:278 (0.25, Relationship between Complexity Classes): cx2-class-picture The relationship of CX2-15: P inside NP, NP-hard overlapping NP, and NP-complete as the overlap of...
- part29.md:286 (0.23, Relationship between Complexity Classes): The picture shows P apart from NP-complete. By Theorem 1 that is right only if P NP: if P = NP, every NP-complete...

### CX2-3: Polynomial-time Reductions

Preview: [../../web-content/slides/CX2-3.webp](../../web-content/slides/CX2-3.webp). Content words: 11. Flags: check.

```text
Polynomial-time Reductions
We say that
L1 polynomial time reduces to L2 (denoted as L1 ≤p L2 ) if ∃ a poly time
computable function f : Σ* → Σ* s.t. ,
x ∈ L1 ⇐⇒ f(x) ∈ L2
3
```

Mapped to:

- part29.md:9: Suppose you can solve one problem quickly and want to solve another. If every question of the second kind can be quickly rewritten as a question of the first kind with the same answer, you are...

Best unmarked candidates:

- part29.md:68 (0.24, Theorem 2: Passing On Hardness): - If x L 1 , then f(x) L 2 , so h(x) = g(f(x)) L 3 . - If x L 1 , then f(x) L 2 , so h(x) L 3 . - h is computable in...
- part29.md:52 (0.23, Theorem 1: An NP-Complete Problem in P): cx2-decider The decider N of Theorem 1: it translates x by the reduction f in time p(n) , then runs the polynomial...

### CX2-4: NP-Completeness

Preview: [../../web-content/slides/CX2-4.webp](../../web-content/slides/CX2-4.webp). Content words: 15. Flags: check.

```text
NP-Completeness
We say that L1 polynomial time reduces to L2 (denoted as L1 ≤p L2 ) if
∃ a poly time computable function f : Σ* → Σ* s.t. ,
x ∈ L1 ⇐⇒ f(x) ∈ L2.
L ⊆ Σ*, L is said to be in NP-hard, if ∀ L`∈ NP, L` ≤p L
L is NP-complete, if L is NP-hard and L ∈ NP
4
```

Mapped to:

- part29.md:27: Slide CX2-4 repeats the definition of p and builds two classes on it.

Best unmarked candidates:

- part29.md:577 (0.42, Quick Revision: NP-Completeness): Definitions and theorems - L 1 p L 2 : a ==polynomial time== computable f with x L 1 f(x) L 2 . Reductions -...
- part29.md:563 (0.31, Questions on NP-Completeness): Answer. (a) NP-complete. (b) In P, so in NP; it is NP-hard only if P = NP. (c) NP-hard only: not in NP, because it...

### CX2-5: Properties of NP-Complete Problems

Preview: [../../web-content/slides/CX2-5.webp](../../web-content/slides/CX2-5.webp). Content words: 26.

```text
Properties of NP-Complete Problems
Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP.
Proof: Assume L` ∈ NP then L` ≤p L (via function f)
Let the polynomial time bounded (p) Turing computable function f
reduces L` to L and let L be decided by a polynomial time bounded (q)
Turing machine M. Following is the decider N for L`.
N: Input x
(a) Compute f(x).
(b) Simulate M on f(x).
(c) If M accepts f(x), accept x;
(d) otherwise reject x.
5
```

Mapped to:

- part29.md:36: Slide CX2-5 states Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP. It is why NP-complete problems matter: one of them decides the whole P = NP question.

Best unmarked candidates:

- part29.md:31 (0.22, NP-Hard and NP-Complete): - A language L is NP-hard if every language in NP reduces to it: for all L' NP , L' p L . The slide writes L for...
- part29.md:577 (0.21, Quick Revision: NP-Completeness): Definitions and theorems - L 1 p L 2 : a ==polynomial time== computable f with x L 1 f(x) L 2 . Reductions -...

### CX2-6: NP-Hard Problems

Preview: [../../web-content/slides/CX2-6.webp](../../web-content/slides/CX2-6.webp). Content words: 18. Flags: check.

```text
NP-Hard Problems
Theorem 2: if L1 ≤p L2 and L1 is NP-hard then L2 is also NP-hard.
Lemma: Let L1, L2, L3 ⊆ Σ*. If L1 ≤p L2 and L2 ≤p L3 then L1 ≤p L3
since, L1 ≤p L2 (let's say via function f ) and L2 ≤p L3 (let's say via fun g)
Define h(x) = g(f(x))
L1 ≤p L3 via the function h
x ∈ L1⇒f(x) ∈ L2 ⇒h(x) ∈ L3
x ∉ L1⇒f(x) ∉ L2 ⇒h(x) ∉ L3
h is polytime computable since f and g are polytime computable.
6
```

Mapped to:

- part29.md:60: Proving NP-hardness from the definition means reducing every problem of NP, which is hopeless one by one. Theorem 2 lets you reduce from just one problem already known to be NP-hard.

Best unmarked candidates:

- part29.md:34 (0.20, NP-Hard and NP-Complete): So an NP-hard problem is at least as hard as every problem in NP, but need not be in NP itself. An NP-complete...
- part29.md:31 (0.16, NP-Hard and NP-Complete): - A language L is NP-hard if every language in NP reduces to it: for all L' NP , L' p L . The slide writes L for...

### CX2-7: NP-Hard Problems…

Preview: [../../web-content/slides/CX2-7.webp](../../web-content/slides/CX2-7.webp). Content words: 13. Flags: check.

```text
NP-Hard Problems…
Proof of Theorem 2: if L1 ≤p L2 and L1 is NP-hard then L2 is also NP-
hard.
Let L`∈ NP
L` ≤p L1 since L1 is NP-hard
L1 ≤p L2 (assumption)
Hence, as per the lemma, L` ≤p L2
Therefore, L2 is NP-hard.
7
```

Mapped to:

- part29.md:72: Slide CX2-7 then proves Theorem 2. Take any L' NP . L 1 is NP-hard, so L' p L 1 . By assumption L 1 p L 2 . By the lemma, L' p L 2 . That holds for every L' NP , so L 2 is NP-hard.

Best unmarked candidates:

- part29.md:34 (0.28, NP-Hard and NP-Complete): So an NP-hard problem is at least as hard as every problem in NP, but need not be in NP itself. An NP-complete...
- part29.md:31 (0.25, NP-Hard and NP-Complete): - A language L is NP-hard if every language in NP reduces to it: for all L' NP , L' p L . The slide writes L for...

### CX2-8: First NP-Complete Problem

Preview: [../../web-content/slides/CX2-8.webp](../../web-content/slides/CX2-8.webp). Content words: 18.

```text
First NP-Complete Problem
In 1970s, Cook-Levin theorem, states that the Boolean
satisfiability problem (SAT) is NP-complete.
That is, it is in NP, and any problem in NP can be reduced
in polynomial time by a deterministic Turing machine to the
Boolean satisfiability problem.
8
```

Mapped to:

- part29.md:94: Theorem 2 passes hardness along, but it needs a first NP-hard problem to start from. That first one must be proved NP-hard from the definition, by reducing every problem in NP to it.

Best unmarked candidates:

- part29.md:38 (0.27, Theorem 1: An NP-Complete Problem in P): Slide CX2-5 states Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP. It is why NP-complete problems...
- part29.md:152 (0.27, SAT Is in NP, and SAT Reduces to 3SAT): Slide CX2-11 , headed "Is SAT in NP?", shows the first half of NP-completeness. The certificate is a truth...

### CX2-9: Satisfiability Problem (SAT)

Preview: [../../web-content/slides/CX2-9.webp](../../web-content/slides/CX2-9.webp). Content words: 16.

```text
Satisfiability Problem (SAT)
Boolean Formulae (∅) : A Boolean formula is a formula defined
inductively over Boolean variables, and the gates (AND, OR and NOT)
(𝑥1⋁𝑥2) ∧ 𝑥3
(𝑥1⋁𝑥2) ∧ (𝑥3 ⋁𝑥1) ∧ (𝑥2 ∨ 𝑥4)
A truth assignment 𝜏 is an assignment of values (0 or 1) to each
Boolean variable
For e.g. 𝜏: 𝑥1 = 0, 𝑥2 = 1, 𝑥3 = 1 𝑎𝑛𝑑 𝑥4 = 1
(𝑥1⋁𝑥2) ∧ (𝑥3 ⋁𝑥1) ∧ (𝑥2 ∨ 𝑥4) = 0
We say that a Boolean formula ∅ is satisfiable if ∃ a truth assignment 𝜏
s.t. ∅(𝜏) = 1
9
```

Mapped to:

- part29.md:100: A Boolean formula is a yes or no statement built from variables, such as "it is raining" ( x 1 ), with AND, OR and NOT. SAT asks: can the variables be set so that the whole statement is true?

Best unmarked candidates:

- part29.md:98 (0.27, The First NP-Complete Problem: SAT): Slide CX2-8 writes: In 1970s, Cook-Levin theorem, states that the Boolean satisfiability problem (SAT) is...
- part29.md:152 (0.18, SAT Is in NP, and SAT Reduces to 3SAT): Slide CX2-11 , headed "Is SAT in NP?", shows the first half of NP-completeness. The certificate is a truth...

### CX2-10: Few Definitions

Preview: [../../web-content/slides/CX2-10.webp](../../web-content/slides/CX2-10.webp). Content words: 12.

```text
Few Definitions
A literal is a variable 𝑥1 or 𝑥1
A clause is an OR of literals
A 3 CNF formula is an AND of clauses where each clause has 3
literals.
3SAT = {∅ | ∅ is a 3 CNF satisfiable Boolean formulae}
10
```

Mapped to:

- part29.md:137: SAT allows any shape of formula. A fixed shape is easier to reduce from, and 3SAT asks for one.

Best unmarked candidates:

- part29.md:156 (0.17, SAT Is in NP, and SAT Reduces to 3SAT): Here is the part that turns long clauses into clauses of 3 literals. A clause with 4 literals is split with one new...
- part29.md:598 (0.10, Quick Revision: NP-Completeness): Term Also written as Defined at Card text :- :- :- :- polynomial time reduces polynomial time reduction; polynomial...

### CX2-11: Is SAT in NP?

Preview: [../../web-content/slides/CX2-11.webp](../../web-content/slides/CX2-11.webp). Content words: 30.

```text
Is SAT in NP?
SAT ≤p 3SAT
It is very easy to see that SAT is reducible to 3SAT. Take any Boolean
formulae and convert it into 3SAT. (You can do it as an exercise)
SAT is the first problem known to be in NP-complete by Cook and Levin
Theorem
We will show SAT ∈ NP
Certificate: A truth assignment 𝜏.
NP Algorithm: Input: (∅, 𝜏)
Check if ∅(𝜏) = 1. If so then accept else reject.
11
```

Mapped to:

- part29.md:150: Slide CX2-11 , headed "Is SAT in NP?", shows the first half of NP-completeness. The certificate is a truth assignment . The verifier, on input ( , ) , checks whether ( ) = 1 ; if so it accepts,...

Best unmarked candidates:

- part29.md:98 (0.22, The First NP-Complete Problem: SAT): Slide CX2-8 writes: In 1970s, Cook-Levin theorem, states that the Boolean satisfiability problem (SAT) is...
- part29.md:584 (0.14, Quick Revision: NP-Completeness): The chain of CX2 Step How Where :- :- :- every NP problem p SAT ==Cook Levin== (1971, 1973) SAT SAT p 3SAT split...

### CX2-12: More NP-Complete Problems

Preview: [../../web-content/slides/CX2-12.webp](../../web-content/slides/CX2-12.webp). Content words: 30. Flags: check.

```text
More NP-Complete Problems
Clique = {<G, k> | G has a complete graph of size ≥ k}
We will show 3SAT ≤p Clique
Please note that Clique has been already shown in NP
Input: ∅ = (l11 ∨ l12 ∨ l13) ∧ (l21 ∨ l22 ∨ l23)……. ∧ (lm1 ∨ lm2 ∨ lm3)
Construct G = (V, E) as follows
V = {Vij | 1 ≤ i ≤ m, 1 ≤ j ≤ 3}
E = {[Vij, Vi`j`] | i ≠ i` & lij ≠ 𝑙i`j``}
Set k = m
Output: <G, k>
12
```

Mapped to:

- part29.md:167: A clique is a graph problem and 3SAT is a logic problem, yet they are the same problem in disguise. In a satisfying assignment, you pick one true literal from each clause, and these picks must...

Best unmarked candidates:

- part29.md:38 (0.25, Theorem 1: An NP-Complete Problem in P): Slide CX2-5 states Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP. It is why NP-complete problems...
- part29.md:50 (0.24, Theorem 1: An NP-Complete Problem in P): draws the decider N .

### CX2-13: Proof of Correctness

Preview: [../../web-content/slides/CX2-13.webp](../../web-content/slides/CX2-13.webp). Content words: 20.

```text
Proof of Correctness
(𝑥1⋁𝑥2⋁𝑥3) ∧ (𝑥1 ‫𝑥 ڀ‬3 ⋁ 𝑥4) ∧ (𝑥2 ∨ 𝑥3 ⋁ 𝑥4)
∅ is satisfiable, then ∃ exist a truth assignment that gives a value 1 to
at least 1 literal per clause.
This set of 1 literals from every clause gives a complete graph.
Since, the number of clauses are m hence, we have a complete graph
of size m.
13
```

Mapped to:

- part29.md:184: Slide CX2-13 , headed "Proof of Correctness", gives the formula
- part29.md:298: These questions use reductions, the clause graph and the theorems of this chapter.

Best unmarked candidates:

- part29.md:110 (0.13, Boolean Formulas and Satisfiability): A truth assignment gives each variable the value 0 or 1. A formula is satisfiable if some truth assignment makes it...
- part29.md:148 (0.12, Literals, Clauses and 3CNF): A 3CNF formula is 1 exactly when every clause has at least one literal that is 1. For example, (x 1 x 2 x 3) ( x 1 x...

### CX2-14: More NP-Complete Problems

Preview: [../../web-content/slides/CX2-14.webp](../../web-content/slides/CX2-14.webp). Content words: 19.

```text
More NP-Complete Problems
Ind Set = {<G, k> | G has an independent set of size ≥ k}
We will show Clique ≤p Ind Set
<G, k> → <G`, k`>
V(G`) = V(G)
E(G`) = {{u,v}| {u, v} ∉ E(G)}
k`= k
Hence, Ind Set is NP-hard.
Please note that Ind Set can be easily shown that it belongs to NP-Class
Hence, Ind Set is NP-Complete as well.
14
```

Mapped to:

- part29.md:252: A clique is a group where everyone is joined; an independent set is a group where nobody is joined. Swapping edges and non-edges turns one into the other.

Best unmarked candidates:

- part29.md:38 (0.27, Theorem 1: An NP-Complete Problem in P): Slide CX2-5 states Theorem 1: If L is NP-complete, then L ∈ P if and only if P = NP. It is why NP-complete problems...
- part29.md:50 (0.26, Theorem 1: An NP-Complete Problem in P): draws the decider N .

### CX2-15: Relationship between complexity classes

Preview: [../../web-content/slides/CX2-15.webp](../../web-content/slides/CX2-15.webp). Content words: 5. Flags: needs eyes, check.

```text
Relationship between Complexity Classes
15
```

Mapped to:

- part29.md:274: The chapter can now place every class in one picture. Slide CX2-15 has no text besides its title; redraws it.

Best unmarked candidates:

- part29.md:3 (0.04, ): Part 28 defined P and nondeterministic polynomial time (NP) and left open whether they are equal. This chapter finds...
- part29.md:29 (0.03, NP-Hard and NP-Complete): Slide CX2-4 repeats the definition of p and builds two classes on it.
