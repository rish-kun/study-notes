# Slide coverage audit

Generated 2026-12-12 by `node web-app/scripts/slide-audit.ts` from the `{slides:...}` markers in `web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. Rerunning it regenerates every column except Verdict, which is kept per slide.

How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.

Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide's content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.

| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |
|---|---|---|---|---|---|---|---|
| L12-1 | CS F351 Theory of Computation | 143 | part9.md:1 | 16% | 37% | check |  |
| L12-2 | Context-Free Grammars (CFGs) | 216 | part9.md:5 | 72% | 83% |  |  |
| L12-3 | Informal Description of CFG | 246 | part9.md:13 | 64% | 82% |  |  |
| L12-4 | Informal Description of CFG… | 309 | part9.md:20 | 52% | 76% | check |  |
| L12-5 | Process of Computation | 200 | part9.md:29 | 76% | 94% |  |  |
| L12-6 | Example | 164 | part9.md:43 | 67% | 89% |  |  |
| L12-7 | Example | 186 | part9.md:72 | 62% | 90% |  |  |
| L12-8 | Formal Definition of CFG | 202 | part9.md:96 | 75% | 94% |  |  |
| L12-9 | More Terminologies | 226 | part9.md:123 | 47% | 71% | check |  |
| L12-10 | Language of CFG | 171 | part9.md:134 | 69% | 92% |  |  |
| L12-11 | Designing Problems on CFG | 202 | part9.md:146 | 57% | 81% | check |  |
| L12-12 | Designing Problems on CFG… | 169 | part9.md:194 | 42% | 89% | check |  |
| L12-13 | Designing Problems on CFG… | 172 | part9.md:226 | 40% | 80% | check |  |
| L12-14 | Practice Problems | 136 | part9.md:264 | 54% | 77% | check |  |
| L12-15 | The Chomsky Hierarchy | 254 | part9.md:406 | 75% | 88% |  |  |
| L12-16 | The Chomsky Hierarchy... | 367 | part9.md:412 | 71% | 94% |  |  |
| L12-17 | The Chomsky Hierarchy… | 70 | part9.md:425 | 38% | 63% | check |  |
| L12-18 | The Chomsky Hierarchy of Grammars | 74 | part9.md:439 | 40% | 80% | check |  |
| L12-19 | The Chomsky Hierarchy of Grammars… | 91 | part9.md:445 | 20% | 80% | check |  |
| L12-20 | The Chomsky Hierarchy of Grammars… | 225 | part9.md:449 | 52% | 90% | check |  |
| L12-21 | The Chomsky Hierarchy of Grammars… | 165 | part9.md:455 | 33% | 83% | check |  |
| L12-22 | Examples | 177 | part9.md:488 | 58% | 84% | check |  |
| L14-1 | CS F351 Theory of Computation | 131 | part10.md:1 | 6% | 29% | check |  |
| L14-2 | Computation of String via Derivation | 312 | part10.md:5 | 69% | 92% |  |  |
| L14-3 | Types of Derivation | 194 | part10.md:15 | 83% | 92% |  |  |
| L14-4 | Parse Trees | 262 | part10.md:40 | 95% | 95% |  |  |
| L14-5 | Example | 77 | part10.md:50 | 55% | 91% | check |  |
| L14-6 | More Examples | 135 | part10.md:83 | 57% | 93% | check |  |
| L14-7 | Properties of Parse Trees | 303 | part10.md:142 | 72% | 80% |  |  |
| L14-8 | Derivation and Ambiguity | 386 | part10.md:156, part10.md:160 | 88% | 96% |  |  |
| L14-9 | Derivation and Ambiguity… | 469 | part10.md:170 | 76% | 93% |  |  |
| L14-10 | Derivation and Ambiguity… G1: S → 0S1 \| ∈ | 338 | part10.md:210 | 86% | 97% |  |  |
| L14-11 | Examples | 95 | part10.md:231 | 75% | 92% |  |  |
| L15-1 | CS F351 Theory of Computation | 179 | part11.md:1 | 17% | 38% | check |  |
| L15-2 | Normal Forms of CFG | 178 | part11.md:5 | 100% | 100% |  |  |
| L15-3 | Simplification of CFG | 129 | part11.md:15 | 100% | 100% |  |  |
| L15-4 | Chomsky Normal Form (CNF) | 397 | part11.md:22 | 63% | 97% |  |  |
| L15-5 | Why CNF? | 290 | part11.md:44 | 86% | 93% |  |  |
| L15-6 | Other Properties of CNF Grammar | 145 | part11.md:70 | 87% | 100% |  |  |
| L15-7 | Chomsky Normal Form… | 233 | part11.md:90 | 90% | 100% |  |  |
| L15-8 | CNF step 1: add a new start variable | 35 | part11.md:113, part11.md:117 | 33% | 100% | needs eyes, check |  |
| L15-9 | Conversion: Step 1 | 177 | part11.md:123 | 82% | 94% |  |  |
| L15-10 | CNF step 2: eliminate null productions | 36 | part11.md:131 | 33% | 100% | needs eyes, check |  |
| L15-11 | Conversion: Step 2 | 253 | part11.md:137 | 65% | 85% |  |  |
| L15-12 | CNF step 3: eliminate unit productions | 36 | part11.md:154 | 50% | 100% | needs eyes, check |  |
| L15-13 | Conversion: Step 3 | 135 | part11.md:160 | 77% | 100% |  |  |
| L15-14 | Conversion: Step 3… | 155 | part11.md:164 | 46% | 85% | check |  |
| L15-15 | CNF step 4: eliminate useless symbols | 31 | part11.md:170 | 20% | 100% | needs eyes, check |  |
| L15-16 | Useless Symbols | 278 | part11.md:176 | 78% | 91% |  |  |
| L15-17 | Example | 40 | part11.md:187 | 100% | 100% |  |  |
| L15-18 | More Examples | 81 | part11.md:204 | 100% | 100% |  |  |
| L15-19 | Summary of Conversion Steps Till Now | 201 | part11.md:231 | 42% | 83% | check |  |
| L15-20 | Summary of Conversion Steps Till Now... | 192 | part11.md:240 | 70% | 95% |  |  |
| L15-21 | Step 5: Shortening of RHS | 40 | part11.md:250, part11.md:254 | 33% | 100% | check |  |
| L15-22 | Conversion: Step 5 | 195 | part11.md:260 | 30% | 52% | check |  |
| L15-23 | Step 6: Replacement of few | 52 | part11.md:280 | 29% | 86% | check |  |
| L15-24 | Conversion: Step 6 | 254 | part11.md:286 | 43% | 96% | check |  |
| L15-25 | Summary of Conversion Steps | 162 | part11.md:290 | 88% | 100% |  |  |
| L15-26 | Example | 158 | part11.md:306 | 52% | 74% | check |  |
| L15-27 | Example…… | 179 | part11.md:322 | 52% | 74% | check |  |
| L15-28 | Example…… | 208 | part11.md:327 | 36% | 72% | check |  |
| L15-29 | Example…… | 204 | part11.md:331 | 38% | 75% | check |  |
| L15-30 | Example……. | 233 | part11.md:336 | 48% | 76% | check |  |
| L15-31 | Example…… | 263 | part11.md:341 | 44% | 78% | check |  |
| L15-32 | Example…… | 268 | part11.md:346 | 15% | 77% | check |  |
| L15-33 | Example…… | 272 | part11.md:350 | 15% | 78% | check |  |
| L15-34 | Example…… | 276 | part11.md:354 | 15% | 78% | check |  |
| L15-35 | Example……. | 316 | part11.md:358 | 47% | 79% | check |  |
| L15-36 | Final Resultant Grammar in CNF Form | 225 | part11.md:362 | 56% | 78% | check |  |
| L15-37 | More Examples | 143 | part11.md:403 | 45% | 70% | check |  |
| L15-38 | Example……. | 148 | part11.md:419 | 24% | 65% | check |  |
| L15-39 | Example…… | 129 | part11.md:424 | 25% | 63% | check |  |
| L15-40 | Example…… | 168 | part11.md:428 | 37% | 68% | check |  |
| L15-41 | Example…… | 179 | part11.md:433 | 15% | 70% | check |  |
| L15-42 | Example……. | 193 | part11.md:437 | 30% | 65% | check |  |
| L15-43 | Example……. | 213 | part11.md:442 | 29% | 65% | check |  |
| L15-44 | Example… | 235 | part11.md:446 | 42% | 63% | check |  |
| L15-45 | More Examples | 128 | part11.md:477 | 50% | 69% | check |  |
| L16-1 | CS F351 Theory of Computation | 144 | part12.md:1 | 0% | 37% | check |  |
| L16-2 | Decision Properties of CFLs | 251 | part12.md:5 | 70% | 85% |  |  |
| L16-3 | Emptiness Problem | 173 | part12.md:17 | 72% | 83% |  |  |
| L16-4 | Algorithm | 194 | part12.md:27 | 56% | 81% | check |  |
| L16-5 | Example | 127 | part12.md:47 | 63% | 81% |  |  |
| L16-6 | Finiteness Problem | 102 | part12.md:96 | 50% | 75% | check |  |
| L16-7 | Algorithm | 252 | part12.md:102 | 56% | 88% | check |  |
| L16-8 | Example | 191 | part12.md:116 | 58% | 84% | check |  |
| L16-9 | Rank of Variable | 265 | part12.md:120 | 72% | 78% |  |  |
| L16-10 | Example | 51 | part12.md:126 | 50% | 63% | check |  |
| L16-11 | Example | 51 | part12.md:144 | 50% | 63% | check |  |
| L16-12 | Example | 116 | part12.md:170 | 61% | 83% |  |  |
| L16-13 | Example….. | 65 | part12.md:176 | 67% | 67% |  |  |
| L16-14 | Membership Problem | 279 | part12.md:262 | 71% | 83% |  |  |
| L16-15 | Membership Problem… | 203 | part12.md:268 | 50% | 73% | check |  |
| L16-16 | CYK (Cocke-Kasami-Younger) Algorithm | 401 | part12.md:281 | 78% | 89% |  |  |
| L16-17 | Construction of Table | 451 | part12.md:293 | 43% | 57% | check |  |
| L16-18 | Construction of Triangular Table… | 241 | part12.md:314 | 38% | 67% | check |  |
| L16-19 | Triangular Table | 139 | part12.md:302 | 22% | 28% | check |  |
| L16-20 | Running Example | 140 | part12.md:344 | 59% | 82% | check |  |
| L16-21 | Construction of Triangular Table | 144 | part12.md:356 | 38% | 50% | check |  |
| L16-22 | Construction of Triangular Table… | 198 | part12.md:356 | 40% | 55% | check |  |
| L16-23 | Construction of Triangular Table… | 351 | part12.md:356 | 30% | 59% | check |  |
| L16-24 | Construction of Triangular Table… | 261 | part12.md:356 | 42% | 67% | check |  |
| L16-25 | Construction of Triangular Table… | 255 | part12.md:356 | 38% | 62% | check |  |
| L16-26 | Construction of Triangular Table… | 263 | part12.md:356 | 36% | 59% | check |  |
| L16-27 | Construction of Triangular Table… | 413 | part12.md:356 | 49% | 71% | check |  |
| L16-28 | Construction of Triangular Table… | 297 | part12.md:356 | 46% | 67% | check |  |
| L16-29 | Construction of Triangular Table… | 310 | part12.md:356 | 48% | 67% | check |  |
| L16-30 | Construction of Triangular Table… | 413 | part12.md:356 | 44% | 66% | check |  |
| L16-31 | Construction of Triangular Table… | 342 | part12.md:356 | 42% | 63% | check |  |
| L16-32 | Construction of Triangular Table… | 471 | part12.md:356 | 41% | 63% | check |  |
| L16-33 | Example Result | 105 | part12.md:406 | 33% | 67% | check |  |
| L16-34 | Algorithmically unsolvable Problems | 220 | part12.md:508 | 44% | 67% | check |  |
| L17-1 | CS F351 Theory of Computation | 163 | part13.md:1 | 5% | 32% | check |  |
| L17-2 | Finite Automaton with Infinite Memory | 359 | part13.md:5 | 71% | 87% |  |  |
| L17-3 | Pushdown Automata (PDA) | 290 | part13.md:17 | 69% | 86% |  |  |
| L17-4 | Pushdown Automata (PDA)… | 230 | part13.md:25 | 56% | 78% | check |  |
| L17-5 | Pushdown Automata (PDA) | 288 | part13.md:33 | 56% | 78% | check |  |
| L17-6 | Pushdown Automata (PDA)… | 178 | part13.md:41 | 16% | 63% | check |  |
| L17-7 | Transition function of PDA | 158 | part13.md:45 | 50% | 71% | check |  |
| L17-8 | Pushdown Automata (PDA)… | 182 | part13.md:62 | 29% | 71% | check |  |
| L17-9 | One PDA move, before and after | 71 | part13.md:71 | 10% | 50% | check |  |
| L17-10 | Pushdown Automata (PDA)… | 280 | part13.md:85 | 62% | 83% |  |  |
| L17-11 | Formal Definition of Pushdown Automata | 290 | part13.md:95 | 52% | 78% | check |  |
| L17-12 | PDA for 0^n c^2 1^n, build step 1 of 7 | 107 | part13.md:108, part13.md:260, part13.md:512 | 27% | 53% | check |  |
| L17-13 | PDA for 0^n c^2 1^n, build step 2 of 7 | 107 | part13.md:120, part13.md:164 | 13% | 60% | check |  |
| L17-14 | PDA for 0^n c^2 1^n, build step 3 of 7 | 62 | part13.md:120 | 11% | 44% | check |  |
| L17-15 | PDA for 0^n c^2 1^n, build step 4 of 7 | 62 | part13.md:120 | 11% | 44% | check |  |
| L17-16 | PDA for 0^n c^2 1^n, build step 5 of 7 | 62 | part13.md:120 | 11% | 44% | check |  |
| L17-17 | PDA for 0^n c^2 1^n, build step 6 of 7 | 63 | part13.md:120 | 11% | 44% | check |  |
| L17-18 | PDA for 0^n c^2 1^n, build step 7 of 7 | 65 | part13.md:120 | 11% | 44% | check |  |
| L17-19 | Acceptance Mechanism | 302 | part13.md:209 | 68% | 76% |  |  |
| L17-20 | PDA by empty stack and by final state | 93 | part13.md:222 | 60% | 70% |  |  |
| L18-1 | CS F351 Theory of Computation | 145 | part14.md:1 | 11% | 32% | check |  |
| L18-2 | Equivalence of CFG and PDA | 267 | part14.md:5 | 80% | 96% |  |  |
| L18-3 | Challenges Involved | 375 | part14.md:15 | 69% | 94% |  |  |
| L18-4 | Challenges Involved… | 279 | part14.md:23 | 74% | 87% |  |  |
| L18-5 | Solution | 232 | part14.md:31 | 95% | 95% |  |  |
| L18-6 | An Intermediate String | 40 | part14.md:41 | 100% | 100% |  |  |
| L18-7 | Example of Left Most Derivation | 59 | part14.md:59 | 75% | 100% |  |  |
| L18-8 | Partitioning a sentential form into input and stack | 34 | part14.md:79 | 100% | 100% | needs eyes |  |
| L18-9 | Condition 1: Expansion of Leftmost Derivation | 250 | part14.md:93, part14.md:97 | 80% | 100% |  |  |
| L18-10 | Condition 1: Expansion of Leftmost Derivation… | 87 | part14.md:109 | 40% | 100% | check |  |
| L18-11 | Condition 2: Matching of Terminal Symbols | 163 | part14.md:113 | 85% | 92% |  |  |
| L18-12 | Condition 2: Matching of Terminal Symbols… | 72 | part14.md:122 | 56% | 100% | check |  |
| L18-13 | CFG to PDA | 289 | part14.md:131 | 74% | 91% |  |  |
| L18-14 | CFG to PDA… | 282 | part14.md:137 | 80% | 92% |  |  |
| L18-15 | CFG to PDA… | 226 | part14.md:150 | 68% | 92% |  |  |
| L18-16 | CFG to PDA… | 241 | part14.md:154 | 62% | 90% |  |  |
| L18-17 | CFG to PDA… | 191 | part14.md:162 | 56% | 88% | check |  |
| L18-18 | Example | 308 | part14.md:194, part14.md:269 | 50% | 85% | check |  |
| L18-19 | Acceptance of String by Empty Stack | 269 | part14.md:216 | 83% | 89% |  |  |
| L19-1 | CS F351 Theory of Computation | 145 | part15.md:1 | 11% | 32% | check |  |
| L19-2 | PDA's Instantaneous Description (ID) | 376 | part15.md:5 | 72% | 97% |  |  |
| L19-3 | PDA to Grammar | 249 | part15.md:33 | 78% | 87% |  |  |
| L19-4 | PDA to CFG | 288 | part15.md:51 | 45% | 85% | check |  |
| L19-5 | PDA to CFG… | 393 | part15.md:70 | 27% | 68% | check |  |
| L19-6 | PDA to CFG… | 373 | part15.md:88 | 54% | 77% | check |  |
| L19-7 | Example… | 158 | part15.md:96 | 29% | 86% | check |  |
| L19-8 | Example… | 382 | part15.md:110 | 67% | 100% |  |  |
| L19-9 | Some More Examples | 200 | part15.md:144 | 18% | 73% | check |  |
| L19-10 | Example… | 269 | part15.md:175 | 18% | 73% | check |  |
| L19-11 | Example… | 221 | part15.md:186 | 8% | 75% | check |  |
| L19-12 | Example… | 233 | part15.md:190 | 11% | 67% | check |  |
| L19-13 | Example… | 317 | part15.md:201 | 17% | 67% | check |  |
| L19-14 | Example… | 417 | part15.md:205 | 25% | 67% | check |  |
| L19-15 | Example… | 409 | part15.md:209 | 25% | 67% | check |  |
| L19-16 | Example… | 501 | part15.md:213 | 17% | 67% | check |  |
| L19-17 | Example… | 309 | part15.md:234 | 38% | 63% | check |  |
| L19-18 | Example… | 157 | part15.md:255 | 63% | 75% |  |  |
| L19-19 | More Examples… | 242 | part15.md:406 | 79% | 93% |  |  |
| L20-1 | CS F351 Theory of Computation | 154 | part16.md:1 | 5% | 40% | check |  |
| L20-2 | Closure Properties | 133 | part16.md:5 | 92% | 100% |  |  |
| L20-3 | Closure Properties of CFLs: Union | 232 | part16.md:20, part16.md:34, part16.md:264 | 25% | 71% | check |  |
| L20-4 | Closure Properties of CFLs: Concatenation | 239 | part16.md:46 | 13% | 71% | check |  |
| L20-5 | Closure Properties of CFLs: Kleene Star | 210 | part16.md:68 | 4% | 74% | check |  |
| L20-6 | Closure Properties of CFLs: Reversal | 222 | part16.md:78 | 22% | 70% | check |  |
| L20-7 | Closure Properties of CFLs: Intersection with a Regular | 348 | part16.md:104 | 68% | 90% |  |  |
| L20-8 | Closure Properties of CFLs: Intersection with a Regular | 294 | part16.md:118 | 21% | 54% | check |  |
| L20-9 | Difference with Regular Language | 302 | part16.md:171 | 57% | 90% | check |  |
| L20-10 | Non-closure under Intersection | 294 | part16.md:183, part16.md:187 | 38% | 78% | check |  |
| L20-11 | Non-closure under Complement and Difference… | 268 | part16.md:211 | 76% | 90% |  |  |
| L20-12 | Homomorphism | 241 | part16.md:228 | 94% | 100% |  |  |
| L20-13 | Closure Under Homomorphism | 190 | part16.md:247 | 79% | 100% |  |  |
| L21-1 | CS F351 Theory of Computation | 187 | part17.md:1 | 13% | 35% | check |  |
| L21-2 | Points to be Covered… | 107 | part17.md:5 | 75% | 92% |  |  |
| L21-3 | Deterministic Pushdown Automata (DPDA) | 386 | part17.md:9 | 89% | 100% |  |  |
| L21-4 | Are the following automaton Deterministic? | 45 | part17.md:25 | 100% | 100% |  |  |
| L21-5 | Deterministic Pushdown Automata… | 236 | part17.md:49 | 21% | 71% | check |  |
| L21-6 | Deterministic Pushdown Automata… | 169 | part17.md:60 | 80% | 100% |  |  |
| L21-7 | DPDA for 0^p 1^p, build step 1 of 6 | 34 | part17.md:66 | 33% | 100% | needs eyes, check |  |
| L21-8 | DPDA for 0^p 1^p, build step 2 of 6 | 24 | part17.md:72 | 0% | 100% | needs eyes, check |  |
| L21-9 | DPDA for 0^p 1^p, build step 3 of 6 | 25 | part17.md:76 | 0% | 100% | needs eyes, check |  |
| L21-10 | DPDA for 0^p 1^p, build step 4 of 6 | 27 | part17.md:80 | 33% | 100% | needs eyes, check |  |
| L21-11 | DPDA for 0^p 1^p, build step 5 of 6 | 27 | part17.md:84 | 33% | 100% | needs eyes, check |  |
| L21-12 | DPDA for 0^p 1^p, build step 6 of 6 | 27 | part17.md:88 | 67% | 100% | needs eyes |  |
| L21-13 | Deterministic Context Free Languages | 248 | part17.md:128 | 65% | 88% |  |  |
| L21-14 | Why DPDAs are Required? | 204 | part17.md:134 | 86% | 100% |  |  |
| L21-15 | Power of Non-Determinism | 309 | part17.md:140 | 85% | 100% |  |  |
| L21-16 | Recap… | 110 | part17.md:146, part17.md:335 | 55% | 82% | check |  |
| L21-17 | Important Points to Remember | 275 | part17.md:211 | 69% | 85% |  |  |
| L21-18 | More Examples | 156 | part17.md:215 | 40% | 80% | check |  |
| L21-19 | Example... | 56 | part17.md:221 | 13% | 50% | check |  |
| L21-20 | Example... | 56 | part17.md:225 | 13% | 50% | check |  |
| L21-21 | Example... | 58 | part17.md:229 | 13% | 50% | check |  |
| L21-22 | Example… | 59 | part17.md:233 | 13% | 50% | check |  |
| L21-23 | Example... | 63 | part17.md:237 | 13% | 50% | check |  |
| L21-24 | Example... | 63 | part17.md:241 | 13% | 50% | check |  |
| L21-25 | Example... | 64 | part17.md:245 | 13% | 50% | check |  |
| L21-26 | Chomsky Hierarchy of Languages Discussed So Far…. | 45 | part17.md:315 | 100% | 100% |  |  |
| L22-1 | Non-Context-Free Languages | 145 | part18.md:1 | 16% | 37% | check |  |
| L22-2 | Outline | 125 |  |  | 87% | skipped |  |
| L22-3 | Recap… | 323 | part18.md:5 | 72% | 88% |  |  |
| L22-4 | Theorem of Pumping Lemma for CFLs | 205 | part18.md:13 | 57% | 81% | check |  |
| L22-5 | Proof Idea | 152 | part18.md:44 | 56% | 83% | check |  |
| L22-6 | Proof Idea… | 293 | part18.md:50 | 56% | 84% | check |  |
| L22-7 | Proof Idea... | 330 | part18.md:56 | 31% | 85% | check |  |
| L22-8 | Creation of Subtrees | 86 | part18.md:60 | 45% | 73% | check |  |
| L22-9 | Creation of Subtrees… | 87 | part18.md:60 | 45% | 73% | check |  |
| L22-10 | Partitioning of Leaf nodes | 107 | part18.md:74 | 14% | 71% | check |  |
| L22-11 | Proof... | 231 | part18.md:78 | 21% | 79% | check |  |
| L22-12 | Few Observations | 105 | part18.md:88 | 33% | 67% | check |  |
| L22-13 | Few Observations... | 194 | part18.md:92 | 38% | 86% | check |  |
| L22-14 | Few More Observations... | 342 | part18.md:96 | 26% | 74% | check |  |
| L22-15 | Few Observations…… | 155 | part18.md:100 | 39% | 72% | check |  |
| L22-16 | Few Observations… | 137 | part18.md:100 | 35% | 71% | check |  |
| L22-17 | Few Observations… | 163 | part18.md:100 | 40% | 75% | check |  |
| L22-18 | Revisit Theorem | 464 | part18.md:118 | 68% | 89% |  |  |
| L22-19 | How to prove that languages are Non-CFL ? | 226 | part18.md:154 | 67% | 88% |  |  |
| L22-20 | Example | 40 | part18.md:171 | 50% | 83% | check |  |
| L22-21 | Example | 476 | part18.md:175 | 46% | 74% | check |  |
| L22-22 | More Examples | 47 | part18.md:202 | 80% | 100% |  |  |
| L22-23 | More Examples… | 568 | part18.md:206 | 44% | 71% | check |  |
| L22-24 | More Examples…….. | 477 | part18.md:234 | 54% | 79% | check |  |
| L22-25 | Practice Problems | 125 | part18.md:262 | 47% | 73% | check |  |
| L23-1 | CS F351 Theory of Computation | 147 | part19.md:1 | 5% | 37% | check |  |
| L23-2 | Closure Properties of DCFL | 124 | part19.md:7 | 91% | 100% |  |  |
| L23-3 | DCFLs are not closed under Concatenation | 407 | part19.md:15 | 36% | 68% | check |  |
| L23-4 | Closure Properties of DCFL | 112 | part19.md:48 | 46% | 85% | check |  |
| L23-5 | DPDA for 0^p 1^p | 48 | part19.md:55 | 20% | 80% | check |  |
| L23-6 | DPDA for 0^p 1^p | 48 | part19.md:55 | 20% | 80% | check |  |
| L23-7 | Deterministic CFL's are closed under complement | 313 | part19.md:61 | 64% | 100% |  |  |
| L23-8 | More Examples | 234 | part19.md:75, part19.md:460 | 48% | 78% | check |  |
| L23-9 | Complementing the n != m DPDA, step 1 of 9 | 61 | part19.md:79 | 0% | 43% | check |  |
| L23-10 | Complementing the n != m DPDA, step 2 of 9 | 63 | part19.md:100 | 13% | 50% | check |  |
| L23-11 | Complementing the n != m DPDA, step 3 of 9 | 47 | part19.md:100 | 17% | 67% | check |  |
| L23-12 | Complementing the n != m DPDA, step 4 of 9 | 50 | part19.md:100 | 17% | 67% | check |  |
| L23-13 | Complementing the n != m DPDA, step 5 of 9 | 74 | part19.md:100 | 40% | 80% | check |  |
| L23-14 | Complementing the n != m DPDA, step 6 of 9 | 54 | part19.md:100 | 17% | 67% | check |  |
| L23-15 | Complementing the n != m DPDA, step 7 of 9 | 60 | part19.md:100 | 25% | 75% | check |  |
| L23-16 | Complementing the n != m DPDA, step 8 of 9 | 114 | part19.md:100 | 36% | 82% | check |  |
| L23-17 | Complementing the n != m DPDA, step 9 of 9 | 111 | part19.md:100, part19.md:126 | 45% | 82% | check |  |
| L23-18 | Determinism and Parsing | 366 | part19.md:172 | 71% | 81% |  |  |
| L23-19 | Types of PDA's | 219 | part19.md:180 | 63% | 100% |  |  |
| L23-20 | Top Down Parsing: | 515 | part19.md:193 | 37% | 79% | check |  |
| L23-21 | M1 trace table | 257 | part19.md:218 | 62% | 85% |  |  |
| L23-22 | Not all CFL's have deterministic PDA's that can be derived from the | 365 | part19.md:265 | 73% | 97% |  |  |
| L23-23 | Ques. Can Look-ahead | 359 | part19.md:281 | 29% | 86% | check |  |
| L23-24 | Left Factoring | 141 | part19.md:291 | 75% | 100% |  |  |
| L23-25 | Ques. Can Look-ahead | 311 | part19.md:307 | 9% | 82% | check |  |
| L23-26 | Ques. Can Look-ahead | 373 | part19.md:307 | 17% | 83% | check |  |
| L23-27 | Ques. Can Look-ahead | 483 | part19.md:311 | 48% | 90% | check |  |
| L23-28 | Left Factoring and Left Recursion | 180 | part19.md:317 | 78% | 100% |  |  |
| L23-29 | Ques. Can Look-ahead | 373 | part19.md:333 | 25% | 83% | check |  |
| L23-30 | Ques. Can Look-ahead | 420 | part19.md:333 | 36% | 86% | check |  |
| L23-31 | Deterministic PDA | 164 | part19.md:358 | 46% | 85% | check |  |
| L23-32 | M4 parse of id*(id) | 0 | part19.md:388 | 100% | 100% | needs eyes |  |

## Details

### L12-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L12-1.webp](../../web-content/slides/L12-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Context-Free Grammars
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part9.md:1: Finite automata cannot count: page A shows that no deterministic finite automaton (DFA) accepts 0 n1 n n 0 . This chapter meets a different way to describe a language. A machine reads a string and...

Best unmarked candidates:

- part9.md:144 (0.03, The Language of a Grammar): A language L is a context-free language (CFL) if there is a CFG G with L = L(G) . So 0 n1 n n 0 and 0 p1 2p p 0 are...
- part9.md:416 (0.02, Languages, Machines and Grammars): Type Language class Machine Grammar :- :- :- :- Type 3 regular languages finite automaton (FA) regular grammar, also...

### L12-2: Context-Free Grammars (CFGs)

Preview: [../../web-content/slides/L12-2.webp](../../web-content/slides/L12-2.webp). Content words: 18.

```text
Context-Free Grammars (CFGs)
Goal is to recognize a larger class of languages
than regular languages.
Context-free grammars (aka Grammars) are a model to
recognize languages.
Finds applications in programming languages
and compiler design.
2 9/2/2026
```

Mapped to:

- part9.md:5: Think of the bracket structure of a program. Every ( must be closed by a matching ) , and brackets can sit inside brackets to any depth. A DFA has finitely many states, so it cannot keep track of...

Best unmarked candidates:

- part9.md:621 (0.14, Quick Revision: Context-Free Grammars): Term Also written as Defined at Card text :- :- :- :- grammar grammars l12-context-free-grammars A set of rewriting...
- part9.md:590 (0.13, Quick Revision: Context-Free Grammars): Grammars and derivations - A CFG is a 4-tuple (V, , P, S) : ==variables==, ==terminals==, ==rules== and the ==start...

### L12-3: Informal Description of CFG

Preview: [../../web-content/slides/L12-3.webp](../../web-content/slides/L12-3.webp). Content words: 22.

```text
Informal Description of CFG
Terminal Symbols
Similar to the input alphabet symbols.
Variables (aka as Non-terminals)
A second type of symbol that can be replaced with a string
of terminals and/or variables.
Usually represented with uppercase letters.
Generates a set of strings.
3 9/2/2026
```

Mapped to:

- part9.md:13: A grammar works with two kinds of symbols and a list of rules. Slide 3 describes the symbols.

Best unmarked candidates:

- part9.md:621 (0.07, Quick Revision: Context-Free Grammars): Term Also written as Defined at Card text :- :- :- :- grammar grammars l12-context-free-grammars A set of rewriting...
- part9.md:109 (0.05, Formal Definition of a CFG): "Disjoint" means no symbol is both a variable and a terminal, so you can always tell which symbols still need...

### L12-4: Informal Description of CFG…

Preview: [../../web-content/slides/L12-4.webp](../../web-content/slides/L12-4.webp). Content words: 25. Flags: check.

```text
Informal Description of CFG…
Substitution rules (or Productions or simply rules)
Rules that dictate how a variable gets replaced.
The lefthand side has the variable that is to be replaced and the
righthand side has replacement "content"
Start variable
A special variable from which the computation proceeds.
Similar to the start state of Finite Automata.
4 9/2/2026
```

Mapped to:

- part9.md:20: Slide 4 adds the other two parts.

Best unmarked candidates:

- part9.md:621 (0.06, Quick Revision: Context-Free Grammars): Term Also written as Defined at Card text :- :- :- :- grammar grammars l12-context-free-grammars A set of rewriting...
- part9.md:113 (0.04, Formal Definition of a CFG): l12-cfg-parts The four parts of a CFG labelled on the grammar of Slide 7: the variables V , the terminals , the...

### L12-5: Process of Computation

Preview: [../../web-content/slides/L12-5.webp](../../web-content/slides/L12-5.webp). Content words: 17.

```text
Process of Computation
Write down the Start variable as the current string.
Step 1
Pick a variable in the current string and replace it
Step 2 with one of its production rules.
Continue Step 2 until no more variables are left.
Step 3
5 9/2/2026
```

Mapped to:

- part9.md:29: A grammar produces a string by repeated replacement. It is like filling in a form: start from a blank outline and fill in parts until nothing is left blank. Slide 5 gives the process in three steps.

Best unmarked candidates:

- part9.md:125 (0.55, Yields and Derives): The process of Slide 5 needs exact names for "one step" and "many steps". Slide 9 gives them.
- part9.md:53 (0.07, Example: $\{0^n1^n \mid n \ge 0\}$): Read the rows from top to bottom. Each row is the current string after one step, and the rule used is written on the...

### L12-6: Example

Preview: [../../web-content/slides/L12-6.webp](../../web-content/slides/L12-6.webp). Content words: 18.

```text
Example
Terminals: {0,1} S → 0S1
Variables: {S} S → 00S11
S → 000S111
Production Rules S → 000111
S → 0S1
S→∈ Hence, this grammar accepts the
Start Symbol S language of the form L = {0n1n | n ≥ 0}
6 9/2/2026
```

Mapped to:

- part9.md:43: The first example builds strings of 0s followed by the same number of 1s. Slide 6 gives a grammar with terminals 0, 1 , one variable S , the rules S 0S1 and S , and start symbol S . Each use of S...

Best unmarked candidates:

- part9.md:132 (0.62, Yields and Derives): For example, with the grammar of Slide 6: in 0S1 , take u = 0 , A = S , v = 1 and the rule S 0S1 . Then 0S1 00S11 ,...
- part9.md:598 (0.54, Quick Revision: Context-Free Grammars): Grammars to know Language Grammar Where :- :- :- 0 n1 n , n 0 == S 0S1 == Slide 6 0 p1 2p S ASB , A 0 , == B 11 ==...

### L12-7: Example

Preview: [../../web-content/slides/L12-7.webp](../../web-content/slides/L12-7.webp). Content words: 21.

```text
Example
Terminals: {0,1} S → ASB
Variables: {S, A, B} S → 0SB
S → 0ASBB
Production Rules: S → 00BB
S → ASB | ∈ S → 0011B
A→ 0 S → 001111
B → 11
Therefore, this grammar accepts the
Start Symbol: S language of the form 0p12p | p ≥ 0
7 9/2/2026
```

Mapped to:

- part9.md:72: Slide 7 uses three variables to give each 0 two 1s. The terminals are 0, 1 , the variables S, A, B , the start symbol S , and the rules are

Best unmarked candidates:

- part9.md:102 (0.59, Formal Definition of a CFG): Part What it is In the grammar of Slide 7 :- :- :- V a non-empty finite set of variables S, A, B a finite set of...
- part9.md:598 (0.57, Quick Revision: Context-Free Grammars): Grammars to know Language Grammar Where :- :- :- 0 n1 n , n 0 == S 0S1 == Slide 6 0 p1 2p S ASB , A 0 , == B 11 ==...

### L12-8: Formal Definition of CFG

Preview: [../../web-content/slides/L12-8.webp](../../web-content/slides/L12-8.webp). Content words: 16.

```text
Formal Definition of CFG
A CFG is the 4-tuple (V, Σ, P, S), where
V is a non-empty finite set called variables,
Σ is a finite set disjoint from V called terminals,
P ⊆ V × {V ∪ Σ}∗ is a finite set of production
rules,
S ∈ V is the Start variable
8 9/2/2026
```

Mapped to:

- part9.md:96: The examples used words such as "variable" and "rule" informally. To prove things about grammars, we need them as exact mathematical objects.

Best unmarked candidates:

- part9.md:132 (0.23, Yields and Derives): For example, with the grammar of Slide 6: in 0S1 , take u = 0 , A = S , v = 1 and the rule S 0S1 . Then 0S1 00S11 ,...
- part9.md:127 (0.23, Yields and Derives): - Yields in one step. Let A V , let u, v (V ) be any strings of variables and terminals, and let A w be a rule. Then...

### L12-9: More Terminologies

Preview: [../../web-content/slides/L12-9.webp](../../web-content/slides/L12-9.webp). Content words: 17. Flags: check.

```text
More Terminologies
If A ∈ V , u, v ∈ (V ∪ Σ)∗ and A → w is a rule, we say that
uAv yields uwv in one step.
This is often denoted as uAv ⇒ uwv. *
For u, v ∈ (V ∪ Σ)∗, we say that u derives v, (written as u ⇒v)
if u = v or
if ∃ a sequence u1, u2, . . . , uk exists for k ≥ 0 and
u ⇒ u1 ⇒ u2 ⇒ . . . ⇒ uk ⇒ v.
9 9/2/2026
```

Mapped to:

- part9.md:123: The process of Slide 5 needs exact names for "one step" and "many steps". Slide 9 gives them.

Best unmarked candidates:

- part9.md:590 (0.08, Quick Revision: Context-Free Grammars): Grammars and derivations - A CFG is a 4-tuple (V, , P, S) : ==variables==, ==terminals==, ==rules== and the ==start...
- part9.md:621 (0.05, Quick Revision: Context-Free Grammars): Term Also written as Defined at Card text :- :- :- :- grammar grammars l12-context-free-grammars A set of rewriting...

### L12-10: Language of CFG

Preview: [../../web-content/slides/L12-10.webp](../../web-content/slides/L12-10.webp). Content words: 13.

```text
Language of CFG
*
The language of G, L(G) = {w ∈ Σ* | S ⇒w}
S yields w in zero or more number of steps
A language L ⊆ Σ∗ is called a context-free language
(CFL in short) if there is a CFG G, such that L = L(G).
10 9/2/2026
```

Mapped to:

- part9.md:134: A grammar derives many strings, some still holding variables. Its language keeps only the finished ones. Slide 10 defines the language of G :

Best unmarked candidates:

- part9.md:590 (0.10, Quick Revision: Context-Free Grammars): Grammars and derivations - A CFG is a 4-tuple (V, , P, S) : ==variables==, ==terminals==, ==rules== and the ==start...
- part9.md:198 (0.09, Equal Numbers of 0s and 1s): L 2 = w 0, 1 0(w) = 1(w)

### L12-11: Designing Problems on CFG

Preview: [../../web-content/slides/L12-11.webp](../../web-content/slides/L12-11.webp). Content words: 21. Flags: check.

```text
Designing Problems on CFG
Construct a CFG that generates the following language
L1 = {anbm | n ≥ 0, n ≤ m ≤ 2n}
start equation element
of
L1 = {∈, ab, aabbb, aaabbbb, aaaabbbbbb,---------}
start equation element of
S → ASB| ∈
A→ a
B → bb | b
11 9/2/2026
```

Mapped to:

- part9.md:146: Designing a grammar means turning a description of a language into rules. The usual trick is to find how a string of the language is built from smaller strings of the same kind. Then write one...

Best unmarked candidates:

- part9.md:292 (0.64, Practice Problems from the Slides): Given. L = a nb m n 0, n < m 2n . Find. A CFG, the smallest strings of L , a derivation of aabbb , and why ab L(G) ....
- part9.md:598 (0.62, Quick Revision: Context-Free Grammars): Grammars to know Language Grammar Where :- :- :- 0 n1 n , n 0 == S 0S1 == Slide 6 0 p1 2p S ASB , A 0 , == B 11 ==...

### L12-12: Designing Problems on CFG…

Preview: [../../web-content/slides/L12-12.webp](../../web-content/slides/L12-12.webp). Content words: 19. Flags: check.

```text
Designing Problems on CFG…
Design a CFG that generates the following language
L2 = {w ∈ {0,1}* | #0(w) = #1(w)}
start equation element of
L2 = {∈, 01, 10, 0101, 110001---------}
S → 1S0S | 0S1S | ∈
12 9/2/2026
```

Mapped to:

- part9.md:194: Now the 0s and 1s can come in any order, so they cannot be built from the outside in. Slide 12 asks for

Best unmarked candidates:

- part9.md:336 (0.68, Practice Problems from the Slides): Deriving a string that starts with 1 In the grammar S 1S0S 0S1S of Slide 12, give a leftmost derivation of 110001 ,...
- part9.md:367 (0.59, Practice Problems from the Slides): Given. The language of strings over a, b with one more a than b; the string baa . Find. A CFG, the reason it is...

### L12-13: Designing Problems on CFG…

Preview: [../../web-content/slides/L12-13.webp](../../web-content/slides/L12-13.webp). Content words: 15. Flags: check.

```text
Designing Problems on CFG…
Design a CFG that generates the following language
L3 ={w ∈ {[, ]}* | w is balanced}
start equation element of
L3 = {∈, [], [[]], [][],---------}
, element of
S → [S] | SS | ∈
13 9/2/2026
```

Mapped to:

- part9.md:226: Balanced brackets are the nesting that finite automata cannot follow. Slide 13 asks for

Best unmarked candidates:

- part9.md:598 (0.56, Quick Revision: Context-Free Grammars): Grammars to know Language Grammar Where :- :- :- 0 n1 n , n 0 == S 0S1 == Slide 6 0 p1 2p S ASB , A 0 , == B 11 ==...
- part9.md:363 (0.15, Practice Problems from the Slides): One more a than b Design a CFG for w a, b a(w) = b(w) + 1 , the strings with exactly one more a than b. Explain why...

### L12-14: Practice Problems

Preview: [../../web-content/slides/L12-14.webp](../../web-content/slides/L12-14.webp). Content words: 13. Flags: check.

```text
Practice Problems
Construct CFGs for the following languages:
(a) L ={anbm | n ≥ 0, 3n ≤ m ≤ 5m}
(b) L ={anbm | n ≥ 0, n < m ≤ 2n}
(c) L = {anbmcl | m = n + l, l, m, n ≥ 0}
14 9/2/2026
```

Mapped to:

- part9.md:264: Slide 14 gives three languages to design grammars for. Each is a question below. Part (a) as printed reads 3n m 5m ; the last letter is a typo for 3n m 5n . As printed, m 5m always holds, so the...

Best unmarked candidates:

- part9.md:154 (0.13, Some a's, Then Between One and Two...): L 1 = a nb m n 0, n m 2n
- part9.md:144 (0.06, The Language of a Grammar): A language L is a context-free language (CFL) if there is a CFG G with L = L(G) . So 0 n1 n n 0 and 0 p1 2p p 0 are...

### L12-15: The Chomsky Hierarchy

Preview: [../../web-content/slides/L12-15.webp](../../web-content/slides/L12-15.webp). Content words: 24.

```text
The Chomsky Hierarchy
In 1950s, Noam Chomsky structured a hierarchy of formal
languages based on the properties of Grammars required to
generate the language.
He classified the grammar into four types (Type 3, Type 2, Type
1 and Type 0) depending on the production rules.
15 CS F351 Theory of Computation
```

Mapped to:

- part9.md:406: Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more powerful grammars, and restricting the right gives weaker ones. The Chomsky hierarchy...

Best unmarked candidates:

- part9.md:508 (0.33, Classifying Grammars): The slide's answers are Type 2, Type 1 and Type 0, the same.
- part9.md:429 (0.25, Languages, Machines and Grammars): l12-hierarchy-sets The Chomsky hierarchy as nested sets, Type 3 innermost, with the machine that recognizes each...

### L12-16: The Chomsky Hierarchy...

Preview: [../../web-content/slides/L12-16.webp](../../web-content/slides/L12-16.webp). Content words: 31.

```text
The Chomsky Hierarchy...
Type Formal Automata Grammar
Name Language
Type 3 Regular Finite Regular
Language Automata(FA) Grammar/Restricted
Grammar
Type 2 Context Free Pushdown Context-Free
Language Automata(PDA Grammar
)
Type 1 Context Linear Context-Sensitive
Sensitive Bounded Grammar
Language Automata(LBA
)
Type 0 Recursive Turing Unrestricted
Enumerable Machine(TM) Grammar
Language
16 CS F351 Theory of Computation
```

Mapped to:

- part9.md:412: Slide 16 lists each type with its class of languages, the machine that recognizes that class, and the grammar that generates it.

Best unmarked candidates:

- part9.md:429 (0.73, Languages, Machines and Grammars): l12-hierarchy-sets The Chomsky hierarchy as nested sets, Type 3 innermost, with the machine that recognizes each...
- part9.md:410 (0.34, The Chomsky Hierarchy): Slide 15 says that in the 1950s Noam Chomsky structured a hierarchy of formal languages. It is based on the...

### L12-17: The Chomsky Hierarchy…

Preview: [../../web-content/slides/L12-17.webp](../../web-content/slides/L12-17.webp). Content words: 8. Flags: check.

```text
The Chomsky Hierarchy…
Typei+1 ⊆ Typei
For i=0,1,2
CS F351 Theory of Computation
17
```

Mapped to:

- part9.md:425: Slide 17 draws the classes as nested sets and writes Type i+1 Type i for i = 0, 1, 2 . So every regular language is context free, every context-free language is context sensitive, and every...

Best unmarked candidates:

- part9.md:408 (0.38, The Chomsky Hierarchy): Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more...
- part9.md:410 (0.35, The Chomsky Hierarchy): Slide 15 says that in the 1950s Noam Chomsky structured a hierarchy of formal languages. It is based on the...

### L12-18: The Chomsky Hierarchy of Grammars

Preview: [../../web-content/slides/L12-18.webp](../../web-content/slides/L12-18.webp). Content words: 10. Flags: check.

```text
The Chomsky Hierarchy of Grammars
A → xB | Bx | x
A, B ∈V
x ∈∑*
CS F351 Theory of Computation
18
```

Mapped to:

- part9.md:439: Slides 18 to 21 build one picture box by box, from the innermost type outwards, and each box writes its rule form. In the forms, V is the set of variables, T the set of terminals (the slides write...

Best unmarked candidates:

- part9.md:471 (0.72, Correcting the Regular Grammar Form): Slide 18 lists A xB Bx x together, as if one grammar could use both xB and Bx . That is an erratum. A grammar that...
- part9.md:527 (0.66, Classifying Grammars): Given. The four grammars. The forms of Slides 18 to 21, with Type 3 corrected to all right linear or all left...

### L12-19: The Chomsky Hierarchy of Grammars…

Preview: [../../web-content/slides/L12-19.webp](../../web-content/slides/L12-19.webp). Content words: 10. Flags: check.

```text
The Chomsky Hierarchy of Grammars…
A → α where α ∈(V + T ) *
A → xB | Bx | x
A, B ∈V
x ∈∑*
CS F351 Theory of Computation
19
```

Mapped to:

- part9.md:445: Type 2, context-free grammar ( Slide 19 ). Rules A with (V + T) : one variable on the left, anything on the right. Every grammar of this chapter so far is Type 2. S 0S1 is Type 2 but not Type 3,...

Best unmarked candidates:

- part9.md:408 (0.32, The Chomsky Hierarchy): Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more...
- part9.md:410 (0.29, The Chomsky Hierarchy): Slide 15 says that in the 1950s Noam Chomsky structured a hierarchy of formal languages. It is based on the...

### L12-20: The Chomsky Hierarchy of Grammars…

Preview: [../../web-content/slides/L12-20.webp](../../web-content/slides/L12-20.webp). Content words: 21. Flags: check.

```text
The Chomsky Hierarchy of Grammars…
α Aβ →αγ β where A∈V ,α , β∈(V +T) *and γ ∈(V +T)+ s.t. LHS ≤ RHS
A → α where α ∈(V + T ) *
Note: In Type 1 Grammar,
A → xB | Bx | x Start Variable can derive
A, B ∈V epsilon symbol unlike,
other variables of
x ∈∑*
Grammar.
CS F351 Theory of Computation
20
```

Mapped to:

- part9.md:449: Type 1, context-sensitive grammar ( Slide 20 ). Rules A with A V , , (V + T) and (V + T) + , a non-empty string. The variable A may be replaced by only when stands on its left and on its right:...

Best unmarked candidates:

- part9.md:512 (0.64, Classifying Grammars): One remark on grammar 2. cA Bc passes the length test that Slide 20 prints. But it is not of the stricter form A ,...
- part9.md:408 (0.28, The Chomsky Hierarchy): Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more...

### L12-21: The Chomsky Hierarchy of Grammars…

Preview: [../../web-content/slides/L12-21.webp](../../web-content/slides/L12-21.webp). Content words: 12. Flags: check.

```text
The Chomsky Hierarchy of Grammars…
α A β →γ where A∈V ,α , β , γ ∈(V + T ) *
α Aβ →αγ β where A∈V ,α , β∈(V +T) *and γ ∈(V +T)+ s.t. LHS ≤ RHS
A → α where α ∈(V + T ) *
A → xB | Bx | x
A, B ∈V
x ∈∑*
CS F351 Theory of Computation
21
```

Mapped to:

- part9.md:455: Type 0, unrestricted grammar ( Slide 21 ). Rules A with A V and , , (V + T) : any string containing at least one variable may be replaced by any string, the empty one included. For example aAb b...

Best unmarked candidates:

- part9.md:408 (0.29, The Chomsky Hierarchy): Context-free grammars have a single variable on the left of every rule. Allowing more on the left gives more...
- part9.md:441 (0.27, The Four Rule Forms): Slides 18 to 21 build one picture box by box, from the innermost type outwards, and each box writes its rule form....

### L12-22: Examples

Preview: [../../web-content/slides/L12-22.webp](../../web-content/slides/L12-22.webp). Content words: 19. Flags: check.

```text
Examples
Determine the highest type number satisfied by the following
Grammar
S → AB S → aSAc | abc S → aSAc | a
A→ a cA → Bc CAa → Bc
B→b B→a B → abc
Type 2 Type 1 Type 0
Grammar Grammar Grammar
22 CS F351 Theory of Computation
```

Mapped to:

- part9.md:488: To classify a grammar, check every rule against the forms from the innermost out, and take the highest type number that every rule satisfies. Slide 22 asks for the highest type of three grammars.

Best unmarked candidates:

- part9.md:410 (0.09, The Chomsky Hierarchy): Slide 15 says that in the 1950s Noam Chomsky structured a hierarchy of formal languages. It is based on the...
- part9.md:608 (0.06, Quick Revision: Context-Free Grammars): The Chomsky hierarchy Type Rule form Machine Where :- :- :- :- 3 all == A xB x == or all A Bx x ==finite automaton==...

### L14-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L14-1.webp](../../web-content/slides/L14-1.webp). Content words: 17. Flags: check.

```text
CS F351 Theory of Computation
Grammars
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part10.md:1: A context-free grammar from part 9 produces a string by replacing variables, one rule at a time. Part 9 asked which strings a grammar can produce. This chapter asks how it produces them. It asks...

Best unmarked candidates:

- part10.md:146 (0.01, Properties of Parse Trees): - Every internal node of the tree is labelled by a variable. An internal node is one with children. Only variables...
- part10.md:85 (0.00, Two Parse Trees for 011010): Can one string have two different trees in one grammar? Slide 6 shows that it can, in the grammar

### L14-2: Computation of String via Derivation

Preview: [../../web-content/slides/L14-2.webp](../../web-content/slides/L14-2.webp). Content words: 26.

```text
Computation of String via Derivation
Derivation is the process of deriving the strings from
the Given Grammar.
By replacing the variables with the terminal symbols.
In each step of substitution, we get the sentential form of the
Grammar.
However, if there are multiple variables on the RHS of
production rule then
Which variable must be choose for replacement.
2 9/3/2026
```

Mapped to:

- part10.md:5: Take the grammar S AB , A a , B b . To produce ab you must replace S , then A and B . After the first step you hold AB , which has two variables, and nothing in the grammar says which one to...

Best unmarked candidates:

- part10.md:23 (0.04, Leftmost and Rightmost Derivations): The slide writes: Replace only the leftmost non-terminal by some production rule at each step , and the same with...
- part10.md:30 (0.04, Leftmost and Rightmost Derivations): A sentential form with one variable leaves no choice of variable: its only variable is both the leftmost and the...

### L14-3: Types of Derivation

Preview: [../../web-content/slides/L14-3.webp](../../web-content/slides/L14-3.webp). Content words: 12.

```text
Types of Derivation
Leftmost Derivation
Replace only the leftmost non-terminal by some
production rule at each step.
Rightmost Derivation
Replace only the rightmost non-terminal by some
production rule at each step.
3 9/3/2026
```

Mapped to:

- part10.md:15: Two derivations that differ only in the order of their steps are tiring to compare. A fixed order removes that freedom, so each way of building a string gets written in one standard way.

Best unmarked candidates:

- part10.md:515 (0.12, Quick Revision: Derivations, Parse...): Derivations and trees - A leftmost derivation replaces ==the leftmost variable== at every step; a rightmost one...
- part10.md:534 (0.11, Quick Revision: Derivations, Parse...): Term Also written as Defined at Card text :- :- :- :- sentential form sentential forms l14-derivations Any string of...

### L14-4: Parse Trees

Preview: [../../web-content/slides/L14-4.webp](../../web-content/slides/L14-4.webp). Content words: 20.

```text
Parse Trees
A parse tree for a string w with respect to a CFG G is a rooted,
ordered tree that represents the derivation of w with respect to
the grammar.
It represents the "syntactic" structure of the string.
Note that, in a parse tree concatenating the symbols from left to right gives the
original string.
4 9/3/2026
```

Mapped to:

- part10.md:40: A derivation is a list, and the same rules can be listed in many orders. What really matters is which rule was applied to which variable. A picture that shows only that, and forgets the order, is...

Best unmarked candidates:

- part10.md:110 (0.32, Two Parse Trees for 011010): Given. The two trees of .
- part10.md:112 (0.31, Two Parse Trees for 011010): Find. The leftmost derivation of each tree.

### L14-5: Example

Preview: [../../web-content/slides/L14-5.webp](../../web-content/slides/L14-5.webp). Content words: 11. Flags: check.

```text
Example
Consider the following CFG, G1
S → 0S1 | ∈
Parse Tree for the string 000111
∈
5 9/3/2026
```

Mapped to:

- part10.md:50: Slide 5 draws the tree of 000111 in the grammar

Best unmarked candidates:

- part10.md:235 (0.52, Questions on Derivations and Ambiguity): From Slide L14-11: are these grammars ambiguous From Slide L14-11. Check whether each grammar is ambiguous or not....
- part10.md:164 (0.13, One Derivation Only in G1): S 0S1 00S11 000S111 000111

### L14-6: More Examples

Preview: [../../web-content/slides/L14-6.webp](../../web-content/slides/L14-6.webp). Content words: 14. Flags: check.

```text
More Examples
Consider the following CFG, G2
S → 1S0S | 0S1S | ∈
∈ ∈
∈ ∈
∈ ∈ ∈ ∈
Parse Tree for the string Different Parse Tree for the same string
011010 011010
6 9/3/2026
```

Mapped to:

- part10.md:83: Can one string have two different trees in one grammar? Slide 6 shows that it can, in the grammar

Best unmarked candidates:

- part10.md:373 (0.62, Questions on Derivations and Ambiguity): Two rightmost derivations of 011010 Ambiguity was defined with leftmost derivations. Show that 011010 also has two...
- part10.md:377 (0.59, Questions on Derivations and Ambiguity): Given. G 2 : S 1S0S 0S1S . The two trees of 011010 on Slide 6. Left tree: root 0S1S , first S , last S 1S0S whose...

### L14-7: Properties of Parse Trees

Preview: [../../web-content/slides/L14-7.webp](../../web-content/slides/L14-7.webp). Content words: 25.

```text
Properties of Parse Trees
Every internal node of the tree is labelled by a variable.
Every leaf node is labelled either by a terminal or by ∈.
Moreover, if a leaf is labelled ∈ then, it is the only child of its
parent.
If an internal node is labelled A and its children are labelled X1, X2, . . . , Xk in
order from left to right, then A → X1X2 . . . Xk is a rule in the CFG.
7 9/3/2026
```

Mapped to:

- part10.md:142: The trees above were read informally. Slide 7 lists the rules every parse tree obeys, so that you can check a drawing.

Best unmarked candidates:

- part10.md:478 (0.63, Questions on Derivations and Ambiguity): Given. G 1 : S 0S1 . The properties of Slide 7: internal nodes are variables; leaves are terminals or ; an leaf is...
- part10.md:470 (0.54, Questions on Derivations and Ambiguity): Which drawings are parse trees For G 1 : S 0S1 , a classmate draws three trees for 01 . Say for each whether it is a...

### L14-8: Derivation and Ambiguity

Preview: [../../web-content/slides/L14-8.webp](../../web-content/slides/L14-8.webp). Content words: 25.

```text
Derivation and Ambiguity
The derivation of a string w with respect to a CFG is a
sequence of substitutions that yields w starting from
the start variable.
Derivation of 000111 with respect to G1: S-> 0S1 | ∈
S ⇒ 0S1 ⇒ 00S11 ⇒ 000S111 ⇒ 000111
Observe that the string 000111 has only one derivation with respect
to G1, because the string generated in each intermediate step has
exactly one variable on the RHS. Every string in L(G1) has exactly
one derivation.
8 9/3/2026
```

Mapped to:

- part10.md:156: Different derivations of one string can mean two different things. Sometimes they are the same tree written in two orders, like the leftmost and rightmost derivations of ab . Sometimes they are...
- part10.md:160: The slide defines: The derivation of a string w with respect to a CFG is a sequence of substitutions that yields w starting from the start variable. Its example is 000111 in G 1 :

Best unmarked candidates:

- part10.md:281 (0.27, Questions on Derivations and Ambiguity): The two trees of ab in G 4 are drawn in .
- part10.md:271 (0.25, Questions on Derivations and Ambiguity): The two trees of aaa from that solution are drawn in .

### L14-9: Derivation and Ambiguity…

Preview: [../../web-content/slides/L14-9.webp](../../web-content/slides/L14-9.webp). Content words: 29.

```text
Derivation and Ambiguity…
G2: S → 1S0S | 0S1S | ∈
Consider the string 0101 in the language of the CFG G2. Below we
show 3 derivations of the string with respect to G2.
Derivation 1: S ⇒ 0S1S ⇒ 01S ⇒ 010S1S ⇒ 0101S ⇒ 0101
Derivation 2: S ⇒ 0S1S ⇒ 0S10S1S ⇒ 0S101S ⇒ 0S101 ⇒ 0101
Derivation 3: S ⇒ 0S1S ⇒ 01S0S1S ⇒ 010S1S ⇒ 0101S ⇒ 0101
In the above example above, derivations 1 and 3 are leftmost
derivations, whereas 2 is not.
We can say that w is ambiguous with respect to G since w has at least 2 leftmost
derivations with respect to G. Otherwise we say that w is unambiguous.
9 9/3/2026
```

Mapped to:

- part10.md:170: G 2 allows two variables in one sentential form, so it allows choices. Slide 9 gives three derivations of 0101 in G 2 and asks which are leftmost. In each line the variable replaced in the next...

Best unmarked candidates:

- part10.md:373 (0.31, Questions on Derivations and Ambiguity): Two rightmost derivations of 011010 Ambiguity was defined with leftmost derivations. Show that 011010 also has two...
- part10.md:348 (0.31, Questions on Derivations and Ambiguity): Is 1100 ambiguous in G2 In G 2 : S 1S0S 0S1S , find every parse tree of 1100 , and say whether 1100 is an ambiguous...

### L14-10: Derivation and Ambiguity… G1: S → 0S1 | ∈

Preview: [../../web-content/slides/L14-10.webp](../../web-content/slides/L14-10.webp). Content words: 29.

```text
Derivation and Ambiguity… G1: S → 0S1 | ∈
G2: S → 1S0S | 0S1S | ∈
A CFG G is said to be ambiguous if it generates some
string ambiguously.
The grammar G1 above is unambiguous and G2 is ambiguous.
A CFL is said to be inherently ambiguous if all CFGs
that accept the language are ambiguous
Let G be a grammar and w ∈ L(G). w is unambiguous with
respect to G if and only if w has a unique parse tree with respect
to G.
10 9/3/2026
```

Mapped to:

- part10.md:210: One ambiguous string is enough to make the whole grammar suspect. The slide writes: A CFG G is said to be ambiguous if it generates some string ambiguously.

Best unmarked candidates:

- part10.md:108 (0.51, Two Parse Trees for 011010): A tree fixes which rule is used at each node but not the order of the steps. Listing the nodes in one fixed order...
- part10.md:348 (0.22, Questions on Derivations and Ambiguity): Is 1100 ambiguous in G2 In G 2 : S 1S0S 0S1S , find every parse tree of 1100 , and say whether 1100 is an ambiguous...

### L14-11: Examples

Preview: [../../web-content/slides/L14-11.webp](../../web-content/slides/L14-11.webp). Content words: 12.

```text
Examples
Check whether the following grammar G1 and G2 are ambiguous
or not
G1: S → SS | a
G2: S → aSb | SS | ∈
11 9/3/2026
```

Mapped to:

- part10.md:231: The first question is the exercise of Slide 11 . The others use the leftmost and rightmost orders, parse trees and the two tests for ambiguity.

Best unmarked candidates:

- part10.md:60 (0.06, The Parse Tree of 000111): l14-tree-000111 The parse tree of 000111 in G1: S to 0S1, three times down the middle, and then S to epsilon.
- part10.md:214 (0.06, Ambiguous Grammars and Inherent...): - G 1 is unambiguous : by One Derivation Only in G1 , every string of L(G 1) has exactly one derivation, so it has...

### L15-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L15-1.webp](../../web-content/slides/L15-1.webp). Content words: 24. Flags: check.

```text
CS F351 Theory of Computation
Chomsky Normal Form of CFG
Instructor: Shashank Gupta
Associate Professor and Applied AI faculty, APPCAIR
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part11.md:1: A context-free grammar (CFG) may have rules of any shape. Its right sides can be long, some rules erase a variable, and some only rename one variable into another. That freedom makes grammars easy...

Best unmarked candidates:

- part11.md:32 (0.11, The Chomsky Normal Form): A BC or A a
- part11.md:36 (0.07, The Chomsky Normal Form): where a is any terminal and A , B and C are any variables, with three conditions:

### L15-2: Normal Forms of CFG

Preview: [../../web-content/slides/L15-2.webp](../../web-content/slides/L15-2.webp). Content words: 17.

```text
Normal Forms of CFG
A CFG is said to be in Normal form when every production
rule of grammar has some specific form/restrictions.
But these restrictions should not hamper the language
generating power of the CFG.
2
```

Mapped to:

- part11.md:5: Two grammars for the same language can look very different. An algorithm that reads grammars is much simpler if it may assume that every rule has one fixed shape.

Best unmarked candidates:

- part11.md:19 (0.29, Normal Forms): One of the simplest and most useful normal forms is known as the Chomsky Normal Form (CNF). The slide's title for...
- part11.md:17 (0.28, Normal Forms): Slide L15-3 says that grammars are often required in a normal form, and names the one this chapter studies. The...

### L15-3: Simplification of CFG

Preview: [../../web-content/slides/L15-3.webp](../../web-content/slides/L15-3.webp). Content words: 11.

```text
Simplification of CFG
CFG is often required in its normal form.
One of the simplest and most useful normal forms
is known as the Chomsky Normal Form (CNF).
3
```

Mapped to:

- part11.md:15: Slide L15-3 says that grammars are often required in a normal form, and names the one this chapter studies. The slide writes:

Best unmarked candidates:

- part11.md:32 (0.19, The Chomsky Normal Form): A BC or A a
- part11.md:9 (0.13, Normal Forms): Slide L15-2 writes:

### L15-4: Chomsky Normal Form (CNF)

Preview: [../../web-content/slides/L15-4.webp](../../web-content/slides/L15-4.webp). Content words: 32.

```text
Chomsky Normal Form (CNF)
A context-free grammar is in CNF if every rule is of the form
A → BC
A→a
where a is any terminal and A, B, and C are any arbitrary variables
except that B and C may not be the start variable (i.e., B, C ∈ V - S). In
addition, sometimes, we permit the rule S → ∈ , if the language derives epsilon
where S is the start variable.
Hence, empty string ∈ may only appear on the RHS of the start symbol S and other
RHS of rules are either exactly 2 variables or a single terminal.
4
```

Mapped to:

- part11.md:22: The aim is a grammar in which every step of a derivation does one simple thing. Each step either splits one variable into exactly two, or turns one variable into one letter.

Best unmarked candidates:

- part11.md:19 (0.27, Normal Forms): One of the simplest and most useful normal forms is known as the Chomsky Normal Form (CNF). The slide's title for...
- part11.md:715 (0.27, Quick Revision: Chomsky Normal Form): The form - Every CNF rule is == A BC == or == A a ==, with B , C not the start variable; S only when == L ==. CNF -...

### L15-5: Why CNF?

Preview: [../../web-content/slides/L15-5.webp](../../web-content/slides/L15-5.webp). Content words: 28.

```text
Why CNF?
The key advantage is that in Chomsky Normal Form, every
derivation of a string of n letters has exactly 2n − 1 steps.
Thus, one can determine if a string is in the language by
exhaustive search of all derivations.
The worst case is just to enumerate all possible derivations with 2n - 1 steps,
which is somehow larger but at least it is solvable.
5
```

Mapped to:

- part11.md:44: In a general grammar a derivation of a short string can be very long. Unit rules rename variables back and forth, and ε rules create variables only to erase them again. In CNF this cannot happen,...

Best unmarked candidates:

- part11.md:602 (0.17, Questions on CNF): Counting derivation steps - (a) In the final CNF grammar of Example 1, derive abbb and count the steps. - (b) How...
- part11.md:700 (0.16, Questions on CNF): Answer. If S 0 could appear inside a derivation, the rule S 0 could erase it there. Then a derivation could grow and...

### L15-6: Other Properties of CNF Grammar

Preview: [../../web-content/slides/L15-6.webp](../../web-content/slides/L15-6.webp). Content words: 15.

```text
Other Properties of CNF Grammar
CNF grammar will also generate a Binary Parse
Tree.
This form of grammar is generally used by "CYK"
algorithm for membership problem of CFG.
6
```

Mapped to:

- part11.md:70: A parse tree of a CNF grammar has a very regular shape, which the slide points out.

Best unmarked candidates:

- part11.md:96 (0.17, Every CFL Has a CNF Grammar): There is an algorithm to construct a grammar G in CNF that is equivalent to a CFG G.
- part11.md:94 (0.15, Every CFL Has a CNF Grammar): The slide states it as a theorem with an algorithm:

### L15-7: Chomsky Normal Form…

Preview: [../../web-content/slides/L15-7.webp](../../web-content/slides/L15-7.webp). Content words: 21.

```text
Chomsky Normal Form…
Every CFL has a CFG in CNF form.
Theorem: There is an algorithm to construct a
grammar G` in CNF that is equivalent to a CFG G.
The algorithm has several stages wherein rules that violate the
conditions are replaced with equivalent ones that are satisfactory.
7
```

Mapped to:

- part11.md:90: Knowing that CNF is convenient is useless unless every context-free language has such a grammar. Slide L15-7 says it does: Every CFL has a CFG in CNF form.

Best unmarked candidates:

- part11.md:30 (0.48, The Chomsky Normal Form): Slide L15-4 gives the definition. A context-free grammar is in CNF if every rule is of the form
- part11.md:32 (0.47, The Chomsky Normal Form): A BC or A a

### L15-8: CNF step 1: add a new start variable

Preview: [../../web-content/slides/L15-8.webp](../../web-content/slides/L15-8.webp). Content words: 6. Flags: needs eyes, check.

```text
Step 1: Add a new Start
Symbol of Grammar.
8
```

Mapped to:

- part11.md:113: The first four stages clean the grammar. They do not yet give the two CNF shapes. But they remove every rule that would spoil them: rules that erase, rules that only rename, and variables that...
- part11.md:117: In CNF the start variable may not appear on a right side. Many grammars break this, for example S ASB , where S calls itself.

Best unmarked candidates:

- part11.md:127 (0.32, Stage 1: A New Start Variable): First, we add a new start variable S 0 and the rule S 0 S , where S was the original start variable.
- part11.md:125 (0.20, Stage 1: A New Start Variable): Slide L15-9 gives it:

### L15-9: Conversion: Step 1

Preview: [../../web-content/slides/L15-9.webp](../../web-content/slides/L15-9.webp). Content words: 17.

```text
Conversion: Step 1
First, we add a new start variable S0 and the rule S0
→ S, where S was the original start variable.
This change guarantees that the start variable
doesn't occur on the right-hand side of any rule.
9
```

Mapped to:

- part11.md:123: Slide L15-9 gives it:

Best unmarked candidates:

- part11.md:292 (0.12, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...
- part11.md:320 (0.11, Example 1, Stage by Stage): 1. Stage 1, new start (slide Step 1, L15-26 ). Add S 0 S . The other rules stay.

### L15-10: CNF step 2: eliminate null productions

Preview: [../../web-content/slides/L15-10.webp](../../web-content/slides/L15-10.webp). Content words: 6. Flags: needs eyes, check.

```text
Step 2: Eliminate Null
Production Rules
10
```

Mapped to:

- part11.md:131: A rule A lets a variable vanish in the middle of a derivation. CNF allows that only for the start variable, so every other ε rule must go, without losing the strings it helped to make.

Best unmarked candidates:

- part11.md:292 (0.08, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...
- part11.md:738 (0.08, Quick Revision: Chomsky Normal Form): Term Also written as Defined at Card text :- :- :- :- normal form normal forms l15-normal-forms A restriction on the...

### L15-11: Conversion: Step 2

Preview: [../../web-content/slides/L15-11.webp](../../web-content/slides/L15-11.webp). Content words: 26.

```text
Conversion: Step 2
Remove an ∈-rule (A → ∈) , where A is not the start
variable.
Then, for every occurrence of an A on the right-hand side of a
rule, add a new rule with that occurrence deleted.
Consider the following Grammar
A → ∈ B → uAv | uv
B → uAv C → u1Au2Au3| u1u2Au3| u1Au2u3 | u1u2u3
C → u1Au2Au3 ∈-Free CFG
11
```

Mapped to:

- part11.md:137: Slide L15-11 gives it. Remove an ε rule A , where A is not the start variable. Then, for every occurrence of A on the right side of a rule, add a new rule with that occurrence deleted. The slide's...

Best unmarked candidates:

- part11.md:294 (0.13, The Three-Step Summary): Converting a CFG to CNF 1. Stage 1, new start. Add S 0 S . 2. Stage 2, ε rules. While some rule A with A S 0...
- part11.md:252 (0.10, The Full Conversion): After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer...

### L15-12: CNF step 3: eliminate unit productions

Preview: [../../web-content/slides/L15-12.webp](../../web-content/slides/L15-12.webp). Content words: 6. Flags: needs eyes, check.

```text
Step 3: Eliminate Unit
Production Rules
12
```

Mapped to:

- part11.md:154: A unit rule has a single variable on the right, such as A B . It only renames one variable into another, which CNF does not allow.

Best unmarked candidates:

- part11.md:292 (0.11, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...
- part11.md:242 (0.10, Where the Grammar Stands Now): Slide L15-20 states this as a theorem. If L is a context-free language, then there is a CFG for L - that has no ε...

### L15-13: Conversion: Step 3

Preview: [../../web-content/slides/L15-13.webp](../../web-content/slides/L15-13.webp). Content words: 13.

```text
Conversion: Step 3
Remove a unit rule A → B.
Then, whenever a rule B → u appears, we add the new rule
A → u.
We repeat these steps until we eliminate all the unit
rules.
13
```

Mapped to:

- part11.md:160: Slide L15-13 gives it. Remove a unit rule A B . Then, whenever a rule B u appears, add the new rule A u . Repeat until no unit rules remain. The new rules let A jump straight to whatever B could...

Best unmarked candidates:

- part11.md:554 (0.14, Questions on CNF): Unit rules in a cycle Remove all unit rules from S A ab , A B a , B A bb .
- part11.md:292 (0.14, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...

### L15-14: Conversion: Step 3…

Preview: [../../web-content/slides/L15-14.webp](../../web-content/slides/L15-14.webp). Content words: 13. Flags: check.

```text
Conversion: Step 3…
Suppose a grammar had the following rules:
A→ B
B→u
Then the grammar formed by removing the rule A → B will have
the corresponding set of rules
B→u
A → u (New rule added)
14
```

Mapped to:

- part11.md:164: Slide L15-14 shows it on the smallest case. The grammar has A B and B u . Removing A B leaves B u and adds A u . A derivation A B u of two steps becomes A u in one.

Best unmarked candidates:

- part11.md:288 (0.12, Stage 6: Terminals in Pairs): Slide L15-24 gives it. If there is a rule A uv where u or v is a terminal, say u , replace it by A Uv and add the...
- part11.md:294 (0.11, The Three-Step Summary): Converting a CFG to CNF 1. Stage 1, new start. Add S 0 S . 2. Stage 2, ε rules. While some rule A with A S 0...

### L15-15: CNF step 4: eliminate useless symbols

Preview: [../../web-content/slides/L15-15.webp](../../web-content/slides/L15-15.webp). Content words: 5. Flags: needs eyes, check.

```text
Step 4: Eliminate Useless
Symbols
15
```

Mapped to:

- part11.md:170: Some variables can never take part in making a string of terminals. Their rules only make the grammar bigger, so they are removed.

Best unmarked candidates:

- part11.md:193 (0.20, Stage 4: Removing Useless Symbols): Find. The grammar with no useless symbols.
- part11.md:210 (0.20, Stage 4: Removing Useless Symbols): Find. The grammar with no useless symbols.

### L15-16: Useless Symbols

Preview: [../../web-content/slides/L15-16.webp](../../web-content/slides/L15-16.webp). Content words: 23.

```text
Useless Symbols
Eliminate the variables which can't derive any terminal
symbols from the given grammar.
Non-generating Symbols
Remove the variables which are never present in
sentential form of grammar.
Non-reachable Symbols
By eliminating the above two variables, the resultant grammar
doesn't contain useless symbols.
16
```

Mapped to:

- part11.md:176: Slide L15-16 names the two kinds of useless symbol:

Best unmarked candidates:

- part11.md:195 (0.28, Stage 4: Removing Useless Symbols): Method. Remove non-generating variables, then non-reachable ones.
- part11.md:212 (0.28, Stage 4: Removing Useless Symbols): Method. Remove non-generating variables, then non-reachable ones.

### L15-17: Example

Preview: [../../web-content/slides/L15-17.webp](../../web-content/slides/L15-17.webp). Content words: 5.

```text
Example
S→ AB | a S→ a
A→ BC | b A→ b S→ a
B→ BD D→ a
D→ a
17
```

Mapped to:

- part11.md:187: Slide L15-17 works the first example.

Best unmarked candidates:

- part11.md:409 (0.21, A Second Example): S ASA aB A B S B b
- part11.md:421 (0.17, A Second Example): 2. Stage 2, ε rules. B is nullable ( B ), and then A ( A B ). S is not: aB needs a , and ASA needs S . - Remove B (...

### L15-18: More Examples

Preview: [../../web-content/slides/L15-18.webp](../../web-content/slides/L15-18.webp). Content words: 10.

```text
More Examples
S → ABC | BaB S → BaB S → BaB
A → aA | aaa | BaC A → aA | aaa B → bBb | a
B → bBb | a B → bBb | a
C → CA | AC
18
```

Mapped to:

- part11.md:204: Slide L15-18 works a second example in the same order.

Best unmarked candidates:

- part11.md:452 (0.10, A Second Example): Variable Rules :- :- S 0 AC DB a SA AS S AC DB a SA AS A b AC DB a SA AS B b C SA D a
- part11.md:409 (0.10, A Second Example): S ASA aB A B S B b

### L15-19: Summary of Conversion Steps Till Now

Preview: [../../web-content/slides/L15-19.webp](../../web-content/slides/L15-19.webp). Content words: 24. Flags: check.

```text
Summary of Conversion Steps Till Now
Elimination of Null Productions, Unit Rules and Useless
Symbols.
Current form of CFG after the above three pre-
processing steps.
A→ a
OR
A→ 𝜶 (where 𝜶 is a string of two or more terminals or variables)
19
```

Mapped to:

- part11.md:231: After stages 2, 3 and 4 the grammar has no ε rules except possibly for the start, no unit rules and no useless symbols. Slide L15-19 describes what is left: every rule is now

Best unmarked candidates:

- part11.md:292 (0.15, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...
- part11.md:294 (0.09, The Three-Step Summary): Converting a CFG to CNF 1. Stage 1, new start. Add S 0 S . 2. Stage 2, ε rules. While some rule A with A S 0...

### L15-20: Summary of Conversion Steps Till Now...

Preview: [../../web-content/slides/L15-20.webp](../../web-content/slides/L15-20.webp). Content words: 20.

```text
Summary of Conversion Steps Till Now...
Theorem: if L is a CFL,
then there is a CFG for L - {∈} that has
No ∈-productions.
No Unit productions.
No Useless Symbols.
i.e., every RHS of rule is either a single terminal or has length >= 2.
20
```

Mapped to:

- part11.md:240: Slide L15-20 states this as a theorem. If L is a context-free language, then there is a CFG for L - that has no ε productions, no unit productions and no useless symbols. So every right side is...

Best unmarked candidates:

- part11.md:292 (0.13, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...
- part11.md:235 (0.09, Where the Grammar Stands Now): - A a , a single terminal, or - A , where is a string of two or more terminals or variables.

### L15-21: Step 5: Shortening of RHS

Preview: [../../web-content/slides/L15-21.webp](../../web-content/slides/L15-21.webp). Content words: 6. Flags: check.

```text
Step 5: Shortening of RHS
of Production Rules
21
```

Mapped to:

- part11.md:250: After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer than two, and terminals standing beside other symbols. The last two stages fix them.
- part11.md:254: A rule such as A BCD has three symbols on the right, and CNF allows two. The idea is to split off one symbol at a time, handing the rest to a new variable.

Best unmarked candidates:

- part11.md:270 (0.09, Stage 5: Shortening Long Right Sides): shows the chain as a tree.
- part11.md:272 (0.07, Stage 5: Shortening Long Right Sides): l15-shorten-chain Shortening A u 1u 2u 3u 4 by the chain of L15-22: A u 1A 1 , A 1 u 2A 2 , A 2 u 3u 4 , so each...

### L15-22: Conversion: Step 5

Preview: [../../web-content/slides/L15-22.webp](../../web-content/slides/L15-22.webp). Content words: 23. Flags: check.

```text
Conversion: Step 5
We replace each rule A → u1u2 · · · uk, (where k ≥ 3 and each ui is a variable or
terminal symbol) with the following rules
A → u1A1,
A1 → u2A2,
A2 → u3A3,
.
.
.,
and Ak−2 → uk−1uk
The Ai's are new variables added to the Grammar.
22
```

Mapped to:

- part11.md:260: Slide L15-22 gives it. Replace each rule A u 1u 2 u k , with k 3 and each u i a variable or a terminal, by the chain

Best unmarked candidates:

- part11.md:252 (0.11, The Full Conversion): After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer...
- part11.md:292 (0.10, The Three-Step Summary): Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules,...

### L15-23: Step 6: Replacement of few

Preview: [../../web-content/slides/L15-23.webp](../../web-content/slides/L15-23.webp). Content words: 7. Flags: check.

```text
Step 6: Replacement of few
terminals with variables on
RHS.
23
```

Mapped to:

- part11.md:280: After shortening, a right side of length 2 may still hold a terminal, as in A aB . CNF allows a terminal only alone.

Best unmarked candidates:

- part11.md:235 (0.05, Where the Grammar Stands Now): - A a , a single terminal, or - A , where is a string of two or more terminals or variables.
- part11.md:465 (0.04, A Second Example): l15-ex2-stages Example 2 of L15-37 after each stage: new start, removal (with the new rule A and its removal), unit...

### L15-24: Conversion: Step 6

Preview: [../../web-content/slides/L15-24.webp](../../web-content/slides/L15-24.webp). Content words: 23. Flags: check.

```text
Conversion: Step 6
Replacing few terminal symbols on the RHS.
If there is a rule of the form A → uv where at least one of either u or v is a
terminal symbol (let's assume u), then replace the rule A → uv with
A → Uv
U → u (new rule added)
where U is a new variable added to the grammar. Repeat until no such rules
remain.
24
```

Mapped to:

- part11.md:286: Slide L15-24 gives it. If there is a rule A uv where u or v is a terminal, say u , replace it by A Uv and add the rule U u , where U is a new variable. Repeat until no such rule remains. One new...

Best unmarked candidates:

- part11.md:252 (0.13, The Full Conversion): After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer...
- part11.md:262 (0.11, Stage 5: Shortening Long Right Sides): Slide L15-22 gives it. Replace each rule A u 1u 2 u k , with k 3 and each u i a variable or a terminal, by the chain

### L15-25: Summary of Conversion Steps

Preview: [../../web-content/slides/L15-25.webp](../../web-content/slides/L15-25.webp). Content words: 17.

```text
Summary of Conversion Steps
Introduce a new Start Symbol
Step 1
Eliminate ∈ rules, unit and useless symbols.
Step 2
Take care of rules with more than two terminals or
Step 3 variables on the RHS.
25
```

Mapped to:

- part11.md:290: Slide L15-25 sums up the conversion in three steps. Step 1 introduces a new start symbol. Step 2 eliminates ε rules, unit rules and useless symbols. Step 3 takes care of rules with more than two...

Best unmarked candidates:

- part11.md:105 (0.10, Every CFL Has a CNF Grammar): l15-pipeline The six stages of the CNF conversion, as the method slides number them, with the three-step summary of...
- part11.md:252 (0.08, The Full Conversion): After cleaning, a right side is either one terminal or two or more symbols. Two problems remain: right sides longer...

### L15-26: Example

Preview: [../../web-content/slides/L15-26.webp](../../web-content/slides/L15-26.webp). Content words: 23. Flags: check.

```text
Example
CFG Step 1: Add a new Start Symbol
S → ASB | ab S0 → S (New Rule Added)
A → aASA | a | ∈ S → ASB | ab
B → SbS | A | bb A → aASA | a | ∈
B → SbS | A | bb
26
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:306: The worked example of the slides converts one grammar all the way, one slide per change. The slides label the stages Step 1 to Step 5; the stage numbers of these notes are given beside them.

Best unmarked candidates:

- part11.md:324 (0.21, Example 1, Stage by Stage): 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both...
- part11.md:338 (0.18, Example 1, Stage by Stage): - Remove B A ( L15-30 , Step 3b). B gets all of A 's rules: B SbS bb aASA a aSA aAS aS . 4. Stage 4, useless symbols...

### L15-27: Example……

Preview: [../../web-content/slides/L15-27.webp](../../web-content/slides/L15-27.webp). Content words: 23. Flags: check.

```text
Example……
Step 2: Remove ∈ Productions Step 2a: Removing A → ∈
S0 → S S0 → S
S → ASB | ab S → ASB | ab | SB
A → aASA | a | ∈ A → aASA | a | aSA | aAS | aS
B → SbS | A | bb B → SbS | bb | A | ∈
27
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:322: 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both its rules need a terminal ( ab ) or S itself ( ASB ). - Remove A ( L15-27 , Step...

Best unmarked candidates:

- part11.md:312 (0.31, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb
- part11.md:329 (0.21, Example 1, Stage by Stage): - Remove B ( L15-28 , Step 2b). S ASB gives S AS ; S SB would give S S , which is left out, as the slide notes. No...

### L15-28: Example……

Preview: [../../web-content/slides/L15-28.webp](../../web-content/slides/L15-28.webp). Content words: 25. Flags: check.

```text
Example……
Step 2b: Removing B → ∈
S0 → S S0 → S
S → ASB | ab | SB S → ASB | ab | SB | AS
A → aASA | a | aSA | aAS | aS A → aASA | a | aSA | aAS | aS
B → SbS | bb | A | ∈ B → SbS | bb | A
We did not add S → S since, it is a
redundant rule
28
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:327: - Remove B ( L15-28 , Step 2b). S ASB gives S AS ; S SB would give S S , which is left out, as the slide notes. No other rule has B . Now S ASB ab SB AS and B SbS bb A .

Best unmarked candidates:

- part11.md:324 (0.30, Example 1, Stage by Stage): 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both...
- part11.md:312 (0.27, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb

### L15-29: Example……

Preview: [../../web-content/slides/L15-29.webp](../../web-content/slides/L15-29.webp). Content words: 24. Flags: check.

```text
Example……
Step 3: Remove Unit Rules Step 3a: Removing S0 → S
S0 → S S0 → ASB | ab | SB | AS
S → ASB | ab | SB | AS S → ASB | ab | SB | AS
A → aASA | a | aSA | aAS | aS A → aASA | a | aSA | aAS | aS
B → SbS | bb | A B → SbS | bb | A
29
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:331: 3. Stage 3, unit rules (slide Step 3). The unit rules are S 0 S and B A . - Remove S 0 S ( L15-29 , Step 3a). S 0 gets all of S 's rules: S 0 ASB ab SB AS .

Best unmarked candidates:

- part11.md:324 (0.31, Example 1, Stage by Stage): 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both...
- part11.md:312 (0.28, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb

### L15-30: Example…….

Preview: [../../web-content/slides/L15-30.webp](../../web-content/slides/L15-30.webp). Content words: 25. Flags: check.

```text
Example…….
Remove other Unit Rules….. Step 3b: Removing B → A
S0 → ASB | ab | SB | AS S0 → ASB | ab | SB | AS
S → ASB | ab | SB | AS S → ASB | ab | SB | AS
A → aASA | a | aSA | aAS | aS A → aASA | a | aSA | aAS | aS
B → SbS | bb | A B → SbS | bb | aASA | a | aSA | aAS | aS
30
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:336: - Remove B A ( L15-30 , Step 3b). B gets all of A 's rules: B SbS bb aASA a aSA aAS aS . 4. Stage 4, useless symbols (not on the slides). Every variable generates a string ( S ab , A a , B bb )...

Best unmarked candidates:

- part11.md:324 (0.32, Example 1, Stage by Stage): 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both...
- part11.md:312 (0.28, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb

### L15-31: Example……

Preview: [../../web-content/slides/L15-31.webp](../../web-content/slides/L15-31.webp). Content words: 27. Flags: check.

```text
Example……
Step 4: Shortening the RHS Step 4: Shortening the RHS
S0 → ASB | ab | SB | AS S0 → PB | ab | SB | AS
S → ASB | ab | SB | AS S → PB | ab | SB | AS
A → aASA | a | aSA | aAS | aS A → aPA | a | aSA | aP | aS
B → SbS | bb | aASA | a | aSA | aAS | aS B → SbS | bb | aPA | a | aSA | aP | aS
P→ AS (New Rule Added)
31
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:341: 5. Stage 5, shortening (slide Step 4). The long right sides are ASB , aASA , aSA , aAS and SbS . The slides group pairs instead of building the chain of L15-22; both are valid, because each new...

Best unmarked candidates:

- part11.md:324 (0.27, Example 1, Stage by Stage): 2. Stage 2, ε rules (slide Step 2). The nullable variables are A ( A ) and then B ( B A ). S is not nullable: both...
- part11.md:312 (0.23, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb

### L15-32: Example……

Preview: [../../web-content/slides/L15-32.webp](../../web-content/slides/L15-32.webp). Content words: 26. Flags: check.

```text
Example……
Step 4: Shortening the RHS... Step 4: Shortening the RHS….
S0 → PB | ab | SB | AS S0 → PB | ab | SB | AS
S → PB | ab | SB | AS S → PB | ab | SB | AS
A → aPA | a | aSA | aP | aS A → aQ | a | aSA | aP | aS
B → SbS | bb | aPA | a | aSA | aP | aS B → SbS | bb | aQ | a | aSA | aP | aS
P→ AS P→ AS
Q→ PA (New Rule Added)
32
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:346: - Q PA ( L15-32 ). aPA becomes aQ .

Best unmarked candidates:

- part11.md:366 (0.14, Example 1, Stage by Stage): Variable Rules :- :- S 0 PB UV SB AS S PB UV SB AS A UQ a UR UP US B TS VV UQ a UR UP US P AS Q PA R SA T SV U a V b
- part11.md:312 (0.14, Example 1, Stage by Stage): S ASB ab A aASA a B SbS A bb

### L15-33: Example……

Preview: [../../web-content/slides/L15-33.webp](../../web-content/slides/L15-33.webp). Content words: 27. Flags: check.

```text
Example……
Step 4: Shortening the RHS.. Step 4: Shortening the RHS…..
S0 → PB | ab | SB | AS S0 → PB | ab | SB | AS
S → PB | ab | SB | AS S → PB | ab | SB | AS
A → aQ | a | aSA | aP | aS A → aQ | a | aR | aP | aS
B → SbS | bb | aQ | a | aSA | aP | aS B → SbS | bb | aQ | a | aR | aP | aS
P→ AS P→ AS
Q→ PA Q→ PA
R→ SA (New Rule Added)
33
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:350: - R SA ( L15-33 ). aSA becomes aR .

Best unmarked candidates:

- part11.md:366 (0.18, Example 1, Stage by Stage): Variable Rules :- :- S 0 PB UV SB AS S PB UV SB AS A UQ a UR UP US B TS VV UQ a UR UP US P AS Q PA R SA T SV U a V b
- part11.md:360 (0.14, Example 1, Stage by Stage): 6. Stage 6, terminals (slide Step 5, L15-35 ). Add U a and V b . Then ab becomes UV , bb becomes VV , aQ , aR , aP ,...

### L15-34: Example……

Preview: [../../web-content/slides/L15-34.webp](../../web-content/slides/L15-34.webp). Content words: 27. Flags: check.

```text
Example……
Step 4: Shortening the RHS.. Step 4: Shortening the RHS….
S0 → PB | ab | SB | AS S0 → PB | ab | SB | AS
S → PB | ab | SB | AS S → PB | ab | SB | AS
A → aQ | a | aR | aP | aS A → aQ | a | aR | aP | aS
B → SbS | bb | aQ | a | aR | aP | aS B → TS | bb | aQ | a | aR | aP | aS
P→ AS P→ AS
Q→ PA Q→ PA
R→ SA R→ SA
T → Sb (New Rule Added)
34
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:354: - T Sb ( L15-34 ). SbS becomes TS .

Best unmarked candidates:

- part11.md:366 (0.22, Example 1, Stage by Stage): Variable Rules :- :- S 0 PB UV SB AS S PB UV SB AS A UQ a UR UP US B TS VV UQ a UR UP US P AS Q PA R SA T SV U a V b
- part11.md:360 (0.17, Example 1, Stage by Stage): 6. Stage 6, terminals (slide Step 5, L15-35 ). Add U a and V b . Then ab becomes UV , bb becomes VV , aQ , aR , aP ,...

### L15-35: Example…….

Preview: [../../web-content/slides/L15-35.webp](../../web-content/slides/L15-35.webp). Content words: 34. Flags: check.

```text
Example…….
Step 5: Replacing few Terminals on RHS Step 5: Replacing few Terminals on RHS
S0 → PB | ab | SB | AS S0 → PB | UV | SB | AS
S → PB | ab | SB | AS S → PB | UV | SB | AS
A → aQ | a | aR | aP | aS A → UQ | a | UR | UP | US
B → TS | bb | aQ | a | aR | aP | aS B → TS | VV | UQ | a | UR | UP |
P→ AS US
Q→ PA P→ AS
R→ SA Q→ PA
T → Sb R→ SA
T → SV
U→a (New Rule Added)
V→b (New Rule Added)
35
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:358: 6. Stage 6, terminals (slide Step 5, L15-35 ). Add U a and V b . Then ab becomes UV , bb becomes VV , aQ , aR , aP , aS become UQ , UR , UP , US , and T Sb becomes T SV . The rules A a and B a...

Best unmarked candidates:

- part11.md:366 (0.47, Example 1, Stage by Stage): Variable Rules :- :- S 0 PB UV SB AS S PB UV SB AS A UQ a UR UP US B TS VV UQ a UR UP US P AS Q PA R SA T SV U a V b
- part11.md:607 (0.14, Questions on CNF): Given. The final grammar of Example 1: S 0 PB UV SB AS , S PB UV SB AS , B TS VV , U a , V b , and the others. The...

### L15-36: Final Resultant Grammar in CNF Form

Preview: [../../web-content/slides/L15-36.webp](../../web-content/slides/L15-36.webp). Content words: 32. Flags: check.

```text
Final Resultant Grammar in CNF Form
Original CFG Resultant CFG in CNF Form
S → ASB | ab S0 → PB | UV | SB | AS
A → aASA | a | ∈ S → PB | UV | SB | AS
B → SbS | A | bb A → UQ | a | UR | UP | US
B → TS | VV | UQ | a | UR | UP | US
P→ AS
Q→ PA
R→ SA
T → SV
U→a
V→b
36
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:362: The final grammar, as on Slide L15-36 :

Best unmarked candidates:

- part11.md:607 (0.16, Questions on CNF): Given. The final grammar of Example 1: S 0 PB UV SB AS , S PB UV SB AS , B TS VV , U a , V b , and the others. The...
- part11.md:360 (0.14, Example 1, Stage by Stage): 6. Stage 6, terminals (slide Step 5, L15-35 ). Add U a and V b . Then ab becomes UV , bb becomes VV , aQ , aR , aP ,...

### L15-37: More Examples

Preview: [../../web-content/slides/L15-37.webp](../../web-content/slides/L15-37.webp). Content words: 20. Flags: check.

```text
More Examples
CFG Step 1: Add a new start symbol
S → ASA | aB S0 → S (New Rule Added)
A→B|S S → ASA | aB
B→b|∈ A→B|S
B→b|∈
CS F351 Theory of Computation 37
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:403: The second worked example of the slides is smaller, but it shows two things the first did not. It has a unit rule whose target is the start variable, and ε removal creates a new ε rule.

Best unmarked candidates:

- part11.md:421 (0.25, A Second Example): 2. Stage 2, ε rules. B is nullable ( B ), and then A ( A B ). S is not: aB needs a , and ASA needs S . - Remove B (...
- part11.md:430 (0.21, A Second Example): 3. Stage 3, unit rules. The unit rules are S 0 S , A B and A S . - Remove S 0 S ( L15-40 ). S 0 ASA aB a SA AS .

### L15-38: Example…….

Preview: [../../web-content/slides/L15-38.webp](../../web-content/slides/L15-38.webp). Content words: 17. Flags: check.

```text
Example…….
Step 2: Remove ∈ Productions Step 2a: Removing B → ∈
S0 → S S0 → S
S → ASA | aB S → ASA | aB | a
A→B|S A→B|S|∈
B→b|∈ B→b
CS F351 Theory of Computation 38
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:419: 2. Stage 2, ε rules. B is nullable ( B ), and then A ( A B ). S is not: aB needs a , and ASA needs S . - Remove B ( L15-38 ). S aB gives S a . A B gives A , a new ε rule. Now S ASA aB a , A B S ,...

Best unmarked candidates:

- part11.md:409 (0.38, A Second Example): S ASA aB A B S B b
- part11.md:430 (0.22, A Second Example): 3. Stage 3, unit rules. The unit rules are S 0 S , A B and A S . - Remove S 0 S ( L15-40 ). S 0 ASA aB a SA AS .

### L15-39: Example……

Preview: [../../web-content/slides/L15-39.webp](../../web-content/slides/L15-39.webp). Content words: 16. Flags: check.

```text
Example……
Step 2b: Removing A → ∈
S0 → S S0 → S
S → ASA | aB | a S → ASA | aB | a | SA | AS
A→B|S|∈ A→B|S
B→b B→b
CS F351 Theory of Computation 39
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:424: - Remove A ( L15-39 ). S ASA has two A s: delete the first, the second or both, giving SA , AS and S ; the last is S S and is left out. Now S ASA aB a SA AS , A B S .

Best unmarked candidates:

- part11.md:409 (0.37, A Second Example): S ASA aB A B S B b
- part11.md:430 (0.25, A Second Example): 3. Stage 3, unit rules. The unit rules are S 0 S , A B and A S . - Remove S 0 S ( L15-40 ). S 0 ASA aB a SA AS .

### L15-40: Example……

Preview: [../../web-content/slides/L15-40.webp](../../web-content/slides/L15-40.webp). Content words: 19. Flags: check.

```text
Example……
Step 3: Remove Unit Rules Step 3a: Removing S0 → S
S0 → S S0 → ASA | aB | a | SA | AS
S → ASA | aB | a | SA | AS S → ASA | aB | a | SA | AS
A→B|S A→B|S
B→b B→b
CS F351 Theory of Computation 40
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:428: 3. Stage 3, unit rules. The unit rules are S 0 S , A B and A S . - Remove S 0 S ( L15-40 ). S 0 ASA aB a SA AS .

Best unmarked candidates:

- part11.md:409 (0.34, A Second Example): S ASA aB A B S B b
- part11.md:426 (0.29, A Second Example): - Remove A ( L15-39 ). S ASA has two A s: delete the first, the second or both, giving SA , AS and S ; the last is S...

### L15-41: Example……

Preview: [../../web-content/slides/L15-41.webp](../../web-content/slides/L15-41.webp). Content words: 20. Flags: check.

```text
Example……
Remove other Unit Rules Step 3b: Removing A → B
S0 → ASA | aB | a | SA | AS S0 → ASA | aB | a | SA | AS
S → ASA | aB | a | SA | AS S → ASA | aB | a | SA | AS
A→B|S A→S|b
B→b B→b
CS F351 Theory of Computation 41
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:433: - Remove A B ( L15-41 ). B 's only rule is B b , so A S b .

Best unmarked candidates:

- part11.md:409 (0.34, A Second Example): S ASA aB A B S B b
- part11.md:430 (0.31, A Second Example): 3. Stage 3, unit rules. The unit rules are S 0 S , A B and A S . - Remove S 0 S ( L15-40 ). S 0 ASA aB a SA AS .

### L15-42: Example…….

Preview: [../../web-content/slides/L15-42.webp](../../web-content/slides/L15-42.webp). Content words: 20. Flags: check.

```text
Example…….
Remove other Unit Rules Step 3c: Removing A → S
S0 → ASA | aB | a | SA | AS S0 → ASA | aB | a | SA | AS
S → ASA | aB | a | SA | AS S → ASA | aB | a | SA | AS
A→S|b A → b | ASA | aB | a | SA | AS
B→b B→b
CS F351 Theory of Computation 42
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:437: - Remove A S ( L15-42 ). A gets all of S 's rules: A b ASA aB a SA AS . 4. Stage 4, useless symbols (not on the slides). Every variable generates ( S a , A b , B b ) and is reached from S 0 ....

Best unmarked candidates:

- part11.md:409 (0.32, A Second Example): S ASA aB A B S B b
- part11.md:426 (0.30, A Second Example): - Remove A ( L15-39 ). S ASA has two A s: delete the first, the second or both, giving SA , AS and S ; the last is S...

### L15-43: Example…….

Preview: [../../web-content/slides/L15-43.webp](../../web-content/slides/L15-43.webp). Content words: 17. Flags: check.

```text
Example…….
Step 4: Shortening the RHS Step 4: Shortening the RHS
S0 → ASA | aB | a | SA | AS S0 → AC | aB | a | SA | AS
S → ASA | aB | a | SA | AS S → AC | aB | a | SA | AS
A → b | ASA | aB | a | SA | AS A → b | AC | aB | a | SA | AS
B→b B→b
C → SA
CS F351 Theory of Computation 43
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:442: 5. Stage 5, shortening ( L15-43 ). Only ASA is long. Add C SA , and ASA becomes AC in the rules of S 0 , S and A .

Best unmarked candidates:

- part11.md:452 (0.31, A Second Example): Variable Rules :- :- S 0 AC DB a SA AS S AC DB a SA AS A b AC DB a SA AS B b C SA D a
- part11.md:426 (0.27, A Second Example): - Remove A ( L15-39 ). S ASA has two A s: delete the first, the second or both, giving SA , AS and S ; the last is S...

### L15-44: Example…

Preview: [../../web-content/slides/L15-44.webp](../../web-content/slides/L15-44.webp). Content words: 19. Flags: check.

```text
Example…
Step 5: Replacing few Terminals on RHS Step 5: Replacing few Terminals on RHS
S0 → AC | aB | a | SA | AS S0 → AC | DB | a | SA | AS
S → AC | aB | a | SA | AS S → AC | DB | a | SA | AS
A → b | AC | aB | a | SA | AS A → b | AC | DB | a | SA | AS
B→b B→b
C → SA C → SA
D→a
CS F351 Theory of Computation 44
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:446: 6. Stage 6, terminals ( L15-44 ). Only aB has a terminal beside a variable. Add D a , and aB becomes DB .

Best unmarked candidates:

- part11.md:426 (0.18, A Second Example): - Remove A ( L15-39 ). S ASA has two A s: delete the first, the second or both, giving SA , AS and S ; the last is S...
- part11.md:444 (0.15, A Second Example): 5. Stage 5, shortening ( L15-43 ). Only ASA is long. Add C SA , and ASA becomes AC in the rules of S 0 , S and A .

### L15-45: More Examples

Preview: [../../web-content/slides/L15-45.webp](../../web-content/slides/L15-45.webp). Content words: 16. Flags: check.

```text
More Examples
Consider the following CFG and convert it into CNF CFG.
S → aXbX
X → aY | bY | ∈
Y→X|c
CS F351 Theory of Computation 45
BITS Pilani, Pilani Campus
```

Mapped to:

- part11.md:477: The first question is the practice problem of the slides; the others take the stages apart one at a time.

Best unmarked candidates:

- part11.md:413 (0.09, A Second Example): Find. An equivalent grammar in CNF.
- part11.md:463 (0.08, A Second Example): shows the stages of the second example.

### L16-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L16-1.webp](../../web-content/slides/L16-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Decision Problems in CFG
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part12.md:1: A grammar describes a language that is usually infinite, so we cannot simply list its strings and look. This chapter gives algorithms that answer three questions about a context-free grammar by...

Best unmarked candidates:

- part12.md:557 (0.07, Quick Revision: Decision Problems in CFG): Unsolvable problems - No algorithm decides whether a CFG is ==ambiguous==, whether == L(G 1) = L(G 2) ==, whether...
- part12.md:549 (0.04, Quick Revision: Decision Problems in CFG): CYK - X i,j holds the variables that derive == w i w j ==, in row == j - i + 1 == from the bottom. Table - A cell...

### L16-2: Decision Properties of CFLs

Preview: [../../web-content/slides/L16-2.webp](../../web-content/slides/L16-2.webp). Content words: 20.

```text
Decision Properties of CFLs
Questions we can ask about context free languages and how
can we answer such questions.
Given CFLs, can we develop algorithms that answer the
following questions:
Is the language empty?
Is the language finite?
Is a given string in the language?
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:5: Suppose a compiler writer hands you a grammar. Before using it you might ask: does it generate anything at all? Does it generate only a fixed handful of strings? Is this particular program one of...

Best unmarked candidates:

- part12.md:3 (0.13, ): A grammar describes a language that is usually infinite, so we cannot simply list its strings and look. This chapter...
- part12.md:561 (0.09, Quick Revision: Decision Problems in CFG): Term Also written as Defined at Card text :- :- :- :- emptiness problem l16-emptiness Deciding whether a grammar...

### L16-3: Emptiness Problem

Preview: [../../web-content/slides/L16-3.webp](../../web-content/slides/L16-3.webp). Content words: 18.

```text
Emptiness Problem
Checking whether language generated by CFG is
empty or non-empty.
Remove useless symbols and productions.
If Start Variable S is useless, then L(G) is empty.
3
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:17: The first two questions are about the whole language, which may be infinite, so testing strings one by one would never finish. Both tests instead look at which variables can finish into terminal...

Best unmarked candidates:

- part12.md:29 (0.17, Emptiness: Can the Start Variable...): Slide 4 puts it directly: check whether the start symbol derives any terminal string . If it does, the language is...
- part12.md:53 (0.17, Example: A Non-Empty Language): Find. Whether L(G) is empty.

### L16-4: Algorithm

Preview: [../../web-content/slides/L16-4.webp](../../web-content/slides/L16-4.webp). Content words: 16. Flags: check.

```text
Algorithm
Checking whether the starting symbol derives any terminal or
not.
If the starting symbol derives terminal then the language
generated by that grammar is non-empty otherwise empty
language.
4
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:27: Slide 4 puts it directly: check whether the start symbol derives any terminal string . If it does, the language is non-empty; otherwise it is empty.

Best unmarked candidates:

- part12.md:512 (0.12, Problems No Algorithm Solves): - Given a CFG G , is G ambiguous? That is, does some string have two parse trees ( part 10 )? - Given two CFGs G 1...
- part12.md:510 (0.12, Problems No Algorithm Solves): Emptiness, finiteness and membership each have an algorithm. Some equally natural questions do not. Slide 34 lists...

### L16-5: Example

Preview: [../../web-content/slides/L16-5.webp](../../web-content/slides/L16-5.webp). Content words: 16.

```text
Example
Check whether the following CFG generates empty language
or not.
S→ XY
X → AX |AA Non-Empty Language
A→a
Y → BY | BB
B→b
5
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:47: Slide 5 asks whether a grammar generates the empty language, and answers Non-Empty Language . Here is the marking that shows it.

Best unmarked candidates:

- part12.md:29 (0.08, Emptiness: Can the Start Variable...): Slide 4 puts it directly: check whether the start symbol derives any terminal string . If it does, the language is...
- part12.md:174 (0.07, Reduce the Grammar First): Slide 12 asks whether S XY , X AA YY b , A BC , B AC , C BA , Y a generates a finite language. Look at A , B and C :...

### L16-6: Finiteness Problem

Preview: [../../web-content/slides/L16-6.webp](../../web-content/slides/L16-6.webp). Content words: 12. Flags: check.

```text
Finiteness Problem
Checking whether the language generated by
CFG is finite or non-finite.
6
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:96: A grammar with finitely many rules can still generate infinitely many strings, because a variable can reappear inside its own derivation. Slide 6 states the finiteness problem : check whether the...

Best unmarked candidates:

- part12.md:11 (0.16, Three Questions about Context-Free...): - Is the language empty? (the emptiness problem) - Is the language finite? (the finiteness problem) - Is a given...
- part12.md:104 (0.15, Finiteness: Look for a Cycle): Slide 7 gives the algorithm.

### L16-7: Algorithm

Preview: [../../web-content/slides/L16-7.webp](../../web-content/slides/L16-7.webp). Content words: 25. Flags: check.

```text
Algorithm
Reduce the given CFG
Design the transition graph by taking variables as
vertices and productions as edges.
In the transition graph if you find any loop or any cycle, the language
generated by CFG is non-finite (infinite) otherwise finite (no loop, no
self loop).
7
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:102: Slide 7 gives the algorithm.

Best unmarked candidates:

- part12.md:512 (0.13, Problems No Algorithm Solves): - Given a CFG G , is G ambiguous? That is, does some string have two parse trees ( part 10 )? - Given two CFGs G 1...
- part12.md:266 (0.12, The Membership Problem and the CYK...): Slide 14 states the membership problem . We are given a CFG G = (V, , P, S) and a string w . Here V is its finite...

### L16-8: Example

Preview: [../../web-content/slides/L16-8.webp](../../web-content/slides/L16-8.webp). Content words: 19. Flags: check.

```text
Example
Check whether the CFG generates the finite language or
not. If finite, then find the rank of each variable and find
what is the maximum length generated by the variables.
S→ AB
A→BC | a
B → CC |b
C→a
8
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:116: When the language is finite, we can say how long its strings can get. Slide 8 asks whether the CFG generates a finite language. If it does, find the rank of each variable and the maximum length...

Best unmarked candidates:

- part12.md:128 (0.65, Ranks and the Longest String): Given. The CNF grammar of Slide 8: S AB , A BC a , B CC b , C a . It has no useless symbols, so it is reduced.
- part12.md:539 (0.55, Quick Revision: Decision Problems in CFG): Emptiness and finiteness - L(G) is empty exactly when the start variable is ==non-generating==. Emptiness - Mark...

### L16-9: Rank of Variable

Preview: [../../web-content/slides/L16-9.webp](../../web-content/slides/L16-9.webp). Content words: 18.

```text
Rank of Variable
If the language generated by CFG is finite then we
can define rank of each variable in the grammar.
Rank of a variable 'B' is the length of longest path
starting from that variable.
If the rank of each variable is 'r' then the maximum length string
generated by that string is 2r
9
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:120: Slide 9 defines the rank of a variable, for a grammar whose language is finite. The slide's words: the rank of B is the length of the longest path starting from B . The path runs in the dependency...

Best unmarked candidates:

- part12.md:130 (0.28, Ranks and the Longest String): Find. Whether L(G) is finite; the rank of each variable; the longest string of each variable.
- part12.md:118 (0.27, Ranks and the Longest String): When the language is finite, we can say how long its strings can get. Slide 8 asks whether the CFG generates a...

### L16-10: Example

Preview: [../../web-content/slides/L16-10.webp](../../web-content/slides/L16-10.webp). Content words: 8. Flags: check.

```text
Example
S→ AB
A→BC | a
B → CC |b
C→a
10
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:126: Given. The CNF grammar of Slide 8: S AB , A BC a , B CC b , C a . It has no useless symbols, so it is reduced.

Best unmarked candidates:

- part12.md:348 (0.14, Running CYK on baaba): Given. The CNF grammar G : S AB BC , A BA a , B CC b , C AB a ; the string w = baaba , so n = 5 and w 1 = b , w 2 =...
- part12.md:432 (0.11, The Answer and a Parse Tree from the...): CYK on a string that is rejected Run the CYK algorithm on w = abab with the grammar S AB BC , A BA a , B CC b , C AB...

### L16-11: Example

Preview: [../../web-content/slides/L16-11.webp](../../web-content/slides/L16-11.webp). Content words: 8. Flags: check.

```text
Example
S→ AB
A→BC | a
B → CC |b
C→a
11
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:144: Read the edges off . The rule S AB gives the edges S A and S B . The rule A BC gives A B and A C , and B CC gives B C . The rule C a gives no edge. No path returns to where it started, because...

Best unmarked candidates:

- part12.md:134 (0.52, Ranks and the Longest String): Slide 10 draws the graph, and redraws it with the ranks of Slide 11 .
- part12.md:128 (0.23, Ranks and the Longest String): Given. The CNF grammar of Slide 8: S AB , A BC a , B CC b , C a . It has no useless symbols, so it is reduced.

### L16-12: Example

Preview: [../../web-content/slides/L16-12.webp](../../web-content/slides/L16-12.webp). Content words: 18.

```text
Example
Check whether the following CFG generates finite language or
not.
S→ XY
X→ AA | YY| b
A→ BC
B→ AC
C→ BA
Y→a
12
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:170: The dependency graph counts every edge, even edges into variables that can never finish. Such edges can form a cycle that never produces a single string.

Best unmarked candidates:

- part12.md:249 (0.53, Reduce the Grammar First): Answer. No. L(G) = a, b is finite. The cycle is made of unit rules, which rename a variable without adding any...
- part12.md:114 (0.52, Finiteness: Look for a Cycle): Step 1 matters, and the example of Slide 12 below shows what goes wrong without it.

### L16-13: Example…..

Preview: [../../web-content/slides/L16-13.webp](../../web-content/slides/L16-13.webp). Content words: 9.

```text
Example…..
Modified Grammar is
S→ XY
X→ YY |b
Y→ a
13
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:176: Slide 13 gives the modified grammar : S XY , X YY b , Y a . shows the graph before and after.

Best unmarked candidates:

- part12.md:51 (0.16, Example: A Non-Empty Language): Given. S XY , X AX AA , A a , Y BY BB , B b .
- part12.md:174 (0.11, Reduce the Grammar First): Slide 12 asks whether S XY , X AA YY b , A BC , B AC , C BA , Y a generates a finite language. Look at A , B and C :...

### L16-14: Membership Problem

Preview: [../../web-content/slides/L16-14.webp](../../web-content/slides/L16-14.webp). Content words: 24.

```text
Membership Problem
Problem: Given a context-free grammar G and a string w
G = (V, ∑ ,P , S) where
V: finite set of variables
∑: (the alphabet) finite set of terminal symbols
P: finite set of rules
S: start symbol (distinguished element of V)
G is used to generate the strings of a language
Question: Is w in L(G)?
14
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:262: The third question asks about one string. It comes up every time a compiler reads a program: is this program a string of the grammar?

Best unmarked candidates:

- part12.md:297 (0.18, The Triangular Table): - Each row corresponds to one length of substring. The bottom row holds the substrings of length 1, the row above...
- part12.md:324 (0.16, The Triangular Table): Filling one cell X i,j above the bottom row 1. For each split point k = i, i + 1, , j - 1 : take the pair (X i,k , X...

### L16-15: Membership Problem…

Preview: [../../web-content/slides/L16-15.webp](../../web-content/slides/L16-15.webp). Content words: 22. Flags: check.

```text
Membership Problem…
The number of parses for a string w is exponential
in the length of w.
So, it's really inefficient to organize parsing by
considering all the possible parse trees.
CS F351 Theory of Computation 15
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:268: One idea is to try all the ways the grammar could build w . Slide 15 warns: the number of parses for a string w is exponential in the length of w . So organising the search by considering all...

Best unmarked candidates:

- part12.md:266 (0.27, The Membership Problem and the CYK...): Slide 14 states the membership problem . We are given a CFG G = (V, , P, S) and a string w . Here V is its finite...
- part12.md:264 (0.23, The Membership Problem and the CYK...): The third question asks about one string. It comes up every time a compiler reads a program: is this program a...

### L16-16: CYK (Cocke-Kasami-Younger) Algorithm

Preview: [../../web-content/slides/L16-16.webp](../../web-content/slides/L16-16.webp). Content words: 37.

```text
CYK (Cocke-Kasami-Younger) Algorithm
Independently developed an algorithm to answer this question.
Algorithm consider all substrings in our input.
Computes a table summarizing the possible parses for each substring.
From the table, we can quickly tell whether an input has a parse and extract
one representative parse tree.
The structure of the rules in a Chomsky Normal Form grammar
Uses a "dynamic programming" or "table-filling algorithm
16
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:281: Many of those trees share pieces: the same substring is built the same way inside many larger trees. Slide 16 presents the CYK algorithm , named after Cocke, Younger and Kasami (CYK), who...

Best unmarked candidates:

- part12.md:410 (0.55, The Answer and a Parse Tree from the...): Slide 16 also promised that one parse tree can be read from the table. Work top down. For a variable in a cell, find...
- part12.md:561 (0.09, Quick Revision: Decision Problems in CFG): Term Also written as Defined at Card text :- :- :- :- emptiness problem l16-emptiness Deciding whether a grammar...

### L16-17: Construction of Table

Preview: [../../web-content/slides/L16-17.webp](../../web-content/slides/L16-17.webp). Content words: 37. Flags: check.

```text
Construction of Table
Each row corresponds to one length of substrings
Bottom Row - Strings of length 1
Second from Bottom Row - Strings of length 2
.
.
Top Row - string 'w'
The ith column correspond to the ith word. X1,5
The cell at the ith column and the jth row (from X1,4 X2,5
the bottom) of the table corresponds to the X1,3 X2,4 X3,5
substring starting at the ith character and goes
X1,2 X2,3 X3,4 X4,5
up to jth character
Xi,i is the set of variables A such that A → wi is a X1,1 X2,2 X3,3 X4,4 X5,5
production of G w1 w2 w3 w4 w5
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:293: The table needs one cell for each substring, arranged so that shorter substrings are filled first. Slide 17 describes it for an input w = w 1w 2 w n .

Best unmarked candidates:

- part12.md:306 (0.58, The Triangular Table): l16-cyk-layout The CYK table for a string of length 5 (Slides 17 and 19): row from the bottom holds the cells X i,j...
- part12.md:310 (0.09, The Triangular Table): The input symbols w 1 to w 5 run along the bottom. Above w i , column i holds the cells that start at symbol i . The...

### L16-18: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-18.webp](../../web-content/slides/L16-18.webp). Content words: 24. Flags: check.

```text
Construction of Triangular Table…
Compare at most n pairs of previously computed sets:
(Xi,i , Xi+1, j ), (Xi, i+1 , Xi+2, j ) … (Xi, j-1 , Xj, j )
If the topmost row (string of length n cell) consists of the start
symbol, then we can say the given string "X" is in L(G).
18 BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:314: How is a cell above the bottom row filled? A CNF rule A BC makes the substring w i w j by letting B make a first part w i w k and C make the rest w k+1 w j , for some split point k with i k < j ....

Best unmarked candidates:

- part12.md:306 (0.18, The Triangular Table): l16-cyk-layout The CYK table for a string of length 5 (Slides 17 and 19): row from the bottom holds the cells X i,j...
- part12.md:304 (0.18, The Triangular Table): shows the layout for a string of length 5, as Slide 19 draws it.

### L16-19: Triangular Table

Preview: [../../web-content/slides/L16-19.webp](../../web-content/slides/L16-19.webp). Content words: 18. Flags: check.

```text
Triangular Table
X1,5
X1,4 X2,5
X1,3 X2,4 X3,5
X1,2 X2,3 X3,4 X4,5
X1,1 X2,2 X3,3 X4,4 X5,5
w1 w2 w3 w4 w5
Table for a string that has length 5
19
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:302: shows the layout for a string of length 5, as Slide 19 draws it.

Best unmarked candidates:

- part12.md:332 (0.20, The Triangular Table): shows step 1 for one cell of the example below.
- part12.md:318 (0.18, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-20: Running Example

Preview: [../../web-content/slides/L16-20.webp](../../web-content/slides/L16-20.webp). Content words: 17. Flags: check.

```text
Running Example
Show the CYK Algorithm with the following example:
CNF grammar G
S → AB | BC
A → BA | a
B →CC | b
C → AB | a
w is baaba
Is baaba in L(G)?
20
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:344: Slide 20 runs the algorithm on one example, and Slides 21 to 32 fill the table one cell per slide.

Best unmarked candidates:

- part12.md:432 (0.65, The Answer and a Parse Tree from the...): CYK on a string that is rejected Run the CYK algorithm on w = abab with the grammar S AB BC , A BA a , B CC b , C AB...
- part12.md:128 (0.13, Ranks and the Longest String): Given. The CNF grammar of Slide 8: S AB , A BC a , B CC b , C a . It has no useless symbols, so it is reduced.

### L16-21: Construction of Triangular Table

Preview: [../../web-content/slides/L16-21.webp](../../web-content/slides/L16-21.webp). Content words: 16. Flags: check.

```text
Construction of Triangular Table
X1,5
X1,4 X2,5
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
X1,2 X2,3 X3,4 X4,5
B →CC | b
X1,1 X2,2 X3,3 X4,4 X5,5 C → AB | a
b a a b a
21
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:346 (0.53, Running CYK on baaba): Slide 20 runs the algorithm on one example, and Slides 21 to 32 fill the table one cell per slide.
- part12.md:332 (0.17, The Triangular Table): shows step 1 for one cell of the example below.

### L16-22: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-22.webp](../../web-content/slides/L16-22.webp). Content words: 20. Flags: check.

```text
Construction of Triangular Table…
X1,5
X1,4 X2,5
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
X1,2 X2,3 X3,4 X4,5
B →CC | b
{B} {A,C} {A,C} {B} {A,C} C → AB | a
b a a b a
Xi,i is the set of variables A such that A → wi is a production of G
22
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:332 (0.17, The Triangular Table): shows step 1 for one cell of the example below.
- part12.md:304 (0.16, The Triangular Table): shows the layout for a string of length 5, as Slide 19 draws it.

### L16-23: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-23.webp](../../web-content/slides/L16-23.webp). Content words: 27. Flags: check.

```text
Construction of Triangular Table…
X1,2 = (Xi,i ,Xi+1 , j) = (X1,1 , X2,2)
{B}{A,C} = {BA, BC}
Look for production rules to generate BA or BC
X1,5 There are two: S and A
X1,4 X2,5 Hence, X1,2 = {S, A}
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
{S,A} X2,3 X3,4 X4,5
B →CC | b
{B} {A,C} {A,C} {B} {A,C} C → AB | a
b a a b a
Compare at most n pairs of previously computed sets:
(Xi,i, Xi+1,j ), (Xi,i+1 , Xi+2, j ) … (Xi, j-1 , Xj,j )
23
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:322 (0.19, The Triangular Table): One pair per split point gives j - i pairs. The slide says "compare at most n pairs"; the exact number is j - i , at...
- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-24: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-24.webp](../../web-content/slides/L16-24.webp). Content words: 24. Flags: check.

```text
Construction of Triangular Table…
X2,3 = (Xi,i ,Xi+1 , j) = (X2,2 , X3,3)
{A, C}{A,C} = {AA, AC, CA, CC} = Y
Look for production rules to generate Y
X1,5 There is one: B
X1,4 X2,5 Hence, X2,3 = {B}
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
{S,A} {B} X3,4 X4,5
B →CC | b
{B} {A,C} {A,C} {B} {A,C} C → AB | a
b a a b a
24
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:332 (0.16, The Triangular Table): shows step 1 for one cell of the example below.
- part12.md:318 (0.16, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-25: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-25.webp](../../web-content/slides/L16-25.webp). Content words: 21. Flags: check.

```text
Construction of Triangular Table…
X3,4 = (Xi,i ,Xi+1 , j) = (X3,3 , X4,4)
{A, C}{B} = {AB, CB} = Y
Look for production rules to generate Y
X1,5 There are two: S and C
X1,4 X2,5 X3,4 = {S, C}
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
{S,A} {B} {S,C} X4,5
B →CC | b
{B} {A,C} {A,C} {B} {A,C} C → AB | a
b a a b a
25
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:332 (0.16, The Triangular Table): shows step 1 for one cell of the example below.
- part12.md:318 (0.16, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-26: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-26.webp](../../web-content/slides/L16-26.webp). Content words: 22. Flags: check.

```text
Construction of Triangular Table…
X4,5 = (Xi,i ,Xi+1, j) = (X4,4 , X5,5)
{B}{A, C} = {BA, BC} = Y
Steps: - Look for production rules to generate Y
X1,5 There are two: S and A
X1,4 X2,5 X4,5 = {S, A}
X1,3 X2,4 X3,5 S → AB | BC
A → BA | a
{S,A} {B} {S,C} {S,A}
B →CC | b
{B} {A,C} {A,C} {B} {A,C} C → AB | a
b a a b a
26
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:338 (0.17, The Triangular Table): The cell being filled, X 2,5 , is shaded blue. Three coloured pairs feed it, one per split point: amber joins X 2,2...
- part12.md:332 (0.17, The Triangular Table): shows step 1 for one cell of the example below.

### L16-27: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-27.webp](../../web-content/slides/L16-27.webp). Content words: 35. Flags: check.

```text
Construction of Triangular Table…
X1,3 = (Xi,i ,Xi+1 , j) (Xi,i+1 ,Xi+2, j)
= (X1,1, X2, 3) , (X1,2 , X3,3)
{B}{B} U {S, A}{A, C}= {BB, SA, SC, AA, AC} = Y
Steps: - Look for production rules to generate Y
X1,5 There are NONE
X1,4 X2,5 X1,3 = Ø - no elements in this set (empty set)
Ø X2,4 X3,5
S → AB | BC
{S,A} {B} {S,C} {S,A} A → BA | a
{B} {A,C} {A,C} {B} {A,C} B →CC | b
C → AB | a
b a a b a
Compare at most n pairs of previously computed sets:
(Xi,i, Xi+1,j ), (Xi,i+1 , Xi+2, j ) … (Xi, j-1 , Xj,j )
27
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:322 (0.18, The Triangular Table): One pair per split point gives j - i pairs. The slide says "compare at most n pairs"; the exact number is j - i , at...
- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-28: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-28.webp](../../web-content/slides/L16-28.webp). Content words: 24. Flags: check.

```text
Construction of Triangular Table…
X2,4 = (Xi,i , Xi+1, j) (Xi,i+1 ,Xi+2, j)
= (X2,2 , X3,4) , (X2,3, X4,4)
{A, C}{S, C} U {B}{B}= {AS, AC, CS, CC, BB} = Y
Steps: - Look for production rules to generate Y
X1,5 There is one: B
X2,4 = {B}
X1,4 X2,5
Ø {B} X3,5
S → AB | BC
{S,A} {B} {S,C} {S,A} A → BA | a
{B} {A,C} {A,C} {B} {A,C} B →CC | b
C → AB | a
b a a b a
28
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )
- part12.md:332 (0.16, The Triangular Table): shows step 1 for one cell of the example below.

### L16-29: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-29.webp](../../web-content/slides/L16-29.webp). Content words: 27. Flags: check.

```text
Construction of Triangular Table…
X3,5 = (Xi,i , Xi+1, j) (Xi,i+1 ,Xi+2, j)
= (X3,3 , X4,5) , (X3,4, X5,5)
{A,C}{S,A} U {S,C}{A,C} = {AS, AA, CS, CA, SA, SC, CA, CC} = Y
Steps: - Look for production rules to generate Y - There
X1,5 is one: B
X1,4 X2,5 X3,5 = {B}
Ø {B} {B}
S → AB | BC
{S,A} {B} {S,C} {S,A} A → BA | a
{B} {A,C} {A,C} {B} {A,C} B →CC | b
C → AB | a
b a a b a
29
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:436 (0.18, The Answer and a Parse Tree from the...): Given. S AB BC , A BA a , B CC b , C AB a . Their two-variable right sides: AB for S and C , BC for S , BA for A ,...
- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-30: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-30.webp](../../web-content/slides/L16-30.webp). Content words: 32. Flags: check.

```text
Construction of Triangular Table…
X1,4 = (Xi,i , Xi+1, j) (Xi,i+1 ,Xi+2, j) (Xi,i+2 ,Xi+3, j)
= (X1,1 , X2,4) , (X1,2, X3,4) , (X1,3, X4,4)
{B,B} U{S,A}{S,C} U {Ø}{B} = {BB, SS, SC, AS, AC, B} = Y
Steps: - Look for production rules to generate Y -
X1,5 There is NONE
Ø X2,5 X1,4 = Ø
Ø {B} {B}
S → AB | BC
{S,A} {B} {S,C} {S,A} A → BA | a
{B} {A,C} {A,C} {B} {A,C} B →CC | b
C → AB | a
b a a b a
Compare at most n pairs of previously computed sets:
(Xi,i, Xi+1,j ), (Xi,i+1 , Xi+2, j ) … (Xi, j-1 , Xj,j )
30
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:322 (0.19, The Triangular Table): One pair per split point gives j - i pairs. The slide says "compare at most n pairs"; the exact number is j - i , at...
- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-31: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-31.webp](../../web-content/slides/L16-31.webp). Content words: 24. Flags: check.

```text
Construction of Triangular Table…
X2,5 = (Xi, i , Xi+1, j) (Xi, i+1 ,Xi+2, j) (Xi, i+2 ,Xi+3, j)
= (X2,2 , X3,5) , (X2,3, X4,5) , (X2,4, X5,5)
{A,C}{B} U {B}{S,A} U{B}{A,C} = {AB, CB, BS, BA, BA,
BC}= Y Steps: - Look for production rules to generate Y -
X1,5 There is {S, A, C}
X2,5 = {S, A, C}
Ø {S, A, C} S → AB | BC
Ø {B} {B} A → BA | a
B →CC | b
{S,A} {B} {S,C} {S,A} C → AB | a
{B} {A,C} {A,C} {B} {A,C}
b a a b a
31
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )
- part12.md:338 (0.16, The Triangular Table): The cell being filled, X 2,5 , is shaded blue. Three coloured pairs feed it, one per split point: amber joins X 2,2...

### L16-32: Construction of Triangular Table…

Preview: [../../web-content/slides/L16-32.webp](../../web-content/slides/L16-32.webp). Content words: 32. Flags: check.

```text
Construction of Triangular Table…
X1,5 = (Xi,i , Xi+1, j) (Xi,i+1 ,Xi+2,j) (Xi,i+2 ,Xi+3,j) (Xi,i+3 ,Xi+4,j)
= (X1,1 , X2,5) , (X1,2, X3,5) , (X1,3, X4,5), (X1,4, X5,5)
{B}{S,A,C} U{S,A}{B} U{Ø, S,A} U {Ø, A,C}= {BS, BA, BC, SB, AB, SA, AC}= Y
Steps: - Look for production rules to generate Y -
There is {S, A, C}
{S,A,C} X1,5 = {S, A, C}
Ø {S, A, C} S → AB | BC
A → BA | a
Ø {B} {B} B →CC | b
C → AB | a
{S,A} {B} {S,C} {S,A}
{B} {A,C} {A,C} {B} {A,C}
b a a b a
Compare at most n pairs of previously computed sets:
(Xi,i, Xi+1,j ), (Xi,i+1 , Xi+2, j ) … (Xi, j-1 , Xj,j )
32
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:356: Keep in view while you read the steps. Each step names a cell X i,j , and the figure shows where it sits and which shorter cells lie below it.

Best unmarked candidates:

- part12.md:322 (0.18, The Triangular Table): One pair per split point gives j - i pairs. The slide says "compare at most n pairs"; the exact number is j - i , at...
- part12.md:318 (0.17, The Triangular Table): (X i,i , X i+1,j ), (X i,i+1 , X i+2,j ), , (X i,j-1 , X j,j )

### L16-33: Example Result

Preview: [../../web-content/slides/L16-33.webp](../../web-content/slides/L16-33.webp). Content words: 12. Flags: check.

```text
Example Result
Is baaba in L(G)?
Yes, we can see the S in the set X1n where 'n' = 5
We can see the table
33
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:406: Slide 33 answers: is baaba in L(G) ? Yes , because S is in the top cell X 1,5 , where n = 5 .

Best unmarked candidates:

- part12.md:549 (0.07, Quick Revision: Decision Problems in CFG): CYK - X i,j holds the variables that derive == w i w j ==, in row == j - i + 1 == from the bottom. Table - A cell...
- part12.md:350 (0.06, Running CYK on baaba): Find. Every cell X i,j , and whether baaba L(G) .

### L16-34: Algorithmically unsolvable Problems

Preview: [../../web-content/slides/L16-34.webp](../../web-content/slides/L16-34.webp). Content words: 18. Flags: check.

```text
Algorithmically unsolvable Problems
Given a CFG G, is G ambiguous?
Given two CFG's G1 and G2, is L(G1) = L(G2)?
Given two CFG's G1 and G2, is L(G1) ⊆ L(G2)?
Given two CFG's G1 and G2, is L(G1)∩L(G2) nonempty?
CS F351 Theory of Computation 34
BITS Pilani, Pilani Campus
```

Mapped to:

- part12.md:508: Emptiness, finiteness and membership each have an algorithm. Some equally natural questions do not. Slide 34 lists algorithmically unsolvable problems : no algorithm answers them correctly for...

Best unmarked candidates:

- part12.md:557 (0.13, Quick Revision: Decision Problems in CFG): Unsolvable problems - No algorithm decides whether a CFG is ==ambiguous==, whether == L(G 1) = L(G 2) ==, whether...
- part12.md:561 (0.06, Quick Revision: Decision Problems in CFG): Term Also written as Defined at Card text :- :- :- :- emptiness problem l16-emptiness Deciding whether a grammar...

### L17-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L17-1.webp](../../web-content/slides/L17-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Pushdown Automaton
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:1: Page A proved that 0 n1 n n 0 is not regular: a finite automaton has finitely many states, so it cannot count an unbounded number of 0s and then check the 1s against them. Part 9 gave a grammar...

Best unmarked candidates:

- part13.md:15 (0.05, The Pushdown Automaton Model): The kind of memory decides what the new machine can do. A pushdown automaton uses a stack as its unbounded memory.
- part13.md:9 (0.05, The Pushdown Automaton Model): Slide 2 describes the idea in three steps.

### L17-2: Finite Automaton with Infinite Memory

Preview: [../../web-content/slides/L17-2.webp](../../web-content/slides/L17-2.webp). Content words: 31.

```text
Finite Automaton with Infinite Memory
We can augment a finite automaton by adding in a memory device for the
automaton to store extra information.
The finite automaton now can base its transition on both the current symbol
being read and values stored in memory.
The finite automaton can issue commands to the memory device whenever
it makes a transition. e.g. add new data, change existing data, etc.
2
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:5: A finite automaton remembers only which state it is in. To check 0 n1 n it would need a separate state for every possible count of 0s, and there are infinitely many counts. The fix is to give the...

Best unmarked candidates:

- part13.md:3 (0.08, ): Page A proved that 0 n1 n n 0 is not regular: a finite automaton has finitely many states, so it cannot count an...
- part13.md:21 (0.06, A Stack Added to an NFA): A pushdown automaton (PDA) is a nondeterministic finite automaton (NFA) from page A, with its states, its...

### L17-3: Pushdown Automata (PDA)

Preview: [../../web-content/slides/L17-3.webp](../../web-content/slides/L17-3.webp). Content words: 36.

```text
Pushdown Automata (PDA)
PDAs are a new type of computation model.
PDAs are like NFAs but have an extra component known as
stack.
The unbounded stack provides additional memory
beyond the finite amount available in the control
The stack allows PDA to recognize some non-regular languages
3
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:17: A stack is a pile of symbols. To push is to put a symbol on top, and to pop is to take the top symbol off; you may also look at the top symbol. The symbol put on last is the first one taken off,...

Best unmarked candidates:

- part13.md:262 (0.23, Questions on Pushdown Automata): These questions trace the slides' machine on rejected strings, design PDAs for new languages, and switch between the...
- part13.md:595 (0.20, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.

### L17-4: Pushdown Automata (PDA)…

Preview: [../../web-content/slides/L17-4.webp](../../web-content/slides/L17-4.webp). Content words: 27. Flags: check.

```text
Pushdown Automata (PDA)…
A PDA has an input tape, a finite set of states and an
unbounded stack.
At any given point of time, the PDA
is in some state p,
reads some input symbol ai
can access the topmost element of the stack.
4
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:25: Slide 4 lists the parts: A PDA has an input tape, a finite set of states and an unbounded stack. At any point of a run, the PDA:

Best unmarked candidates:

- part13.md:597 (0.22, Questions on Pushdown Automata): l17-mystery A PDA accepting by final state, with states S, p, q, r and the accept state A.
- part13.md:595 (0.21, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.

### L17-5: Pushdown Automata (PDA)

Preview: [../../web-content/slides/L17-5.webp](../../web-content/slides/L17-5.webp). Content words: 27. Flags: check.

```text
Pushdown Automata (PDA)
We allow the stack to have a different alphabet (usually denoted
as Γ)
Given an input w, the PDA at any given instance does the
following
Reads ai from w where ai ∈ Σ ∪ ∈
Goes from state p to q
Replaces the topmost element of the stack, X with Y (X and Y are
stack alphabets)
5
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:33: Slide 5 adds that the stack has an alphabet of its own: We allow the stack to have a different alphabet (usually denoted as Γ). (capital gamma) is the stack alphabet ; stays the input alphabet....

Best unmarked candidates:

- part13.md:597 (0.22, Questions on Pushdown Automata): l17-mystery A PDA accepting by final state, with states S, p, q, r and the accept state A.
- part13.md:595 (0.20, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.

### L17-6: Pushdown Automata (PDA)…

Preview: [../../web-content/slides/L17-6.webp](../../web-content/slides/L17-6.webp). Content words: 19. Flags: check.

```text
Pushdown Automata (PDA)…
The PDA at any point of time
can move from state p to q,
can change the topmost element.
This will be represented as
(p, ai, X) → (q, Y)
6
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:41: Slide 6 writes such a move as (p, a i, X) (q, Y) : in state p , reading a i , with X on top of the stack, go to state q and put Y in place of X . The left triple is what the PDA looks at; the...

Best unmarked candidates:

- part13.md:597 (0.24, Questions on Pushdown Automata): l17-mystery A PDA accepting by final state, with states S, p, q, r and the accept state A.
- part13.md:595 (0.22, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.

### L17-7: Transition function of PDA

Preview: [../../web-content/slides/L17-7.webp](../../web-content/slides/L17-7.webp). Content words: 14. Flags: check.

```text
Transition function of PDA
Input (State, Input alphabet, Stack alphabet)
State p,
ai ∈ Σ∈,
X ∈ Γ∈
Output are the pairs of form (State, Stack Alphabet)
State q,
Y ∈ Γ*
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:45: A move has to be written down precisely, both as mathematics and on a drawing. Slide 7 splits it into an input and an output.

Best unmarked candidates:

- part13.md:99 (0.14, The Formal Definition): - Q is the finite set of states; - is the input alphabet; - is the stack alphabet; - (Q ( ) ) (Q ) is the transition...
- part13.md:35 (0.09, One Move of a PDA): Slide 5 adds that the stack has an alphabet of its own: We allow the stack to have a different alphabet (usually...

### L17-8: Pushdown Automata (PDA)…

Preview: [../../web-content/slides/L17-8.webp](../../web-content/slides/L17-8.webp). Content words: 17. Flags: check.

```text
Pushdown Automata (PDA)…
What does it mean for X to be ∈(Epsilon)?
Pushing Y onto the stack.
What does it mean for Y to be ∈(Epsilon)?
Popping out X from the stack.
8
CS F351 Theory of Computation
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:62: Slide 8 explains what the empty string means in each place.

Best unmarked candidates:

- part13.md:595 (0.22, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.
- part13.md:597 (0.21, Questions on Pushdown Automata): l17-mystery A PDA accepting by final state, with states S, p, q, r and the accept state A.

### L17-9: One PDA move, before and after

Preview: [../../web-content/slides/L17-9.webp](../../web-content/slides/L17-9.webp). Content words: 10. Flags: check.

```text
Pushdown Automata (PDA)…
9
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:71: Slide 9 draws one move as a before and after picture, redrawn in .

Best unmarked candidates:

- part13.md:27 (0.09, One Move of a PDA): Slide 4 lists the parts: A PDA has an input tape, a finite set of states and an unbounded stack. At any point of a...
- part13.md:595 (0.05, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.

### L17-10: Pushdown Automata (PDA)…

Preview: [../../web-content/slides/L17-10.webp](../../web-content/slides/L17-10.webp). Content words: 29.

```text
Pushdown Automata (PDA)…
Each transition
is based on the current input symbol and the top of the stack.
optionally pops the top of the stack, and
optionally pushes new symbols onto the stack
Initially, the stack holds a special symbol z0 that indicates the
bottom of the stack.
10
CS F351 Theory of Computation
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:85: Slide 10 sums up. Each transition:

Best unmarked candidates:

- part13.md:595 (0.21, Questions on Pushdown Automata): draws a PDA without saying what it is for; the next question asks for its language.
- part13.md:601 (0.20, Questions on Pushdown Automata): Start at S and follow the states to the right: S , p , q , r , then the double circle A . Each edge label reads...

### L17-11: Formal Definition of Pushdown Automata

Preview: [../../web-content/slides/L17-11.webp](../../web-content/slides/L17-11.webp). Content words: 27. Flags: check.

```text
Formal Definition of Pushdown Automata
(PDA)
A PDA consist of 6 tuple (Q, Σ, Γ, δ, q0, F) where
Q is the finite set of states.
Σ is the input alphabet.
Γ is the stack alphabet.
δ is a subset of (Q × (Σ ∪{∈})× Γ∈) × Q × Γ* , the transition relation,
q0: is the start state and
F is the set of accept states.
11
CS F351 Theory of Computation
BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:95: The pieces above make a precise definition. The slide writes: A PDA consist of 6 tuple (Q, , , , q 0, F) , where:

Best unmarked candidates:

- part13.md:597 (0.18, Questions on Pushdown Automata): l17-mystery A PDA accepting by final state, with states S, p, q, r and the accept state A.
- part13.md:650 (0.16, Quick Revision: Pushdown Automata): The model - A PDA is ==an NFA with a stack==; its moves depend on the input symbol and ==the top of the stack==....

### L17-12: PDA for 0^n c^2 1^n, build step 1 of 7

Preview: [../../web-content/slides/L17-12.webp](../../web-content/slides/L17-12.webp). Content words: 15. Flags: check.

```text
Initial PDA
Design a PDA for the following language
L ={0n c21n| n ≥ 1}
12
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:108: Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for
- part13.md:260: These questions trace the slides' machine on rejected strings, design PDAs for new languages, and switch between the two acceptance modes.
- part13.md:512: A PDA for 0 n 1 n Design a PDA, accepting by empty stack, for 0 n1 n n 1 . Trace it on 0011 and on 0010 , and say whether each is accepted.

Best unmarked candidates:

- part13.md:145 (0.33, Example: A PDA for 0^n c^2 1^n): As a 6 tuple, the machine is
- part13.md:147 (0.31, Example: A PDA for 0^n c^2 1^n): ( S, q 0, q 1, q 3, q 4 , 0, c, 1 , 0, z 0 , , S, )

### L17-13: PDA for 0^n c^2 1^n, build step 2 of 7

Preview: [../../web-content/slides/L17-13.webp](../../web-content/slides/L17-13.webp). Content words: 15. Flags: check.

```text
Example…
Design a PDA for the following language L ={0n c21n| n ≥ 1}
∈∈
13
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...
- part13.md:164: The slides animate the machine on 000cc111 , one picture per move. To write a run down without pictures we need a snapshot of everything that matters. A configuration is a triple (q, w, ) : the...

Best unmarked candidates:

- part13.md:112 (0.41, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1
- part13.md:110 (0.30, Example: A PDA for 0^n c^2 1^n): Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for

### L17-14: PDA for 0^n c^2 1^n, build step 3 of 7

Preview: [../../web-content/slides/L17-14.webp](../../web-content/slides/L17-14.webp). Content words: 9. Flags: check.

```text
Example…
∈∈
∈∈
14
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...

Best unmarked candidates:

- part13.md:112 (0.48, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1
- part13.md:110 (0.32, Example: A PDA for 0^n c^2 1^n): Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for

### L17-15: PDA for 0^n c^2 1^n, build step 4 of 7

Preview: [../../web-content/slides/L17-15.webp](../../web-content/slides/L17-15.webp). Content words: 9. Flags: check.

```text
Example…
∈∈ ∈∈
15
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...

Best unmarked candidates:

- part13.md:112 (0.47, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1
- part13.md:110 (0.32, Example: A PDA for 0^n c^2 1^n): Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for

### L17-16: PDA for 0^n c^2 1^n, build step 5 of 7

Preview: [../../web-content/slides/L17-16.webp](../../web-content/slides/L17-16.webp). Content words: 9. Flags: check.

```text
Example…
∈∈
∈∈
16
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...

Best unmarked candidates:

- part13.md:112 (0.47, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1
- part13.md:110 (0.32, Example: A PDA for 0^n c^2 1^n): Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for

### L17-17: PDA for 0^n c^2 1^n, build step 6 of 7

Preview: [../../web-content/slides/L17-17.webp](../../web-content/slides/L17-17.webp). Content words: 9. Flags: check.

```text
Example…
∈∈
∈∈
∈
17
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...

Best unmarked candidates:

- part13.md:112 (0.48, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1
- part13.md:110 (0.32, Example: A PDA for 0^n c^2 1^n): Here is the slides' worked design problem, from Slide 12 . It asks for a PDA for

### L17-18: PDA for 0^n c^2 1^n, build step 7 of 7

Preview: [../../web-content/slides/L17-18.webp](../../web-content/slides/L17-18.webp). Content words: 9. Flags: check.

```text
Example…
∈∈
∈∈
∈
∈ ∈ 18
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:120: Building the PDA, slide by slide Each step adds the edges that one slide adds. The names are the slides' own: the start state is S , and the states after it are q 0 , q 1 , q 3 and q 4 . 1. Put...

Best unmarked candidates:

- part13.md:203 (0.63, Running 000cc111): On Slide 18 the right panel shows the stack as z 0 alone while the head still points at the third 1 . By the slides'...
- part13.md:112 (0.47, Example: A PDA for 0^n c^2 1^n): L = 0 n c 2 1 n n 1

### L17-19: Acceptance Mechanism

Preview: [../../web-content/slides/L17-19.webp](../../web-content/slides/L17-19.webp). Content words: 25.

```text
Acceptance Mechanism
Acceptance by Empty Stack
While reading the entire string, if the stack becomes
empty, then the string is accepted, else invalid.
Acceptance by Final State
While reading the entire string, if the PDA reaches to one
of the accept states, then the string is accepted, else
invalid.
19
CS F351 Theory of Computation BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:209: An NFA accepts when it ends in an accept state. A PDA has a second thing that can signal "done": its stack. The slides define two ways to accept, and each gives a different machine for the same...

Best unmarked candidates:

- part13.md:241 (0.07, Two Machines for One Language): Switching between the two acceptance modes The machine pushes z 0 with its first move and touches z 0 again only in...
- part13.md:658 (0.07, Quick Revision: Pushdown Automata): The example and acceptance Item Value Where :- :- :- Moves to accept 000cc111 by empty stack ==10== Run Stack after...

### L17-20: PDA by empty stack and by final state

Preview: [../../web-content/slides/L17-20.webp](../../web-content/slides/L17-20.webp). Content words: 10.

```text
Example…..
Acceptance by Empty Stack Acceptance by Accept State
∈ ∈
∈∈ ∈∈
∈
∈ ∈
∈ ∈ 20
∈ ∈ BITS Pilani, Pilani Campus
```

Mapped to:

- part13.md:222: Slide 20 shows the 0 nc 21 n PDA both ways. The two machines share every edge up to q 4 and differ only in how they finish, as shows.

Best unmarked candidates:

- part13.md:135 (0.56, Example: A PDA for 0^n c^2 1^n): Slide 17 draws the state after q 1 twice: its left panel calls it q 2 , and its right panel and every later slide...
- part13.md:272 (0.54, Questions on Pushdown Automata): Given. The PDA of Slide 20: S q 0 on " , z 0 "; loops on q 0 " 0, z 0 0z 0 " and " 0, 0 00 "; q 0 q 1 and q 1 q 3 on...

### L18-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L18-1.webp](../../web-content/slides/L18-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Equivalence of CFG and PDA
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part14.md:1: A grammar describes a language by generating its strings; a pushdown automaton (PDA) describes one by accepting them. This chapter shows that the first kind of description can always be turned...

Best unmarked candidates:

- part14.md:296 (0.03, Questions on CFG to PDA): Tracing the L18-7 PDA on ccb Using the PDA of , write an accepting computation on ccb , and the leftmost derivation...
- part14.md:330 (0.03, Questions on CFG to PDA): Running out of input Show that the PDA of L18-18 rejects ac . In what way does its last branch fail, and how is that...

### L18-2: Equivalence of CFG and PDA

Preview: [../../web-content/slides/L18-2.webp](../../web-content/slides/L18-2.webp). Content words: 25.

```text
Equivalence of CFG and PDA
Lemma: If a language is context-free then some pushdown
automaton recognizes it
Proof idea:
Let A be a CFL. From the definition we know that A has a CFG G, that
generates it.
We will show how to convert G into a PDA P that accepts strings w if G
generates w.
P will work by determining a derivation of w.
2
```

Mapped to:

- part14.md:5: Suppose someone gives you a grammar and a string, and asks whether the grammar can generate the string. A machine that answers must somehow rebuild a derivation of that string while reading it.

Best unmarked candidates:

- part14.md:442 (0.13, Quick Revision: CFG to PDA): Term Also written as Defined at Card text :- :- :- :- intermediate string intermediate strings l18-challenges A...
- part14.md:271 (0.13, Questions on CFG to PDA): These questions build and run the PDA of a grammar on new grammars and new strings.

### L18-3: Challenges Involved

Preview: [../../web-content/slides/L18-3.webp](../../web-content/slides/L18-3.webp). Content words: 32.

```text
Challenges Involved
How should we figure out which substitution to make at each step of
derivation?
At each step of the derivation one of the rules for a particular variable is selected non-
deterministically.
How does PDA start?
It begins by writing the start variable on the stack and then continues working this
string.
How does PDA terminate?
If while consuming w, PDA arrives at a string of terminals that equals w then accept;
3 otherwise reject
```

Mapped to:

- part14.md:15: To rebuild a derivation, a PDA has to decide what to do at each step, how to start and how to stop. Slide L18-3 asks these three questions and answers each one.

Best unmarked candidates:

- part14.md:442 (0.05, Quick Revision: CFG to PDA): Term Also written as Defined at Card text :- :- :- :- intermediate string intermediate strings l18-challenges A...
- part14.md:152 (0.04, Guessing the Derivation): Slide L18-15 writes: Given input w, PDA will step through a leftmost derivation of w from the start symbol S. The...

### L18-4: Challenges Involved…

Preview: [../../web-content/slides/L18-4.webp](../../web-content/slides/L18-4.webp). Content words: 23.

```text
Challenges Involved…
The initial string (the start variable) is on the stack. How
does the PDA store the other intermediate strings?
Using the stack doesn't quite work because the PDA needs
to find the variables in the intermediate string and make
substitutions.
Note: stack does not support this because only the top is accessible
4
```

Mapped to:

- part14.md:23: Slide L18-4 raises a harder question. The start variable is on the stack at first, but a derivation passes through longer intermediate strings , such as 0A1B0 . Where does the PDA keep them? The...

Best unmarked candidates:

- part14.md:47 (0.09, An Intermediate String): redraws the picture.
- part14.md:39 (0.08, The Idea: A Leftmost Derivation on...): Slide L18-5 gives the solution in two lines. Try to reconstruct the leftmost derivation of w : in a leftmost...

### L18-5: Solution

Preview: [../../web-content/slides/L18-5.webp](../../web-content/slides/L18-5.webp). Content words: 19.

```text
Solution
Try to reconstruct the leftmost derivation of w.
Keep only part of the intermediate string on the stack
starting with the first variable in the intermediate string.
Any terminal symbol appearing before the first variable can be
matched with the symbols in the input.
5
```

Mapped to:

- part14.md:31: The way out is to choose a derivation in which the variable to rewrite is always easy to reach. Then the stack needs to keep only the part of the string that still needs work.

Best unmarked candidates:

- part14.md:45 (0.14, An Intermediate String): The picture splits the intermediate string in two. Its first two symbols, 01 , are terminals before the first...
- part14.md:47 (0.11, An Intermediate String): redraws the picture.

### L18-6: An Intermediate String

Preview: [../../web-content/slides/L18-6.webp](../../web-content/slides/L18-6.webp). Content words: 4.

```text
An Intermediate String
*
Assume that S ⇒01A1A0
6
```

Mapped to:

- part14.md:41: Slide L18-6 shows the idea on one moment of a run. It assumes S 01A1A0 : some derivation has reached the intermediate string 01A1A0 . The input is 011011 .

Best unmarked candidates:

- part14.md:39 (0.12, The Idea: A Leftmost Derivation on...): Slide L18-5 gives the solution in two lines. Try to reconstruct the leftmost derivation of w : in a leftmost...
- part14.md:27 (0.11, Three Questions to Answer): Using the stack doesn't quite work because the PDA needs to find the variables in the intermediate string and make...

### L18-7: Example of Left Most Derivation

Preview: [../../web-content/slides/L18-7.webp](../../web-content/slides/L18-7.webp). Content words: 8.

```text
Example of Left Most Derivation
Consider a CFG
S→ QS | P
P→ aP | ∈
Q→ QQb |c
7
```

Mapped to:

- part14.md:59: Slide L18-7 , headed "Example of Left Most Derivation", gives a grammar to work with:

Best unmarked candidates:

- part14.md:273 (0.24, Questions on CFG to PDA): The PDA of the L18-7 grammar Build the PDA of the grammar of L18-7, S QS P , P aP , Q QQb c , and list all its...
- part14.md:277 (0.12, Questions on CFG to PDA): Given. Variables S , P , Q ; terminals a , b , c ; rules S QS , S P , P aP , P , Q QQb , Q c . Find. The transitions...

### L18-8: Partitioning a sentential form into input and stack

Preview: [../../web-content/slides/L18-8.webp](../../web-content/slides/L18-8.webp). Content words: 4. Flags: needs eyes.

```text
Partitioning of Sentential Form of CFG
8
```

Mapped to:

- part14.md:79: Slide L18-8 , headed "Partitioning of Sentential Form of CFG", shows the split of L18-6 on a longer sentential form , 00122201PQ0QQ12 . Its terminal prefix 00122201 is labelled Terminals : those...

Best unmarked candidates:

- part14.md:158 (0.08, Guessing the Derivation): If the stack of P is α, and P has so far consumed x from its input, then P represents left-sentential form xα.
- part14.md:99 (0.07, Expanding the Top Variable): When the top of the stack is a variable, it is the leftmost variable of the current sentential form. So a leftmost...

### L18-9: Condition 1: Expansion of Leftmost Derivation

Preview: [../../web-content/slides/L18-9.webp](../../web-content/slides/L18-9.webp). Content words: 20.

```text
Condition 1: Expansion of Leftmost Derivation
Leftmost Derivation: S→ -------0000Q0QR-------
If we have a production rule Q →RRS01R
Leftmost Derivation: S→ -------0000 RRS01R0QR-------
Match Stack Top to some Production Rule
Pop Stack
Push Right Hand Side of a Production Rule onto the Stack
9
```

Mapped to:

- part14.md:93: The stack holds the unfinished part of a leftmost sentential form. So the PDA needs only two kinds of moves: one for a variable on top, one for a terminal on top.
- part14.md:97: When the top of the stack is a variable, it is the leftmost variable of the current sentential form. So a leftmost derivation rewrites it next.

Best unmarked candidates:

- part14.md:67 (0.10, A Grammar to Practise On): The slides write as ∈. The slide gives no derivation; here is a leftmost derivation of cca , with the rule used at...
- part14.md:39 (0.10, The Idea: A Leftmost Derivation on...): Slide L18-5 gives the solution in two lines. Try to reconstruct the leftmost derivation of w : in a leftmost...

### L18-10: Condition 1: Expansion of Leftmost Derivation…

Preview: [../../web-content/slides/L18-10.webp](../../web-content/slides/L18-10.webp). Content words: 10. Flags: check.

```text
Condition 1: Expansion of Leftmost Derivation…
If we have a rule P → QRS, then add the following to PDA
∈
10
```

Mapped to:

- part14.md:109: Slide L18-10 turns this into a transition. For a rule P QRS it adds the edge labelled , P QRS : read nothing from the input, pop P , push QRS . In set form this is (q, QRS) (q, , P) . The PDA adds...

Best unmarked candidates:

- part14.md:101 (0.18, Expanding the Top Variable): Slide L18-9 , headed "Condition 1: Expansion of Leftmost Derivation", shows it on a fragment. A leftmost derivation...
- part14.md:39 (0.10, The Idea: A Leftmost Derivation on...): Slide L18-5 gives the solution in two lines. Try to reconstruct the leftmost derivation of w : in a leftmost...

### L18-11: Condition 2: Matching of Terminal Symbols

Preview: [../../web-content/slides/L18-11.webp](../../web-content/slides/L18-11.webp). Content words: 13.

```text
Condition 2: Matching of Terminal Symbols
Match terminal symbol on the input tape with the terminal symbol on the top of the stack
Increment the input pointer to the next symbol on the Input tape
11
```

Mapped to:

- part14.md:113: When the top of the stack is a terminal, the sentential form predicts that this terminal comes next in the input. The PDA must check that it does.

Best unmarked candidates:

- part14.md:124 (0.18, Matching a Terminal): Slide L18-12 gives the transition: a loop labelled x, x ε for all x in the input alphabet. In set form, (q, ) (q, x,...
- part14.md:126 (0.17, Matching a Terminal): Mistakes with the two moves - Reading input during an expansion. It is tempting to read the next symbol while...

### L18-12: Condition 2: Matching of Terminal Symbols…

Preview: [../../web-content/slides/L18-12.webp](../../web-content/slides/L18-12.webp). Content words: 9. Flags: check.

```text
Condition 2: Matching of Terminal Symbols…
Add the following transition to the PDA
12
```

Mapped to:

- part14.md:122: Slide L18-12 gives the transition: a loop labelled x, x ε for all x in the input alphabet. In set form, (q, ) (q, x, x) : read x , pop x , push nothing. If the input symbol differs from the...

Best unmarked candidates:

- part14.md:117 (0.35, Matching a Terminal): Slide L18-11 is headed "Condition 2: Matching of Terminal Symbols". It shows the input tape with the head on a , and...
- part14.md:119 (0.22, Matching a Terminal): - It matches the terminal on the input tape with the terminal on top of the stack, popping it. - It moves the input...

### L18-13: CFG to PDA

Preview: [../../web-content/slides/L18-13.webp](../../web-content/slides/L18-13.webp). Content words: 23.

```text
CFG to PDA
Given a CFG G, we construct a PDA that simulates the
leftmost derivations of G.
Any left-sentential form that is not a terminal string can
be written as xAα,
where A is the leftmost variable, x is whatever terminals appear to its
left, and α is the string of terminals and variables that appear to the
right of A
13 CS F351 Theory of Computation
```

Mapped to:

- part14.md:131: The two moves are the whole machine. What remains is to fix its states, its start and its acceptance, and to see why it accepts exactly the right strings.

Best unmarked candidates:

- part14.md:409 (0.24, Questions on CFG to PDA): Why leftmost? A classmate wants the PDA to follow a rightmost derivation instead. Using the sentential form aSbSa of...
- part14.md:296 (0.23, Questions on CFG to PDA): Tracing the L18-7 PDA on ccb Using the PDA of , write an accepting computation on ccb , and the leftmost derivation...

### L18-14: CFG to PDA…

Preview: [../../web-content/slides/L18-14.webp](../../web-content/slides/L18-14.webp). Content words: 25.

```text
CFG to PDA…
The idea behind the construction of a PDA from a grammar is to have the PDA
simulate the sequence of left-sentential forms that the grammar uses to generate a
given terminal string w
PDA has
2 states p and q.
I/P Symbols: terminals of G
Stack Symbols: all symbols of G.
Start Symbol: start symbol of G.
14
CS F351 Theory of Computation
```

Mapped to:

- part14.md:137: A PDA built from a grammar needs only two states, because the grammar itself, kept on the stack, does all the remembering. Slide L18-14 writes:

Best unmarked candidates:

- part14.md:271 (0.24, Questions on CFG to PDA): These questions build and run the PDA of a grammar on new grammars and new strings.
- part14.md:273 (0.23, Questions on CFG to PDA): The PDA of the L18-7 grammar Build the PDA of the grammar of L18-7, S QS P , P aP , Q QQb c , and list all its...

### L18-15: CFG to PDA…

Preview: [../../web-content/slides/L18-15.webp](../../web-content/slides/L18-15.webp). Content words: 25.

```text
CFG to PDA…
Given input w, PDA will step through a leftmost derivation of w
from the start symbol S.
Since PDA can't know what this derivation is, or even what the
end of w is, it uses non-determinism to "guess" the production
to use at each step
CS F351 Theory of Computation
15
```

Mapped to:

- part14.md:150: Slide L18-15 writes: Given input w, PDA will step through a leftmost derivation of w from the start symbol S. The PDA cannot know that derivation, or even where w ends, so it uses non-determinism...

Best unmarked candidates:

- part14.md:296 (0.23, Questions on CFG to PDA): Tracing the L18-7 PDA on ccb Using the PDA of , write an accepting computation on ccb , and the leftmost derivation...
- part14.md:409 (0.22, Questions on CFG to PDA): Why leftmost? A classmate wants the PDA to follow a rightmost derivation instead. Using the sentential form aSbSa of...

### L18-16: CFG to PDA…

Preview: [../../web-content/slides/L18-16.webp](../../web-content/slides/L18-16.webp). Content words: 21.

```text
CFG to PDA…
At each step, P represents some left sentential form
(step of a leftmost derivation).
If the stack of P is α, and P has so far consumed x from
its input, then P represents left-sentential form xα.
At empty stack, the input consumed is a string in L(G).
CS F351 Theory of Computation
16
```

Mapped to:

- part14.md:154: Slide L18-16 states what the PDA keeps true at every step:

Best unmarked candidates:

- part14.md:428 (0.27, Quick Revision: CFG to PDA): The construction - The PDA rebuilds a ==leftmost derivation==, keeping on the stack the part of the sentential form...
- part14.md:409 (0.24, Questions on CFG to PDA): Why leftmost? A classmate wants the PDA to follow a rightmost derivation instead. Using the sentential form aSbSa of...

### L18-17: CFG to PDA…

Preview: [../../web-content/slides/L18-17.webp](../../web-content/slides/L18-17.webp). Content words: 16. Flags: check.

```text
CFG to PDA…
Initially, (p, ∈, ∈) = (q, S)
For each variable A, δ(q, ∈, A) = {(q, β)|A → β is a production of P}
For each terminal a, δ(q, a, a) = {(q, ∈)}.
At empty stack, the input consumed is a string in L(G).
CS F351 Theory of Computation
17
```

Mapped to:

- part14.md:162: Slide L18-17 writes the three kinds of transitions:

Best unmarked candidates:

- part14.md:277 (0.24, Questions on CFG to PDA): Given. Variables S , P , Q ; terminals a , b , c ; rules S QS , S P , P aP , P , Q QQb , Q c . Find. The transitions...
- part14.md:378 (0.24, Questions on CFG to PDA): Given. Variable S ; terminals and ; rules S S , S SS , S . Find. (a) The transitions and their number. (b) An...

### L18-18: Example

Preview: [../../web-content/slides/L18-18.webp](../../web-content/slides/L18-18.webp). Content words: 20. Flags: check.

```text
Example
Consider the grammar G = (V, T, P, S) with V = {S}, T = {a, b, c},
and P = {S → aSa, S → bSb, S → c}, which generates the language
{wcwR|w ∈ {a, b}*}. Design the corresponding pushdown
automaton (acceptance by empty stack)
a) δ(p, ∈, ∈) = {(q, S)}
b) δ(q, ∈, S) = {(q, aSa),(q, bSb),(q, c)}
c) δ(q, a, a) = (q, ∈), δ(q, b, b) = (q, ∈), δ(q, c, c) = (q, ∈)
18 CS F351 Theory of Computation
```

Mapped to:

- part14.md:194: The slides build the machine for a small grammar and run it on one string.
- part14.md:269: These questions build and run the PDA of a grammar on new grammars and new strings.

Best unmarked candidates:

- part14.md:228 (0.16, Running abcba, and a Rejected String): Move Configuration after the move Why :- :- :- 0 (p, abcba, ) start 1 (q, abcba, S) (a): push S 2 (q, abcba, aSa)...
- part14.md:243 (0.11, Running abcba, and a Rejected String): Check. The expand rows use S aSa , S bSb , S c in that order, which is the leftmost derivation S aSa abSba abcba ....

### L18-19: Acceptance of String by Empty Stack

Preview: [../../web-content/slides/L18-19.webp](../../web-content/slides/L18-19.webp). Content words: 18.

```text
Acceptance of String by Empty Stack
δ(p, abcba, ∈)
δ(q, abcba, S)
δ(q, abcba, aSa)
a) δ(p, ∈, ∈) = {(q, S)}
δ(q, bcba, Sa) b) δ(q, ∈, S) = {(q, aSa),(q, bSb),(q, c)}
δ(q, bcba, bSba) c) δ(q, a, a) = (q, ∈), δ(q, b, b) = (q, ∈), δ(q, c, c) = (q, ∈)
δ(q, cba, Sba)
δ(q, cba, cba)
δ(q, ba, ba)
δ(q, a, a)
δ(q, ∈, ∈)
19
CS F351 Theory of Computation
```

Mapped to:

- part14.md:216: Slide L18-19 , headed "Acceptance of String by Empty Stack", runs the PDA of on abcba ; each move below uses one of its edges. The slide writes each line as "δ(q, w, γ)", but each is a...

Best unmarked candidates:

- part14.md:202 (0.26, Example: The PDA for $wcw^R$): - (a) (p, , ) = (q, S) , the start move; - (b) (q, , S) = (q, aSa), (q, bSb), (q, c) , one expand move for each of...
- part14.md:277 (0.09, Questions on CFG to PDA): Given. Variables S , P , Q ; terminals a , b , c ; rules S QS , S P , P aP , P , Q QQb , Q c . Find. The transitions...

### L19-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L19-1.webp](../../web-content/slides/L19-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Equivalence of CFG and PDA
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part15.md:1: Part 14 shows one half of a big result. Every context-free grammar (CFG) has a pushdown automaton (PDA) that accepts the same language, by empty stack. This chapter shows the other half. From any...

Best unmarked candidates:

- part15.md:62 (0.01, The PDA to CFG Construction): The slide states the meaning of each variable, which is the key to the whole construction:
- part15.md:57 (0.01, The PDA to CFG Construction): The goal is a grammar G = (N, T, P, S) with L(G) = L(M) . Its parts:

### L19-2: PDA's Instantaneous Description (ID)

Preview: [../../web-content/slides/L19-2.webp](../../web-content/slides/L19-2.webp). Content words: 32.

```text
PDA's Instantaneous Description (ID)
A PDA has a configuration at any given instance: (q, w, y)
q - current state
w - remainder of the input (i.e., unconsumed part)
y - current stack contents as a string from top to bottom
If δ (q, a, X) ={(p, A)} is a transition, then the following are also true:
(q, a, X ) |--- ( p, ∈, A )
(q, aw, XB ) |--- ( p, w, AB )
where |--- sign is called a turnstile notation and represents one move
|---* sign represents a sequence of moves
2
```

Mapped to:

- part15.md:5: To talk about a PDA's run step by step, we need a snapshot that holds everything that matters at one moment. A state alone is not enough, because the stack and the unread input change too.

Best unmarked candidates:

- part15.md:437 (0.17, Quick Revision: PDA to CFG): Configurations - A configuration (q, w, ) holds the ==state==, the ==unread input== and the ==stack, top first==....
- part15.md:458 (0.08, Quick Revision: PDA to CFG): Term Also written as Defined at Card text :- :- :- :- instantaneous description ID l19-configurations The slides'...

### L19-3: PDA to Grammar

Preview: [../../web-content/slides/L19-3.webp](../../web-content/slides/L19-3.webp). Content words: 23.

```text
PDA to Grammar
The construction of an equivalent grammar uses
variables each of which represent an event consisting of:
The net popping of some symbol X from the stack.
A change in state from some p at the beginning to q when X has
start equation script
epsilon
finally been replaced by 𝜖 on the stack.
3
```

Mapped to:

- part15.md:33: A grammar has no stack and no states, so we must find something in the PDA's run that a variable can stand for. The trick is to watch one stack symbol from the moment it is on top until the moment...

Best unmarked candidates:

- part15.md:68 (0.59, The PDA to CFG Construction): where "pops A " means the net popping of Slide 3. (The slide prints the star of above the arrow.)
- part15.md:194 (0.07, Start Rules and Popping Rules): Transition Rule :-: :- 3: (q 0, 1, X) = (q 1, ) q 0 X q 1 1 4: (q 1, 1, X) = (q 1, ) q 1 X q 1 1 5: (q 1, , X) = (q...

### L19-4: PDA to CFG

Preview: [../../web-content/slides/L19-4.webp](../../web-content/slides/L19-4.webp). Content words: 20. Flags: check.

```text
PDA to CFG
Let M = (K , Σ, Γ, δ , q0 , ∅ ) be a PDA accepting L by empty stack
Construct G = (N, T, P, S) s.t. L(G) = L(M)
N = {S}∪ {[q, A, p] | q, p ∈ K, A ∈ Γ}
T=Σ
Intuition for the nonterminal symbol [qAp]: we can derive w
*
from a nonterminal [qAp]: in G, i.e., [qAp] ⇒w iff in M, there is
sequence of moves from state q to p which reads w and results
in popping of symbol A.
4
```

Mapped to:

- part15.md:51: Now each such event becomes a variable, and each PDA move becomes grammar rules that say how one event breaks into smaller ones.

Best unmarked candidates:

- part15.md:443 (0.22, Quick Revision: PDA to CFG): The construction - q A p w exactly when M can go from q to p reading w and ==popping A ==. Construction - Start...
- part15.md:74 (0.20, The Rules): Building the rules of G from the PDA M 1. Start rules. For each state p K , add S q 0 , z 0 , p . The PDA accepts w...

### L19-5: PDA to CFG…

Preview: [../../web-content/slides/L19-5.webp](../../web-content/slides/L19-5.webp). Content words: 22. Flags: check.

```text
PDA to CFG…
Let M = (K , Σ, Γ, δ , q0 , ∅ ) be a PDA accepting L by empty stack
Construct G = (N, T, P, S) s.t. L(G) = L(M)
N = {S}∪ {[q, A, p] | q, p ∈ K, A ∈ Γ}
T=Σ
Productions P will be written as follows:
S→[q0, z0, p] for each p in K. (since (q0, w, z0) |---* (p, ∈, ∈))
if δ(q, x, A) contains (p, B1, B2,------, Bm)
P contains [q, A, ] → x [p, B1, ] [ , B2, ] [ , B3, ] ----- [ , Bm, ]
P contains [q, A, qm+1] → x [p, B1, q2] [q2 , B2, q3] [q3 , B3, q4] ----- [qm ,Bm, qm+1]
if δ(q, x, A) contains (p, ∈) then [q, A, p] → x ∈ P
5
```

Mapped to:

- part15.md:70: Slide 5 gives the productions P , one kind per kind of move.

Best unmarked candidates:

- part15.md:57 (0.27, The PDA to CFG Construction): The goal is a grammar G = (N, T, P, S) with L(G) = L(M) . Its parts:
- part15.md:59 (0.27, The PDA to CFG Construction): - Variables : N = S q A p q, p K, A . Besides S there is one variable for each state q , stack symbol A and state p...

### L19-6: PDA to CFG…

Preview: [../../web-content/slides/L19-6.webp](../../web-content/slides/L19-6.webp). Content words: 26. Flags: check.

```text
PDA to CFG…
if δ(q, x, A) contains (p, B1, B2,------, Bm)
P contains [q, A, qm+1] → x [p, B1, q2] [q2 , B2, q3] [q3 , B3, q4] ----- [qm ,Bm, qm+1]
This rule says that one way to pop A and go from state q to state qm+1 is
to read x (which may be ∈), then use some input to pop B1 off the stack
which is going from state p to state q2, then read some more input that
pops B2 off the stack and goes from state q2 to state q3, and so on.
if δ(q, x, A) contains (p, ∈) then [q, A, p] → x ∈ P
6
```

Mapped to:

- part15.md:88: The pushing rule looks complicated, but it says something natural. Slide 6 reads it in words. One way to pop A and go from state q to state q m+1 is to read x , which may be . Then use some input...

Best unmarked candidates:

- part15.md:64 (0.25, The PDA to CFG Construction): q A p w in G in M, there is a run from state q to state p that reads w and pops A
- part15.md:437 (0.23, Quick Revision: PDA to CFG): Configurations - A configuration (q, w, ) holds the ==state==, the ==unread input== and the ==stack, top first==....

### L19-7: Example…

Preview: [../../web-content/slides/L19-7.webp](../../web-content/slides/L19-7.webp). Content words: 14. Flags: check.

```text
Example…
Consider the PDA PN = ({q}, {0, 1}, {Z, A, B}, δN, q, Z) in the
below figure. Z indicates the bottom of the stack. Determine the
corresponding context-free grammar G = (V, {0, 1}, P, S)
7
```

Mapped to:

- part15.md:96: With a single state every chain of states is the same, so the construction is easy to follow. Slide 7 takes the PDA P N = ( q , 0, 1 , Z, A, B , N, q, Z) , where Z marks the bottom of the stack...

Best unmarked candidates:

- part15.md:25 (0.60, Configurations of a PDA): Here is a small case, on the one-state PDA of Slide 7 below, which has the moves (q, 0, Z) (q, AZ) , (q, 1, A) (q, )...
- part15.md:392 (0.56, The Final Grammar): Answer. Without the end state, the grammar cannot make the pushed symbols' events meet. The state where one popping...

### L19-8: Example…

Preview: [../../web-content/slides/L19-8.webp](../../web-content/slides/L19-8.webp). Content words: 12.

```text
Example…
V = {S, [qZq], [qAq], [qBq]}.
Construction of P is as follows:
1. S → [qZq]
2. [qZq] → 0[[qAq][qZq] (since δN (q, 0, Z) contains (q, AZ))
3. [qZq] → 1[[qBq][qZq] (since δN (q, 1, Z) contains (q, BZ))
4. [qAq] → 0[[qAq][qAq] (since δN (q, 0, A) contains (q, AA))
5. [qBq] → 1[[qBq][qBq] (since δN (q, 1, B) contains (q, BB))
6. [qAq] → 1 (since δN (q, 1, A) contains (q, ∈))
7. [qBq] → 0 (since δN (q, 0, B) contains (q, ∈))
8. [qZq] → ∈(since δN (q, , Z) contains (q, ∈))
8
```

Mapped to:

- part15.md:110: Slide 8 builds the grammar. With one state q and three stack symbols there are 1 1 3 = 3 bracket variables, and 3 + 1 = 4 with S : V = S, qZq , qAq , qBq . The rules, each with the transition it...

Best unmarked candidates:

- part15.md:412 (0.57, The Final Grammar): Given. One state q ; stack alphabet , A, B with at the bottom at the start; the seven transitions above. Find. The...
- part15.md:98 (0.13, Example: A One-State PDA): With a single state every chain of states is the same, so the construction is easy to follow. Slide 7 takes the PDA...

### L19-9: Some More Examples

Preview: [../../web-content/slides/L19-9.webp](../../web-content/slides/L19-9.webp). Content words: 11. Flags: check.

```text
Some More Examples
Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅) where δ is
defined as follows:
1. δ(q0, 0, z0) = (q0, Xz0)
2. δ(q0, 0, X) = (q0, XX)
3. δ(q0, 1, X) = (q1, ∈)
4. δ(q1, 1, X) = (q1, ∈)
5. δ(q1, ∈, X) = (q1, ∈)
6. δ(q1, ∈, z0) = (q1, ∈)
9
```

Mapped to:

- part15.md:144: With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q 0, q 1 , 0, 1 , z 0, X , , q 0, z 0, ) , a 7-tuple with z 0 , with these transitions:

Best unmarked candidates:

- part15.md:388 (0.52, The Final Grammar): Why a variable needs its end state A classmate suggests simpler variables: q A , meaning "starting in q , pop A ",...
- part15.md:451 (0.51, Quick Revision: PDA to CFG): The Slide 9 example - 9 variables, ==14== rules before simplifying. Pushing rules - Useless: q 0 z 0 q 0 , q 0 X q 0...

### L19-10: Example…

Preview: [../../web-content/slides/L19-10.webp](../../web-content/slides/L19-10.webp). Content words: 11. Flags: check.

```text
Example…
Variables are as follows:
1. S
2. [q0 z0 q0] Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
3. [q0 z0 q1] 1.
2.
δ(q0, 0, z0) = (q0, Xz0)
δ(q0, 0, X) = (q0, XX)
4. [q1 z0 q0] 3. δ(q0, 1, X) = (q1, ∈)
4. δ(q1, 1, X) = (q1, ∈)
5. [q1 z0 q1] 5. δ(q1, ∈, X) = (q1, ∈)
6. δ(q1, ∈, z0) = (q1, ∈)
6. [q0 X q0]
7. [q0 X q1]
8. [q1 X q0]
9. [q1 X q1]
10
```

Mapped to:

- part15.md:175: Slide 10 lists the variables. Two states and two stack symbols give 2 2 2 = 8 bracket variables, plus S : 8 + 1 = 9 .

Best unmarked candidates:

- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:146 (0.08, Example: A Two-State PDA): With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q...

### L19-11: Example…

Preview: [../../web-content/slides/L19-11.webp](../../web-content/slides/L19-11.webp). Content words: 12. Flags: check.

```text
Example…
Productions are of the following form:
S →[q0 z0 q0]
S →[q0 z0 q1] Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
1. δ(q0, 0, z0) = (q0, Xz0)
2. δ(q0, 0, X) = (q0, XX)
3. δ(q0, 1, X) = (q1, ∈)
4. δ(q1, 1, X) = (q1, ∈)
5. δ(q1, ∈, X) = (q1, ∈)
6. δ(q1, ∈, z0) = (q1, ∈)
11
```

Mapped to:

- part15.md:186: Slide 11 adds the start rules, one per state: S q 0 z 0 q 0 and S q 0 z 0 q 1 .

Best unmarked candidates:

- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:146 (0.08, Example: A Two-State PDA): With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q...

### L19-12: Example…

Preview: [../../web-content/slides/L19-12.webp](../../web-content/slides/L19-12.webp). Content words: 9. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1]
Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
1. δ(q0, 0, z0) = (q0, Xz0)
3. [q0 X q1] → 1 2. δ(q0, 0, X) = (q0, XX)
3. δ(q0, 1, X) = (q1, ∈)
4. [q1 X q1] → 1 4. δ(q1, 1, X) = (q1, ∈)
5. δ(q1, ∈, X) = (q1, ∈)
5. [q1 X q1] → ∈ 6. δ(q1, ∈, z0) = (q1, ∈)
6. [q1 z0 q1] → ∈
12
```

Mapped to:

- part15.md:190: Slide 12 adds one rule for each popping transition, 3 to 6. A popping transition from q to p that reads x and pops A gives q A p x .

Best unmarked candidates:

- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:146 (0.08, Example: A Two-State PDA): With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q...

### L19-13: Example…

Preview: [../../web-content/slides/L19-13.webp](../../web-content/slides/L19-13.webp). Content words: 12. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1]
[q0 X q1] → 1
[q1 X q1] → 1 Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
1. δ(q0, 0, z0) = (q0, Xz0)
[q1 X q1] → ∈ 2. δ(q0, 0, X) = (q0, XX)
[q1 z0 q1] → ∈ 3. δ(q0, 1, X) = (q1, ∈)
4. δ(q1, 1, X) = (q1, ∈)
5. δ(q1, ∈, X) = (q1, ∈)
For 1st Transition function 6. δ(q1, ∈, z0) = (q1, ∈)
[q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 ] → 0 [q0 X ] [ z0 ]
13
```

Mapped to:

- part15.md:201: Transitions 1 and 2 each push 2 symbols, so each gives K 2 = 2 2 = 4 rules, one per choice of the two unknown states. Slide 13 shows the pattern for transition 1 with blank slots, q 0 z 0 0 , q 0...

Best unmarked candidates:

- part15.md:217 (0.54, Pushing Rules): l19-push-rules The 8 pushing rules of transitions 1 and 2 (Slides 13 to 16), one row per choice of the states r 1...
- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...

### L19-14: Example…

Preview: [../../web-content/slides/L19-14.webp](../../web-content/slides/L19-14.webp). Content words: 12. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1] Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
1. δ(q0, 0, z0) = (q0, Xz0)
[q0 X q1] → 1 2. δ(q0, 0, X) = (q0, XX)
[q1 X q1] → 1 3. δ(q0, 1, X) = (q1, ∈)
[q1 X q1] → ∈ 4. δ(q1, 1, X) = (q1, ∈)
5. δ(q1, ∈, X) = (q1, ∈)
[q1 z0 q1] → ∈ 6. δ(q1, ∈, z0) = (q1, ∈)
For 1st Transition function
[q0 z0 q0] → 0 [q0 X q0 ] [q0 z0 q0] [q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 q0] → 0 [q0 X q1 ] [q1 z0 q0] [q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 q1] → 0 [q0 X q0] [q0 z0 q1] [q0 z0 ] → 0 [q0 X ] [ z0 ]
[q0 z0 q1] → 0 [q0 X q1 ] [q1 z0 q1] [q0 z0 ] → 0 [q0 X ] [ z0 ]
14
```

Mapped to:

- part15.md:205: For transition 1, (q 0, 0, z 0) = (q 0, Xz 0) : the PDA reads 0 in q 0 , replaces z 0 by X over z 0 , and stays in q 0 . So the pattern is q 0 z 0 r 2 0 , q 0 X r 1 , r 1 z 0 r 2 , where r 1 is...

Best unmarked candidates:

- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:146 (0.08, Example: A Two-State PDA): With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q...

### L19-15: Example…

Preview: [../../web-content/slides/L19-15.webp](../../web-content/slides/L19-15.webp). Content words: 12. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1]
[q0 X q1] → 1
Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
[q1 X q1] → 1
1. δ(q0, 0, z0) = (q0, Xz0)
[q1 X q1] → ∈ 2. δ(q0, 0, X) = (q0, XX)
[q1 z0 q1] → ∈ 3. δ(q0, 1, X) = (q1, ∈)
[q0 z0 q0] → 0 [q0 X q0 ] [q0 z0 q0] 4. δ(q1, 1, X) = (q1, ∈)
[q0 z0 q0] → 0 [q0 X q1 ] [q1 z0 q0] 5. δ(q1, ∈, X) = (q1, ∈)
[q0 z0 q1] → 0 [q0 X q0] [q0 z0 q1] 6. δ(q1, ∈, z0) = (q1, ∈)
[q0 z0 q1] → 0 [q0 X q1 ] [q1 z0 q1]
For 2nd Transition function
[q0 X ] → 0 [q0 X ] [ X ]
[q0 X ] → 0 [q0 X ] [ X ]
[q0 X ] → 0 [q0 X ] [ X ]
[q0 X ] → 0 [q0 X ] [ X ]
15
```

Mapped to:

- part15.md:209: For transition 2, (q 0, 0, X) = (q 0, XX) , the pattern is q 0 X r 2 0 , q 0 X r 1 , r 1 X r 2 . Slide 15 shows it with blank slots, and Slide 16 fills the four choices.

Best unmarked candidates:

- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:146 (0.08, Example: A Two-State PDA): With two states the chains of states matter, and many of the rules turn out useless. Slide 9 takes the PDA M = ( q...

### L19-16: Example…

Preview: [../../web-content/slides/L19-16.webp](../../web-content/slides/L19-16.webp). Content words: 12. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1]
[q0 X q1] → 1
[q1 X q1] → 1
[q1 X q1] → ∈
Consider PDA M = ({q0,q1}, {0,1}, {z0, X}, δ, q0, z0, ∅)
1. δ(q0, 0, z0) = (q0, Xz0)
[q1 z0 q1] → ∈
2. δ(q0, 0, X) = (q0, XX)
[q0 z0 q0] → 0 [q0 X q0 ] [q0 z0 q0]
3. δ(q0, 1, X) = (q1, ∈)
[q0 z0 q0] → 0 [q0 X q1 ] [q1 z0 q0]
4. δ(q1, 1, X) = (q1, ∈)
[q0 z0 q1] → 0 [q0 X q0] [q0 z0 q1]
5. δ(q1, ∈, X) = (q1, ∈)
[q0 z0 q1] → 0 [q0 X q1 ] [q1 z0 q1]
6. δ(q1, ∈, z0) = (q1, ∈)
For 2nd Transition function
[q0 X q0] → 0 [q0 X q0 ] [q0 X q0] [q0 X ] → 0 [q0 X ] [ X ]
[q0 X q0] → 0 [q0 X q1] [q1 X q0] [q0 X ] → 0 [q0 X ] [ X ]
[q0 X q1] → 0 [q0 X q0] [q0 X q1] [q0 X ] → 0 [q0 X ] [ X ]
[q0 X q1] → 0 [q0 X q1 ] [q1 X q1] [q0 X ] → 0 [q0 X ] [ X ]
16
```

Mapped to:

- part15.md:213: lays out all eight rules by their state choices.

Best unmarked candidates:

- part15.md:211 (0.56, Pushing Rules): For transition 2, (q 0, 0, X) = (q 0, XX) , the pattern is q 0 X r 2 0 , q 0 X r 1 , r 1 X r 2 . Slide 15 shows it...
- part15.md:148 (0.08, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...

### L19-17: Example…

Preview: [../../web-content/slides/L19-17.webp](../../web-content/slides/L19-17.webp). Content words: 8. Flags: check.

```text
Example…
S →[q0 z0 q0]
S →[q0 z0 q1]
[q0 X q1] → 1
[q1 X q1] → 1 Eliminating Useless Symbols
[q1 X q1] → ∈ [q0 z0 q0] , [q0 X q0 ], [q1 z0 q0]
[q1 z0 q1] → ∈
[q0 z0 q0] → 0 [q0 X q0 ] [q0 z0 q0]
[q0 z0 q0] → 0 [q0 X q1 ] [q1 z0 q0]
[q0 z0 q1] → 0 [q0 X q0] [q0 z0 q1]
[q0 z0 q1] → 0 [q0 X q1 ] [q1 z0 q1]
[q0 X q0] → 0 [q0 X q0 ] [q0 X q0]
[q0 X q0] → 0 [q0 X q1] [q1 X q0]
[q0 X q1] → 0 [q0 X q0] [q0 X q1]
17
[q0 X q1] → 0 [q0 X q1 ] [q1 X q1]
```

Mapped to:

- part15.md:234: Most of the bracket variables describe events that can never happen, and their rules only get in the way. A variable is useful only if it is generating, deriving some terminal string ( part 11 )....

Best unmarked candidates:

- part15.md:148 (0.07, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:157 (0.07, Example: A Two-State PDA): The machine pushes one X per 0, pops one X per 1, and may pop leftover X s without reading. So it accepts by empty...

### L19-18: Example…

Preview: [../../web-content/slides/L19-18.webp](../../web-content/slides/L19-18.webp). Content words: 8.

```text
Example…
Final Grammar Modified Grammar
S →[q0 z0 q1] S →A
[q0 X q1] → 1 B→ 1
[q1 X q1] → 1 C→ 1
[q1 X q1] → ∈ C→ ∈
[q1 z0 q1] → ∈ D→ ∈
[q0 z0 q1] → 0 [q0 X q1 ] [q1 z0 q1] A→ 0 B D
[q0 X q1] → 0 [q0 X q1 ] [q1 X q1] B→ 0 B C
18
```

Mapped to:

- part15.md:255: After the useless variables go, the grammar is small enough to rename. Slide 18 gives the final grammar and a modified grammar with short names: A = q 0 z 0 q 1 , B = q 0 X q 1 , C = q 1 X q 1 , D...

Best unmarked candidates:

- part15.md:148 (0.07, Example: A Two-State PDA): Number Transition What it does :-: :- :- 1 (q 0, 0, z 0) = (q 0, Xz 0) first 0: push X over z 0 2 (q 0, 0, X) = (q...
- part15.md:157 (0.07, Example: A Two-State PDA): The machine pushes one X per 0, pops one X per 1, and may pop leftover X s without reading. So it accepts by empty...

### L19-19: More Examples…

Preview: [../../web-content/slides/L19-19.webp](../../web-content/slides/L19-19.webp). Content words: 14.

```text
More Examples…
Convert the following PDA which accepts by empty stack into a
CFG. Also simplify the resultant CFG.
({q}, {0, 1}, {⊥, A, B}, δ, q, ∅)
where δ is given by
δ(q, 0, ⊥) = (q, A⊥), δ(q, 1, ⊥) = (q, B⊥)
δ(q, 0, A) = (q, AA), δ(q, 1, B) = (q, BB)
δ(q, 1, A) = (q, ∈), δ(q, 0, B) = (q, ∈ )
δ(q, , ⊥) = (q, ∈)
19
```

Mapped to:

- part15.md:406: The practice PDA with bottom marker ⊥ From Slide L19-19: convert the PDA ( q , 0, 1 , , A, B , , q, ) , which accepts by empty stack, into a CFG, and simplify the result. Its transitions are (q,...

Best unmarked candidates:

- part15.md:114 (0.17, Example: A One-State PDA): Rule From the transition Kind :- :- :- S qZq start: q 0 = q , z 0 = Z start qZq 0 , qAq , qZq N(q, 0, Z) (q, AZ)...
- part15.md:259 (0.17, The Final Grammar): Final grammar Modified grammar :- :- S q 0 z 0 q 1 S A q 0 X q 1 1 B 1 q 1 X q 1 1 C 1 q 1 X q 1 C q 1 z 0 q 1 D q 0...

### L20-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L20-1.webp](../../web-content/slides/L20-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Closure Properties of CFLs and DCFLs
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part16.md:1: When you already have grammars or machines for two languages, you often want one for a language built from them: their union, their concatenation, the strings both share. A closure property says...

Best unmarked candidates:

- part16.md:262 (0.10, Closure under Homomorphism): The deck's title slide promises the closure properties of CFLs and of deterministic context-free languages (DCFLs),...
- part16.md:422 (0.04, Questions on Closure Properties): One complement is not closure A classmate says: "The complement of a nb n n 0 over a, b is context-free, so CFLs are...

### L20-2: Closure Properties

Preview: [../../web-content/slides/L20-2.webp](../../web-content/slides/L20-2.webp). Content words: 13.

```text
Closure Properties
Regular Languages are also closed under
Difference
Intersection
Complementation and
many More…..
What about Context Free Languages?
2
```

Mapped to:

- part16.md:5: Page A answered this question for regular languages, and the answer there was "almost everything". Slide 2 recalls it: regular languages are closed under difference , intersection ,...

Best unmarked candidates:

- part16.md:326 (0.33, Questions on Closure Properties): Proving a language not context-free with a regular language Let L be the strings over a, b, c with equal numbers of...
- part16.md:422 (0.31, Questions on Closure Properties): One complement is not closure A classmate says: "The complement of a nb n n 0 over a, b is context-free, so CFLs are...

### L20-3: Closure Properties of CFLs: Union

Preview: [../../web-content/slides/L20-3.webp](../../web-content/slides/L20-3.webp). Content words: 24. Flags: check.

```text
Closure Properties of CFLs: Union
Let L1 and L2 be two CFLs accepted by the CFGs G1 = (V1,
Σ, P1, S1) and G2 = (V2, Σ, P2, S2) respectively.
Then L1 ∪ L2 will be accepted by the CFG G = (V, Σ,
P, S) where
V = V1 ∪ V2 ∪ {S}, and
P = P1 ∪ P2 ∪ {S → S1 | S2}
Hence, L(G) = L1 ∪ L2
3 CS F351 Theory of Computation
```

Mapped to:

- part16.md:20: Grammars are easy to combine: a new start variable can decide which grammar, or which order of grammars, to use. Four closure properties follow from this one trick. All four use two grammars for...
- part16.md:34: A string is in L 1 L 2 when it is in L 1 or in L 2 . So the new start variable chooses one of the two grammars at its first step. The slide writes: given G 1 = (V 1, , P 1, S 1) and G 2 = (V 2, ,...
- part16.md:264: These questions apply the grammar constructions, the product with a DFA, the non-closure arguments and homomorphisms to new languages.

Best unmarked candidates:

- part16.md:457 (0.19, Quick Revision: Closure Properties...): Constructions Operation New rules Where :- :- :- union == S S 1 S 2 == Union concatenation == S S 1S 2 ==...
- part16.md:469 (0.17, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...

### L20-4: Closure Properties of CFLs: Concatenation

Preview: [../../web-content/slides/L20-4.webp](../../web-content/slides/L20-4.webp). Content words: 24. Flags: check.

```text
Closure Properties of CFLs: Concatenation
Let L1 and L2 be two CFLs accepted by the CFGs G1 = (V1,
Σ, P1, S1) and G2 = (V2, Σ, P2, S2) respectively.
Then L1. L2 will be accepted by the CFG G = (V, Σ,
P, S) where
V = V1 ∪ V2 ∪ {S}, and
P = P1 ∪ P2 ∪ {S → S1 S2}
Hence, L(G) = L1.L2
4 CS F351 Theory of Computation
```

Mapped to:

- part16.md:46: A string of L 1 L 2 is a string of L 1 followed by a string of L 2 . So the new start variable produces both start variables, in order. The slide writes P = P 1 P 2 S S 1S 2 , with V = V 1 V 2 S ....

Best unmarked candidates:

- part16.md:457 (0.18, Quick Revision: Closure Properties...): Constructions Operation New rules Where :- :- :- union == S S 1 S 2 == Union concatenation == S S 1S 2 ==...
- part16.md:469 (0.17, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...

### L20-5: Closure Properties of CFLs: Kleene Star

Preview: [../../web-content/slides/L20-5.webp](../../web-content/slides/L20-5.webp). Content words: 23. Flags: check.

```text
Closure Properties of CFLs: Kleene Star
Let L1 be a CFL accepted by the CFG G1 = (V1, Σ, P1,
S1).
Then L1* will be accepted by the CFG G = (V, Σ, P, S)
where
V = V1 ∪ {S}, and
P = P1 ∪ {S → S1S | ∈}
start equation element of
Hence, L(G) = L1*
5 CS F351 Theory of Computation
```

Mapped to:

- part16.md:68: A string of L 1 is zero or more strings of L 1 in a row. The new start variable produces one L 1 string at a time, then calls itself again, until it stops. The slide writes V = V 1 S and P = P 1 S...

Best unmarked candidates:

- part16.md:457 (0.17, Quick Revision: Closure Properties...): Constructions Operation New rules Where :- :- :- union == S S 1 S 2 == Union concatenation == S S 1S 2 ==...
- part16.md:469 (0.16, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...

### L20-6: Closure Properties of CFLs: Reversal

Preview: [../../web-content/slides/L20-6.webp](../../web-content/slides/L20-6.webp). Content words: 23. Flags: check.

```text
Closure Properties of CFLs: Reversal
Let L1 be a CFL accepted by the CFG G1 = (V, Σ,
P, S).
Then rev(L1)will be accepted by the CFG G = (V, Σ, PR,
S) where for every rule A → X1X2 . . . Xk in P, add the rule
A → Xk . . . X2X1 to PR.
Hence, L(G) = rev (L(G1))
6 CS F351 Theory of Computation
```

Mapped to:

- part16.md:78: The reversal of a string writes it backwards: the reversal of 011 is 110 . The reversal rev(L) of a language holds the reversal of each of its strings. A grammar builds a string left to right from...

Best unmarked candidates:

- part16.md:476 (0.19, Quick Revision: Closure Properties...): Term Also written as Defined at Card text :- :- :- :- closure property closed under; closure...
- part16.md:457 (0.19, Quick Revision: Closure Properties...): Constructions Operation New rules Where :- :- :- union == S S 1 S 2 == Union concatenation == S S 1S 2 ==...

### L20-7: Closure Properties of CFLs: Intersection with a Regular

Preview: [../../web-content/slides/L20-7.webp](../../web-content/slides/L20-7.webp). Content words: 31.

```text
Closure Properties of CFLs: Intersection with a Regular
language
Let L1 be a CFL and L2 be a regular language, then L1 ∩ L2
is a CFL
The idea is to take a PDA N for L1 and a DFA M for L2 and
construct a PDA (say N`) for L1∩L2.
N` will be a "product automaton" of M and N, making a moving
according to both M and N at each step simultaneously.
In addition, N` will use its own stack to simulate the stack of N.
7 CS F351 Theory of Computation
```

Mapped to:

- part16.md:104: The intersection of two CFLs can fail to be context-free, as Where Closure Fails shows on Slide 10 . But intersecting a CFL with a regular language is safe, and this is the tool most often used in...

Best unmarked candidates:

- part16.md:469 (0.20, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...
- part16.md:326 (0.20, Questions on Closure Properties): Proving a language not context-free with a regular language Let L be the strings over a, b, c with equal numbers of...

### L20-8: Closure Properties of CFLs: Intersection with a Regular

Preview: [../../web-content/slides/L20-8.webp](../../web-content/slides/L20-8.webp). Content words: 24. Flags: check.

```text
Closure Properties of CFLs: Intersection with a Regular
language…
Formally, let N = (QN , Σ, Γ, δN , q0N , FN ) and M = (QM, Σ, δM, q0M ,
FM).
We construct N` = (Q, Σ, Γ, δ, q0, F) as follows:
Q = QN × QM
q0 = (q0N , q0M)
F = FN × FM
- ((r, s), Y ) ∈ δ((p, q), a, X) if
(r, Y ) ∈ δN (p, a, X), and
s = δM(q, a) if a ∈ Σ, and s = q if a = ∈.
start equation element of
8 CS F351 Theory of Computation
```

Mapped to:

- part16.md:118: Slide 8 makes the product precise. Let N = (Q N, , , N, q 0N , F N) be a PDA accepting by final state, in the 6 tuple of part 13 , and M = (Q M, , M, q 0M , F M) a DFA. The product is N' = (Q, , ,...

Best unmarked candidates:

- part16.md:469 (0.19, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...
- part16.md:106 (0.18, Intersection with a Regular Language): The intersection of two CFLs can fail to be context-free, as Where Closure Fails shows on Slide 10 . But...

### L20-9: Difference with Regular Language

Preview: [../../web-content/slides/L20-9.webp](../../web-content/slides/L20-9.webp). Content words: 21. Flags: check.

```text
Difference with Regular Language
Let L1 be a CFL and L2 be a Regular language then the
difference of L1 and L2 is defined as
start equation intersection
L1-L2 = L1 ∩ L2`
Since, CFLs are closed under Intersection with regular
languages and regular languages are closed under
complement operation.
Hence, the difference of CFL and regular is always context-free.
9
```

Mapped to:

- part16.md:171: The difference L 1 - L 2 holds the strings of L 1 that are not in L 2 . Slide 9 rewrites it as an intersection:

Best unmarked candidates:

- part16.md:223 (0.24, Complement and Difference): Mistakes with non-closure - "The complement of a CFL is never context-free." Non-closure says it is not always...
- part16.md:11 (0.22, The Question for Context-Free Languages): Operation Context-free languages closed? Where :- :- :- union, concatenation, star, reversal yes Grammar...

### L20-10: Non-closure under Intersection

Preview: [../../web-content/slides/L20-10.webp](../../web-content/slides/L20-10.webp). Content words: 32. Flags: check.

```text
Non-closure under Intersection
Consider the two languages
L1 = {anbncm | n, m ≥ 0} L2 = {anbmcm | n, m ≥ 0}
Here is a CFG for L1:
S → S1C
S1 → aS1b | ∈
C → cC | ∈
Similarly, one can construct a CFG for L2 as well. But now we can write
a non context-free language L = {anbncn | n ≥ 0} as, L = L1 ∩ L2.
Hence, CFLs are not closed under intersection.
10 CS F351 Theory of Computation
```

Mapped to:

- part16.md:183: Regular languages are closed under intersection and complement. Context-free languages are not, and the reason is again the single stack: checking two counts at once needs two stacks.
- part16.md:187: To break closure under intersection, one pair of CFLs with a non-context-free intersection is enough. Slide 10 uses two languages:

Best unmarked candidates:

- part16.md:106 (0.59, Intersection with a Regular Language): The intersection of two CFLs can fail to be context-free, as Where Closure Fails shows on Slide 10 . But...
- part16.md:219 (0.58, Complement and Difference): Suppose CFLs were closed under complement. Then L 1 and L 2 would be CFLs, their union would be a CFL by Union , and...

### L20-11: Non-closure under Complement and Difference…

Preview: [../../web-content/slides/L20-11.webp](../../web-content/slides/L20-11.webp). Content words: 21.

```text
Non-closure under Complement and Difference…
If CFLs were closed under complement, then by DeMorgan's
law they would be closed under intersection as well. Hence
CFLs are not closed under complement.
Similarly, one can prove that CFLs are not closed under
difference operation as well.
11 CS F351 Theory of Computation
```

Mapped to:

- part16.md:211: Slide 11 gets the other two failures from the first. De Morgan's law writes an intersection with complements and a union:

Best unmarked candidates:

- part16.md:426 (0.64, Questions on Closure Properties): Answer. The classmate's fact is true but proves nothing about closure. Closure under complement needs the complement...
- part16.md:469 (0.21, Quick Revision: Closure Properties...): Product and non-closure - The product of a PDA and a DFA has states == Q N Q M ==, accept states == F N F M ==, and...

### L20-12: Homomorphism

Preview: [../../web-content/slides/L20-12.webp](../../web-content/slides/L20-12.webp). Content words: 17.

```text
Homomorphism
Homomorphism: h(l) : Substitution Function
Map from Σ to Γ * for two alphabets Σ and Γ
h: Σ → Γ * (assigns a string in Γ to each symbol in Σ)
h(l) = {h(w) | w ∈ L}
where h: Σ to Γ* is called homomorphism
Example
Σ = {0, 1} Γ = {a, b}
h(0) = aa, h(1) = bb
if L = {00, 101}
then h(l) = {aaaa, bbaabb}
12
```

Mapped to:

- part16.md:228: Sometimes you want to rename the symbols of a language, or replace each symbol by a short string, for example to turn a language over 0, 1 into one over a, b . A homomorphism does exactly this.

Best unmarked candidates:

- part16.md:253 (0.28, Closure under Homomorphism): A grammar for h(L) Start from a grammar G for L and a homomorphism h . 1. Keep the variables and the start variable....
- part16.md:249 (0.25, Closure under Homomorphism): If L is context-free, is h(L) ? Slide 13 tries one case. Take G : S 0S1 01 , which generates 0 n1 n n 1 , and h(0) =...

### L20-13: Closure Under Homomorphism

Preview: [../../web-content/slides/L20-13.webp](../../web-content/slides/L20-13.webp). Content words: 14.

```text
Closure Under Homomorphism
G has productions S → 0S1 | 01.
h is defined by h(0) = ab, h(1) = ∈
Does L(G) is closed under homomorphism
h(L(G)) has the grammar with productions S → abS | ab.
Hence, CFLs are closed under homomorphism.
13
```

Mapped to:

- part16.md:247: If L is context-free, is h(L) ? Slide 13 tries one case. Take G : S 0S1 01 , which generates 0 n1 n n 1 , and h(0) = ab , h(1) = . Then h(0 n1 n) = (ab) n = (ab) n , so h(L(G)) = (ab) n n 1 ,...

Best unmarked candidates:

- part16.md:236 (0.31, Homomorphisms): Find. h(L) .
- part16.md:245 (0.25, Homomorphisms): Answer. h(L) = aaaa, bbaabb , as on the slide.

### L21-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L21-1.webp](../../web-content/slides/L21-1.webp). Content words: 23. Flags: check.

```text
CS F351 Theory of Computation
Determinism in Pushdown Automaton
Instructor: Shashank Gupta
Associate Professor and Applied AI faculty, APPCAIR
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part17.md:1: A pushdown automaton (PDA) may have several moves to choose from, and it accepts if any sequence of choices accepts. That is easy to define but hard to run on a real computer, which would have to...

Best unmarked candidates:

- part17.md:337 (0.02, Questions on Determinism): These questions check machines for determinism, design and trace DPDAs, and place languages in the hierarchy.
- part17.md:257 (0.02, The Finished Machine and Its Runs): Check determinism state by state:

### L21-2: Points to be Covered…

Preview: [../../web-content/slides/L21-2.webp](../../web-content/slides/L21-2.webp). Content words: 12.

```text
Points to be Covered…
Deterministic PDA (DPDA)
Deterministic Context Free Languages (DCFL)
Computing Power of NPDA and DPDA
2
```

Mapped to:

- part17.md:5: Slide L21-2 lists the plan: deterministic PDAs (DPDAs), deterministic context-free languages (DCFLs), and the computing power of nondeterministic PDAs (NPDAs) and DPDAs.

Best unmarked candidates:

- part17.md:130 (0.09, Deterministic Context-Free Languages): Some context-free languages have a deterministic machine and some do not. The ones that do get their own name.
- part17.md:132 (0.09, Deterministic Context-Free Languages): Slide L21-13 writes: The class of languages accepted by DPDAs are known as Deterministic Context-Free Languages (or...

### L21-3: Deterministic Pushdown Automata (DPDA)

Preview: [../../web-content/slides/L21-3.webp](../../web-content/slides/L21-3.webp). Content words: 27.

```text
Deterministic Pushdown Automata (DPDA)
It is a PDA with the extra property that
For each state in the PDA, and for any combination of a current input symbol and a
current stack symbol, there is at most one transition defined.
In other words, there is at most one legal sequence of transitions that can be
followed for any input.
This does not preclude ∈-transitions, as long as there is never a
conflict between following the ∈-transition or some other transition.
3
```

Mapped to:

- part17.md:9: A PDA in one state, with one input symbol to read and one symbol on top of its stack, may have several moves. A deterministic machine is one where this never happens: in every situation the next...

Best unmarked candidates:

- part17.md:138 (0.07, Why DPDAs Matter): Slide L21-14 writes: Since, DPDAs are deterministic, they can be simulated efficiently. A program follows the one...
- part17.md:536 (0.06, Quick Revision: Determinism in PDAs): Term Also written as Defined at Card text :- :- :- :- deterministic PDA DPDA; DPDAs; deterministic pushdown...

### L21-4: Are the following automaton Deterministic?

Preview: [../../web-content/slides/L21-4.webp](../../web-content/slides/L21-4.webp). Content words: 3.

```text
Are the following automaton Deterministic?
∈ ∈
∈
∈ ∈
∈
4
```

Mapped to:

- part17.md:25: Slide L21-4 asks "Are the following automaton Deterministic?" about two machines. It marks the left one with a red cross and the right one with a green tick. Both read 0s and 1s, and both start...

Best unmarked candidates:

- part17.md:19 (0.10, The Deterministic PDA): This does not preclude ∈-transitions, as long as there is never a conflict between following the ∈-transition or...
- part17.md:23 (0.09, The Deterministic PDA): This is a different "deterministic" from the deterministic finite automaton (DFA) of page A. A DFA has no ε moves at...

### L21-5: Deterministic Pushdown Automata…

Preview: [../../web-content/slides/L21-5.webp](../../web-content/slides/L21-5.webp). Content words: 14. Flags: check.

```text
Deterministic Pushdown Automata…
A Deterministic Pushdown Automaton (in short
DPDA), M = (Q, Σ, Γ, δ, q0, F) is a PDA such that,
for all q ∈ Q, a ∈ Σ ∪ ∈ and X ∈ Γ,
δ(q, a, X) has atmost one element.
for all q ∈ Q, a ∈ Σ∪∈ and X ∈ Γ,
if δ(q, ∈, X) ≠ ∅ then δ(q, 𝑎, X) = ∅, ∀ a ∈ Σ
5 CS F351 Theory of Computation
```

Mapped to:

- part17.md:49: Slide L21-5 makes "at most one move" precise. A DPDA is a PDA M = (Q, , , , q 0, F) , the 6-tuple of part 13 , such that two conditions hold for every state q , every a and every X :

Best unmarked candidates:

- part17.md:132 (0.09, Deterministic Context-Free Languages): Slide L21-13 writes: The class of languages accepted by DPDAs are known as Deterministic Context-Free Languages (or...
- part17.md:23 (0.09, The Deterministic PDA): This is a different "deterministic" from the deterministic finite automaton (DFA) of page A. A DFA has no ε moves at...

### L21-6: Deterministic Pushdown Automata…

Preview: [../../web-content/slides/L21-6.webp](../../web-content/slides/L21-6.webp). Content words: 15.

```text
Deterministic Pushdown Automata…
For any state p, a ∈ A, and X ∈ Γ: at most one move of the
form (p, a, X) → (q, γ) or (p, ∈, X) → (q, γ) exist.
In addition, we need a right-end marker (let's
say "#") for the input.
6
```

Mapped to:

- part17.md:60: The next slide restates the two conditions as one rule and then adds something new, an end marker for the input. Slide L21-6 says the same in one line: for any state p , input symbol a and top...

Best unmarked candidates:

- part17.md:53 (0.09, The Formal Conditions): 1. (q, a, X) has at most one element. For one input symbol (or ε) and one top symbol there is at most one move. 2....
- part17.md:515 (0.09, Quick Revision: Determinism in PDAs): The definition - A DPDA has ==at most one== move in every situation; ε moves are allowed only when no ==input move==...

### L21-7: DPDA for 0^p 1^p, build step 1 of 6

Preview: [../../web-content/slides/L21-7.webp](../../web-content/slides/L21-7.webp). Content words: 3. Flags: needs eyes, check.

```text
Example of DPDA
DPDA for L = 0p1p | p ≥ 0}
∈∈
7
```

Mapped to:

- part17.md:66: The language 0 p1 p p 0 , as many 1s after as many 0s, needs a stack. It can be checked without any guessing, because the 0s come first and the 1s after. The slides build a DPDA for it, with the...

Best unmarked candidates:

- part17.md:82 (0.30, Example: A DPDA for 0^p 1^p): Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.
- part17.md:74 (0.28, Example: A DPDA for 0^p 1^p): Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for...

### L21-8: DPDA for 0^p 1^p, build step 2 of 6

Preview: [../../web-content/slides/L21-8.webp](../../web-content/slides/L21-8.webp). Content words: 2. Flags: needs eyes, check.

```text
Example…..
L = 0p1p | p ≥ 0}
∈∈
8
```

Mapped to:

- part17.md:72: Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for the rest.

Best unmarked candidates:

- part17.md:82 (0.27, Example: A DPDA for 0^p 1^p): Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.
- part17.md:68 (0.25, Example: A DPDA for 0^p 1^p): The language 0 p1 p p 0 , as many 1s after as many 0s, needs a stack. It can be checked without any guessing,...

### L21-9: DPDA for 0^p 1^p, build step 3 of 6

Preview: [../../web-content/slides/L21-9.webp](../../web-content/slides/L21-9.webp). Content words: 2. Flags: needs eyes, check.

```text
Example…..
L = 0p1p | p ≥ 0}
∈∈
∈
9
```

Mapped to:

- part17.md:76: Slide L21-9 adds the edge 1, 0 from q 0 to q 1 : the first 1 pops one 0. Once in q 1 no more 0s are accepted, because q 1 has no move for 0.

Best unmarked candidates:

- part17.md:82 (0.27, Example: A DPDA for 0^p 1^p): Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.
- part17.md:74 (0.26, Example: A DPDA for 0^p 1^p): Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for...

### L21-10: DPDA for 0^p 1^p, build step 4 of 6

Preview: [../../web-content/slides/L21-10.webp](../../web-content/slides/L21-10.webp). Content words: 3. Flags: needs eyes, check.

```text
Example…..
L = 0p1p | p ≥ 0}
∈
∈∈
∈
10
```

Mapped to:

- part17.md:80: Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.

Best unmarked candidates:

- part17.md:74 (0.25, Example: A DPDA for 0^p 1^p): Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for...
- part17.md:68 (0.24, Example: A DPDA for 0^p 1^p): The language 0 p1 p p 0 , as many 1s after as many 0s, needs a stack. It can be checked without any guessing,...

### L21-11: DPDA for 0^p 1^p, build step 5 of 6

Preview: [../../web-content/slides/L21-11.webp](../../web-content/slides/L21-11.webp). Content words: 3. Flags: needs eyes, check.

```text
Example…..
L = 0p1p | p ≥ 0}
∈
∈∈
∈
11
```

Mapped to:

- part17.md:84: Slide L21-11 adds the edge , z 0 z 0 from q 1 to the accepting state A : when the marker is read and only z 0 is left, the 0s and 1s matched.

Best unmarked candidates:

- part17.md:82 (0.27, Example: A DPDA for 0^p 1^p): Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.
- part17.md:74 (0.25, Example: A DPDA for 0^p 1^p): Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for...

### L21-12: DPDA for 0^p 1^p, build step 6 of 6

Preview: [../../web-content/slides/L21-12.webp](../../web-content/slides/L21-12.webp). Content words: 3. Flags: needs eyes.

```text
Example…..
L = 0p1p | p ≥ 0}
∈
∈∈
∈
12
```

Mapped to:

- part17.md:88: One edge is still missing: the one for the empty string, which has no 1 to lead into q 1 . Slide L21-12 adds it, , z 0 z 0 from q 0 to A , for p = 0 : the empty string, written as alone. draws the...

Best unmarked candidates:

- part17.md:82 (0.27, Example: A DPDA for 0^p 1^p): Slide L21-10 adds the loop 1, 0 on q 1 : each further 1 pops one more 0.
- part17.md:74 (0.25, Example: A DPDA for 0^p 1^p): Slide L21-8 adds the two loops on q 0 that push one 0 for each 0 read: 0, z 0 0z 0 for the first 0 and 0, 0 00 for...

### L21-13: Deterministic Context Free Languages

Preview: [../../web-content/slides/L21-13.webp](../../web-content/slides/L21-13.webp). Content words: 17.

```text
Deterministic Context Free Languages
The class of languages accepted by DPDAs are known as
Deterministic Context-Free Languages (or in short, DCFLs).
A language L is said to be deterministic context-free language if ∃ a DPDA
M s.t. L = L(M)
L = {0p1p | p ≥ 0} is a DCFL.
13
CS F351 Theory of Computation
```

Mapped to:

- part17.md:128: Some context-free languages have a deterministic machine and some do not. The ones that do get their own name.

Best unmarked candidates:

- part17.md:138 (0.27, Why DPDAs Matter): Slide L21-14 writes: Since, DPDAs are deterministic, they can be simulated efficiently. A program follows the one...
- part17.md:213 (0.25, The Palindrome NPDA): Slide L21-17 states the consequence: Not all context-free languages have a DPDA. Its example is the language of...

### L21-14: Why DPDAs are Required?

Preview: [../../web-content/slides/L21-14.webp](../../web-content/slides/L21-14.webp). Content words: 14.

```text
Why DPDAs are Required?
Since, DPDAs are deterministic, they can be
simulated efficiently.
If we can find a DPDA for a CFL, then we can
recognize the strings in that language efficiently.
Can we guarantee that we can always find a DPDA for a CFL?
14
```

Mapped to:

- part17.md:134: A nondeterministic PDA may branch at every step, and a program that imitates it has to follow every branch, which can take exponential time. A DPDA has one branch.

Best unmarked candidates:

- part17.md:7 (0.05, ): Slide L21-2 lists the plan: deterministic PDAs (DPDAs), deterministic context-free languages (DCFLs), and the...
- part17.md:536 (0.05, Quick Revision: Determinism in PDAs): Term Also written as Defined at Card text :- :- :- :- deterministic PDA DPDA; DPDAs; deterministic pushdown...

### L21-15: Power of Non-Determinism

Preview: [../../web-content/slides/L21-15.webp](../../web-content/slides/L21-15.webp). Content words: 27.

```text
Power of Non-Determinism
When dealing with finite automata, there is no
difference in the power of NFAs and DFAs.
However, when dealing with PDAs, there are CFLs that can be
recognized by NPDAs that cannot be recognized by DPDAs.
Simple example: The language of palindromes.
How do we know when we have read half of the string?
Hence, NPDAs are more powerful than DPDAs.
15
```

Mapped to:

- part17.md:140: For finite automata the answer would be yes: page A's subset construction turns every nondeterministic finite automaton (NFA) into a DFA for the same language. Slide L21-15 writes: When dealing...

Best unmarked candidates:

- part17.md:530 (0.18, Quick Revision: Determinism in PDAs): The classes - DCFLs are the languages of ==DPDAs==; 0 p1 p is a DCFL. DCFL - NFAs and DFAs have equal power;...
- part17.md:339 (0.09, Questions on Determinism): Is the palindrome NPDA deterministic? For the palindrome NPDA of L21-16, find one violation of each of the two...

### L21-16: Recap…

Preview: [../../web-content/slides/L21-16.webp](../../web-content/slides/L21-16.webp). Content words: 11. Flags: check.

```text
Recap…
Design the NPDA for the following language
L = {x | x ∈ {a,b}* and x = reverse(x)}
∈
∈
∈∈ ∈ ∈∈ ∈
∈∈
∈∈
16 CS F351 Theory of Computation
```

Mapped to:

- part17.md:146: Slide L21-16 , headed "Recap", designs the NPDA for L = x x a, b and x = reverse(x) . It draws the machine beside an input tape holding abbba and an empty stack with z 0 at the bottom. redraws the...
- part17.md:335: These questions check machines for determinism, design and trace DPDAs, and place languages in the hierarchy.

Best unmarked candidates:

- part17.md:132 (0.02, Deterministic Context-Free Languages): Slide L21-13 writes: The class of languages accepted by DPDAs are known as Deterministic Context-Free Languages (or...
- part17.md:319 (0.02, The Hierarchy So Far): Class Example on the slide Why it is in this ring and not the one inside :- :- :- regular languages 0 x1 y x, y 0...

### L21-17: Important Points to Remember

Preview: [../../web-content/slides/L21-17.webp](../../web-content/slides/L21-17.webp). Content words: 26.

```text
Important Points to Remember
Not all context-free languages have a DPDA.
An example is the language PALINDROMES, consisting of all strings that are
palindromes.
Intuitively this is because the automaton inherently requires the
use of non-determinism to guess the middle position of a string.
17 CS F351 Theory of Computation
```

Mapped to:

- part17.md:211: Slide L21-17 states the consequence: Not all context-free languages have a DPDA. Its example is the language of palindromes. Intuitively this is because the automaton inherently requires the use...

Best unmarked candidates:

- part17.md:191 (0.05, The Palindrome NPDA): Now abab , which is not a palindrome. To reject, every branch must fail. The branches differ only in where they...
- part17.md:144 (0.05, The Power of Nondeterminism): The slide's example is the language of palindromes, strings that read the same forwards and backwards, such as abba...

### L21-18: More Examples

Preview: [../../web-content/slides/L21-18.webp](../../web-content/slides/L21-18.webp). Content words: 20. Flags: check.

```text
More Examples
Consider the following CFL's:
L1 = 0n1m | n, m ≥ 1, n ≠ m
For the above CFL
Can we design a deterministic PDA assuming that end of input string is #.
18
CS F351 Theory of Computation
```

Mapped to:

- part17.md:215: Some languages look as though they need a guess but do not. 0 n1 m n, m 1, n m asks for unequal counts, and a deterministic machine can tell which count is larger by matching them off.

Best unmarked candidates:

- part17.md:223 (0.12, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.11, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-19: Example...

Preview: [../../web-content/slides/L21-19.webp](../../web-content/slides/L21-19.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈∈
19
CS F351 Theory of Computation
```

Mapped to:

- part17.md:221: Slide L21-19 starts with q 0 q 1 : , z 0 .

Best unmarked candidates:

- part17.md:231 (0.16, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.
- part17.md:239 (0.15, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-23 adds q 3 q 4 on , z 0 : when only z 0 is left, pop it and accept in q 4 .

### L21-20: Example...

Preview: [../../web-content/slides/L21-20.webp](../../web-content/slides/L21-20.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈∈
20
CS F351 Theory of Computation
```

Mapped to:

- part17.md:225: Slide L21-20 adds the loops on q 1 that push the 0s: 0, z 0 0z 0 and 0, 0 00 .

Best unmarked candidates:

- part17.md:223 (0.17, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.16, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-21: Example...

Preview: [../../web-content/slides/L21-21.webp](../../web-content/slides/L21-21.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈
∈∈ ∈
21
CS F351 Theory of Computation
```

Mapped to:

- part17.md:229: Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

Best unmarked candidates:

- part17.md:223 (0.17, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:239 (0.14, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-23 adds q 3 q 4 on , z 0 : when only z 0 is left, pop it and accept in q 4 .

### L21-22: Example…

Preview: [../../web-content/slides/L21-22.webp](../../web-content/slides/L21-22.webp). Content words: 8. Flags: check.

```text
Example…
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈
∈∈ ∈
∈
∈ ∈
22 CS F351 Theory of Computation
```

Mapped to:

- part17.md:233: Slide L21-22 handles more 0s than 1s. If comes while 0s are left, q 2 q 3 on , 0 , and q 3 pops the remaining 0s by the loop , 0 .

Best unmarked candidates:

- part17.md:223 (0.18, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.16, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-23: Example...

Preview: [../../web-content/slides/L21-23.webp](../../web-content/slides/L21-23.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈
∈∈ ∈
∈
∈ ∈
∈ ∈
23
CS F351 Theory of Computation
```

Mapped to:

- part17.md:237: Slide L21-23 adds q 3 q 4 on , z 0 : when only z 0 is left, pop it and accept in q 4 .

Best unmarked candidates:

- part17.md:223 (0.17, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.16, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-24: Example...

Preview: [../../web-content/slides/L21-24.webp](../../web-content/slides/L21-24.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈
∈∈ ∈
∈
∈ ∈
∈ ∈
24 CS F351 Theory of Computation
```

Mapped to:

- part17.md:241: Slide L21-24 handles more 1s than 0s. If a 1 comes when only z 0 is left, q 2 q 5 on 1, z 0 z 0 , and q 5 reads the remaining 1s by the loop 1, z 0 z 0 .

Best unmarked candidates:

- part17.md:223 (0.17, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.15, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-25: Example...

Preview: [../../web-content/slides/L21-25.webp](../../web-content/slides/L21-25.webp). Content words: 8. Flags: check.

```text
Example...
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈
25 CS F351 Theory of Computation
```

Mapped to:

- part17.md:245: The machine still needs a way to accept when the extra 1s end. Slide L21-25 adds the last edge, q 5 q 6 on , z 0 , and marks q 4 and q 6 as accepting. draws the finished machine.

Best unmarked candidates:

- part17.md:223 (0.17, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-19 starts with q 0 q 1 : , z 0 .
- part17.md:231 (0.16, Example: A DPDA for 0^n 1^m with n ≠ m): Slide L21-21 adds q 1 q 2 on 1, 0 and the loop 1, 0 on q 2 : each 1 pops one 0.

### L21-26: Chomsky Hierarchy of Languages Discussed So Far….

Preview: [../../web-content/slides/L21-26.webp](../../web-content/slides/L21-26.webp). Content words: 6.

```text
Chomsky Hierarchy of Languages Discussed So Far….
26
```

Mapped to:

- part17.md:315: Three classes of languages have now appeared, each inside the next. Slide L21-26 , headed "Chomsky Hierarchy of Languages Discussed So Far", draws them as nested circles, with one example in each...

Best unmarked candidates:

- part17.md:476 (0.04, Questions on Determinism): Where does each language sit? Place each language in the hierarchy of L21-26 (regular, DCFL but not regular, CFL but...
- part17.md:337 (0.03, Questions on Determinism): These questions check machines for determinism, design and trace DPDAs, and place languages in the hierarchy.

### L22-1: Non-Context-Free Languages

Preview: [../../web-content/slides/L22-1.webp](../../web-content/slides/L22-1.webp). Content words: 19. Flags: check.

```text
Non-Context-Free Languages
Shashank Gupta
Associate Professor
Disruptive Technologies Lab
Department of Computer Science & Information Systems
Profile Web Page Link
```

Mapped to:

- part18.md:1: A pushdown automaton can match the 0s and 1s of 0 n1 n , but it has only one stack. Can it match three counts, as in a nb nc n ? This chapter gives the tool for proving that it cannot: the pumping...

Best unmarked candidates:

- part18.md:436 (0.22, Quick Revision: Non-Context-Free...): Using the lemma - You choose the ==string==; you must handle ==every decomposition==. Method - In a pb pc p , vxy...
- part18.md:428 (0.21, Quick Revision: Non-Context-Free...): The lemma - Every long string of a CFL can be written uvxyz with == vxy p ==, == vy > 0 == and uv ixy iz L for...

### L22-2: Outline

Preview: [../../web-content/slides/L22-2.webp](../../web-content/slides/L22-2.webp). Content words: 15. Flags: skipped.

```text
Outline
Recap of Pumping Lemma for Regular Languages
Pumping Lemma for CFLs
Statement and Proof
Examples of Non-CFLs
2 CS F351 Theory of Computation
```

Skipped: outline (agenda) slide; its items are the headings of this chapter
Mapped to: nothing yet.

Best unmarked candidates:

- part18.md:25 (0.16, The Pumping Lemma for CFLs): Read each condition in words:
- part18.md:17 (0.11, The Pumping Lemma for CFLs): The pumping lemma for context-free languages Let L be a context-free language. Then there is an integer p > 0 such...

### L22-3: Recap…

Preview: [../../web-content/slides/L22-3.webp](../../web-content/slides/L22-3.webp). Content words: 32.

```text
Recap…
Recall the pumping lemma for regular languages.
Generally utilized to prove certain languages are non-
regular
For CFL's the situation is slightly the same.
We have to always find two pieces of any sufficiently long
string to "pump" in pairs.
That is: if we repeat each of the two pieces the same number
of times, we get another string in the language.
3 CS F351 Theory of Computation
```

Mapped to:

- part18.md:5: To show a language is not regular, page A used a property that every regular language has, and showed the language lacks it. The same plan works for context-free languages, with a different property.

Best unmarked candidates:

- part18.md:27 (0.08, The Pumping Lemma for CFLs): - p is the pumping constant : strings at least this long can be pumped. - vxy p : the part that contains both pieces...
- part18.md:428 (0.06, Quick Revision: Non-Context-Free...): The lemma - Every long string of a CFL can be written uvxyz with == vxy p ==, == vy > 0 == and uv ixy iz L for...

### L22-4: Theorem of Pumping Lemma for CFLs

Preview: [../../web-content/slides/L22-4.webp](../../web-content/slides/L22-4.webp). Content words: 21. Flags: check.

```text
Theorem of Pumping Lemma for CFLs
Let L be a CNF Context-Free Language.
Then, there exists an integer p > 0, s.t. for all w ∈ L of
length ≥ p, there exists a partition of w = uvxyz s.t.
|vxy| ≤ p,
|vy| > 0, and
∀i ≥ 0, uvixyiz ∈ L.
4 CS F351 Theory of Computation
```

Mapped to:

- part18.md:13: Here is the property every context-free language has. Slide 4 states it for a CFL given by a grammar in Chomsky normal form (CNF), as defined in part 11 . The slide's words "a CNF context-free...

Best unmarked candidates:

- part18.md:9 (0.15, From the Regular Pumping Lemma to...): Slide 3 recalls the pumping lemma for regular languages , generally used to prove that certain languages are not...
- part18.md:7 (0.13, From the Regular Pumping Lemma to...): To show a language is not regular, page A used a property that every regular language has, and showed the language...

### L22-5: Proof Idea

Preview: [../../web-content/slides/L22-5.webp](../../web-content/slides/L22-5.webp). Content words: 18. Flags: check.

```text
Proof Idea
Let L be a CFL and G = (V, Σ, P, S) be a CNF
CFG such that L = L(G).
Let w be a string in L
Consider a smallest parse tree of w with respect
to G (say TG,w).
5 CS F351 Theory of Computation
```

Mapped to:

- part18.md:44: The proof turns a long string into a tall parse tree, finds a variable that repeats on one path, and uses that repetition to pump.

Best unmarked candidates:

- part18.md:17 (0.05, The Pumping Lemma for CFLs): The pumping lemma for context-free languages Let L be a context-free language. Then there is an integer p > 0 such...
- part18.md:348 (0.05, Practice Problems from the Slides): Equal numbers of a, b and c Let L = w a, b, c w has equally many a's, b's and c's . Show that L is not context free...

### L22-6: Proof Idea…

Preview: [../../web-content/slides/L22-6.webp](../../web-content/slides/L22-6.webp). Content words: 25. Flags: check.

```text
Proof Idea…
Let d be the maximum degree of a node in TG,w
If the height of the tree is h, then |w| ≤ dh
Assume |w| ≥ d |V |+1, then height of TG,w is at least |V | + 1 (no. of nodes is at least |V | + 2) and there
exists a path in TG,w from root to a leaf on which it has at least |V | + 1 variables. (since, the last node
is a terminal or an epsilon)
6
CS F351 Theory of Computation
```

Mapped to:

- part18.md:50: A long string needs a tall tree. Slide 6 : let d be the maximum degree of a node, the largest number of children any node has. In CNF d = 2 . The height h of a tree is the number of edges on its...

Best unmarked candidates:

- part18.md:90 (0.08, Why the Lemma Holds): Observation 1: vxy p ( Slide 12 ). The upper R was taken among the lowest V + 1 variables of the path. So the path...
- part18.md:122 (0.06, The Pumping Constant): p = d V + 1

### L22-7: Proof Idea...

Preview: [../../web-content/slides/L22-7.webp](../../web-content/slides/L22-7.webp). Content words: 26. Flags: check.

```text
Proof Idea...
Consider the lowest |V | + 1 variables on that path. By pigeonhole principle (PHP), there
exists a variable R which appears twice on that portion of the path in the last |V | + 2
nodes
Since the last node is a terminal or epsilon so, we have |V | + 1 variables and we have |V | + 2 nodes, hence as
per PHP, there are atleast two nodes labelled with the same variable.
7
CS F351 Theory of Computation
```

Mapped to:

- part18.md:56: A variable repeats. Slide 7 : look at the lowest V + 1 variables on that path. There are only V different variables, so by the pigeonhole principle two of these nodes carry the same variable. The...

Best unmarked candidates:

- part18.md:64 (0.57, Why the Lemma Holds): l22-repeated-r A parse tree with a long path from the root S , on which the variable R appears twice (Slides 7 to...
- part18.md:62 (0.54, Why the Lemma Holds): shows the two R nodes on the long path, as Slides 7 to 9 draw them.

### L22-8: Creation of Subtrees

Preview: [../../web-content/slides/L22-8.webp](../../web-content/slides/L22-8.webp). Content words: 11. Flags: check.

```text
Creation of Subtrees
We now create a subtree rooted at upper R and lower R
8 CS F351 Theory of Computation
```

Mapped to:

- part18.md:60: shows the two R nodes on the long path, as Slides 7 to 9 draw them.

Best unmarked candidates:

- part18.md:76 (0.08, Why the Lemma Holds): The cut. Slide 10 and Slide 11 cut w into five parts by these subtrees. P 1 generates the string x , the leaves...
- part18.md:94 (0.07, Why the Lemma Holds): Observation 2: vy > 0 ( Slide 13 ): v and y are not both empty. The slide argues that R vRy , and if vy were empty...

### L22-9: Creation of Subtrees…

Preview: [../../web-content/slides/L22-9.webp](../../web-content/slides/L22-9.webp). Content words: 11. Flags: check.

```text
Creation of Subtrees…
We now create a subtree rooted at upper R and lower R
9
CS F351 Theory of Computation
```

Mapped to:

- part18.md:60: shows the two R nodes on the long path, as Slides 7 to 9 draw them.

Best unmarked candidates:

- part18.md:76 (0.08, Why the Lemma Holds): The cut. Slide 10 and Slide 11 cut w into five parts by these subtrees. P 1 generates the string x , the leaves...
- part18.md:94 (0.07, Why the Lemma Holds): Observation 2: vy > 0 ( Slide 13 ): v and y are not both empty. The slide argues that R vRy , and if vy were empty...

### L22-10: Partitioning of Leaf nodes

Preview: [../../web-content/slides/L22-10.webp](../../web-content/slides/L22-10.webp). Content words: 14. Flags: check.

```text
Partitioning of Leaf nodes
We define a partition of w = uvxyz as illustrated in the figure
below.
10 CS F351 Theory of Computation
```

Mapped to:

- part18.md:74: The cut. Slide 10 and Slide 11 cut w into five parts by these subtrees. P 1 generates the string x , the leaves under the lower R . P 2 generates the string vxy : the leaves under the upper R are...

Best unmarked candidates:

- part18.md:80 (0.54, Why the Lemma Holds): l22-cut The cut w = uvxyz (Slides 10 and 11): x is the yield of P 1 , vxy the yield of P 2 , and u and z the leaves...
- part18.md:54 (0.05, Why the Lemma Holds): Turn this round. If w d V +1 , the tree cannot have height V or less, since then w d V < d V +1 . So its height is...

### L22-11: Proof...

Preview: [../../web-content/slides/L22-11.webp](../../web-content/slides/L22-11.webp). Content words: 24. Flags: check.

```text
Proof...
We define a partition of w = uvxyz as illustrated in the figure
below.
In the above parse tree for w, P1 is the subtree rooted at the bottom R and it generates the string x and P2 is the
subtree rooted at the top R and it generates the string vxy.
11
CS F351 Theory of Computation
```

Mapped to:

- part18.md:78: l22-cut The cut w = uvxyz (Slides 10 and 11): x is the yield of P 1 , vxy the yield of P 2 , and u and z the leaves left and right of P 2 .

Best unmarked candidates:

- part18.md:76 (0.61, Why the Lemma Holds): The cut. Slide 10 and Slide 11 cut w into five parts by these subtrees. P 1 generates the string x , the leaves...
- part18.md:72 (0.59, Why the Lemma Holds): Slide 8 and Slide 9 create a subtree rooted at the upper R and one rooted at the lower R . As Slide 11 does, call...

### L22-12: Few Observations

Preview: [../../web-content/slides/L22-12.webp](../../web-content/slides/L22-12.webp). Content words: 12. Flags: check.

```text
Few Observations
Observation 1: Since height of P2 is at most |V | + 1, therefore |vxy| ≤ d |V |+1
12
CS F351 Theory of Computation
```

Mapped to:

- part18.md:88: Observation 1: vxy p ( Slide 12 ). The upper R was taken among the lowest V + 1 variables of the path. So the path inside P 2 from the upper R down has at most V + 1 variables and one leaf, and...

Best unmarked candidates:

- part18.md:116 (0.12, Why the Lemma Holds): With Observations 1 and 2 this proves the lemma, with p = d V +1 .
- part18.md:122 (0.08, The Pumping Constant): p = d V + 1

### L22-13: Few Observations...

Preview: [../../web-content/slides/L22-13.webp](../../web-content/slides/L22-13.webp). Content words: 21. Flags: check.

```text
Few Observations...
Observation 2: |vy| > 0. (Both v and y cannot be null simultaneously.)
S ➔ uvxyz
R → vxy
R → vRy
Suppose |vy| = 0
R → R (which is not possible since the grammar is in CNF form)
Hence, |vy| > 0
13
CS F351 Theory of Computation
```

Mapped to:

- part18.md:92: Observation 2: vy > 0 ( Slide 13 ): v and y are not both empty. The slide argues that R vRy , and if vy were empty this would be R R , "which is not possible since the grammar is in CNF". That...

Best unmarked candidates:

- part18.md:116 (0.06, Why the Lemma Holds): With Observations 1 and 2 this proves the lemma, with p = d V +1 .
- part18.md:443 (0.05, Quick Revision: Non-Context-Free...): Term Also written as Defined at Card text :- :- :- :- pumping lemma for context-free languages pumping lemma for...

### L22-14: Few More Observations...

Preview: [../../web-content/slides/L22-14.webp](../../web-content/slides/L22-14.webp). Content words: 35. Flags: check.

```text
Few More Observations...
There are two internal nodes in a parse tree labelled with the same
variable say R, and say P1 and P2 are the subtrees rooted at these
two nodes respectively.
If we replace P1 with P2 or vice versa then we will still get a parse
tree for some string in the language of the grammar (essentially the
string formed by concatenating the leaves from left to right).
14 CS F351 Theory of Computation
```

Mapped to:

- part18.md:96: Observation 3: pumping ( Slide 14 ). P 1 and P 2 are both rooted at R . So we can put either in the place of the other and still have a parse tree of the grammar. It is a tree for the string read...

Best unmarked candidates:

- part18.md:72 (0.04, Why the Lemma Holds): Slide 8 and Slide 9 create a subtree rooted at the upper R and one rooted at the lower R . As Slide 11 does, call...
- part18.md:116 (0.04, Why the Lemma Holds): With Observations 1 and 2 this proves the lemma, with p = d V +1 .

### L22-15: Few Observations……

Preview: [../../web-content/slides/L22-15.webp](../../web-content/slides/L22-15.webp). Content words: 18. Flags: check.

```text
Few Observations……
By the previous observation, if we replace P2 with P1 we get the parse tree
of the string (w = uv0xy0z = uxz) and hence this string is in L.
15
CS F351 Theory of Computation
```

Mapped to:

- part18.md:100: shows the swaps of Slide 15 to Slide 17 .

Best unmarked candidates:

- part18.md:98 (0.06, Why the Lemma Holds): Observation 3: pumping ( Slide 14 ). P 1 and P 2 are both rooted at R . So we can put either in the place of the...
- part18.md:443 (0.04, Quick Revision: Non-Context-Free...): Term Also written as Defined at Card text :- :- :- :- pumping lemma for context-free languages pumping lemma for...

### L22-16: Few Observations…

Preview: [../../web-content/slides/L22-16.webp](../../web-content/slides/L22-16.webp). Content words: 17. Flags: check.

```text
Few Observations…
Similarly, if we replace the P1 with P2 we get the parse tree of the
string w = uv2xy2z and hence, this string is in L.
16 CS F351 Theory of Computation
```

Mapped to:

- part18.md:100: shows the swaps of Slide 15 to Slide 17 .

Best unmarked candidates:

- part18.md:98 (0.06, Why the Lemma Holds): Observation 3: pumping ( Slide 14 ). P 1 and P 2 are both rooted at R . So we can put either in the place of the...
- part18.md:443 (0.04, Quick Revision: Non-Context-Free...): Term Also written as Defined at Card text :- :- :- :- pumping lemma for context-free languages pumping lemma for...

### L22-17: Few Observations…

Preview: [../../web-content/slides/L22-17.webp](../../web-content/slides/L22-17.webp). Content words: 20. Flags: check.

```text
Few Observations…
Once again if we replace the P1 with P2 in the previous parse tree we get the parse
tree of the string w = uv3xy3z and hence this string is in L as well.
17
CS F351 Theory of Computation
```

Mapped to:

- part18.md:100: shows the swaps of Slide 15 to Slide 17 .

Best unmarked candidates:

- part18.md:98 (0.06, Why the Lemma Holds): Observation 3: pumping ( Slide 14 ). P 1 and P 2 are both rooted at R . So we can put either in the place of the...
- part18.md:443 (0.04, Quick Revision: Non-Context-Free...): Term Also written as Defined at Card text :- :- :- :- pumping lemma for context-free languages pumping lemma for...

### L22-18: Revisit Theorem

Preview: [../../web-content/slides/L22-18.webp](../../web-content/slides/L22-18.webp). Content words: 44.

```text
Revisit Theorem
Let L be a context-free language.
Then there exists an integer p > 0, such that for all w ∈ L of length at least p, there exists a partition of w
= uvxyz such that
|vxy| ≤ p,
|vy| > 0, and
for all i ≥ 0, uvixyiz ∈ L.
The choice of p for a CFL L is solely dependent on the CFG that we choose for L.
Recall that p = d|V |+1.
Here, d is the maximum number of symbols in the right hand side of a substitution rule in the CFG and V is
of course the variable set of the CFG.
Hence, a different grammar for the same language might give a different p
18 CS F351 Theory of Computation
```

Mapped to:

- part18.md:118: The proof gives a definite value of p , and that value depends on the grammar used. Slide 18 revisits the theorem for any context-free language. It adds that the choice of p for a CFL L depends...

Best unmarked candidates:

- part18.md:32 (0.54, The Pumping Lemma for CFLs): Slide 18 states the same theorem for any CFL and adds where p comes from; that comes after the proof.
- part18.md:17 (0.15, The Pumping Lemma for CFLs): The pumping lemma for context-free languages Let L be a context-free language. Then there is an integer p > 0 such...

### L22-19: How to prove that languages are Non-CFL ?

Preview: [../../web-content/slides/L22-19.webp](../../web-content/slides/L22-19.webp). Content words: 24.

```text
How to prove that languages are Non-CFL ?
Assume L is a CFL
There exists a pumping constant p for L.
Pick a w ∈ L with |w| ≥ p
Look at all decompositions of w into uvxyz s.t.
|vy| ≥ 1
|vxy| ≤ p
Find at least one value of i s.t. uvixyiz does not belong to L.
19 CS F351 Theory of Computation
```

Mapped to:

- part18.md:154: The lemma says what every CFL does. To show a language is not context free, show that it fails the lemma. Find a long string for which every allowed way of cutting it breaks when pumped.

Best unmarked candidates:

- part18.md:210 (0.14, Example: $ww$): Given. s = 0 p1 p0 p1 p ; any decomposition with vxy p and k = vy 1 ; t = uxz has length 4p - k .
- part18.md:208 (0.12, Example: $ww$): Slide 23 chooses s = 0 p1 p0 p1 p E , the string 0 p1 p written twice, of length 4p . It then says "there are u, v,...

### L22-20: Example

Preview: [../../web-content/slides/L22-20.webp](../../web-content/slides/L22-20.webp). Content words: 6. Flags: check.

```text
Example
Show that L1 = anbncn | n ≥ 0 is not a CFL.
20
```

Mapped to:

- part18.md:171: A stack can compare two counts but not three. Slide 20 asks to show that L 1 = a nb nc n n 0 is not a CFL.

Best unmarked candidates:

- part18.md:185 (0.07, Example: $a^nb^nc^n$): l22-anbncn-windows The string a pb pc p with windows of length at most p for vxy : inside the a's, across a's and...
- part18.md:216 (0.06, Example: $ww$): shows the three positions.

### L22-21: Example

Preview: [../../web-content/slides/L22-21.webp](../../web-content/slides/L22-21.webp). Content words: 46. Flags: check.

```text
Example
Show that L1 = anbncn | n ≥ 0 is not a CFL.
Assume L1is a CFL. Hence, there exists a pumping constant p ≥ 0 for L1.
Choose w = apbpcp ≥ p
Given a partition w = uvxyz s.t. |vxy| ≤ p and |vy| ≥ 1
Choose i = 0 and let |vy| = k | k ≥ 1
Analyze the string uxz
Case 1: vxy contains only one symbol (say, vxy only consist of a's)
=> uv0xy0z = ap-k bp cp does not belong to L1
Case 2: vxy has 2 symbols (say, vxy consists of a's and b's only)
Same as above, uv0xy0z = ak1 bk2 cp where k1 + k2 < 2p Hence, uv0xy0z does not belong to L1.
Similarly, take value of i=2, => uv2xy2z has more no. of a's and b's than c's.
21
```

Mapped to:

- part18.md:175: Given. L 1 = a nb nc n n 0 , assumed context free with constant p ( Slide 21 writes p 0 ; the lemma gives p > 0 ).

Best unmarked candidates:

- part18.md:352 (0.52, Practice Problems from the Slides): Answer. L a b c = a nb nc n n 0 . CFLs are closed under intersection with a regular language ( part 16 ), so if L...
- part18.md:208 (0.11, Example: $ww$): Slide 23 chooses s = 0 p1 p0 p1 p E , the string 0 p1 p written twice, of length 4p . It then says "there are u, v,...

### L22-22: More Examples

Preview: [../../web-content/slides/L22-22.webp](../../web-content/slides/L22-22.webp). Content words: 5.

```text
More Examples
Show that E = {ww | w ∈ {0, 1}*} is not a CFL.
22
```

Mapped to:

- part18.md:202: A stack reads back in reverse order, so it can check ww R but not a string repeated in the same order. Slide 22 asks to show that E = ww w 0, 1 is not a CFL.

Best unmarked candidates:

- part18.md:216 (0.12, Example: $ww$): shows the three positions.
- part18.md:212 (0.09, Example: $ww$): Find. Why t E in each position of vxy .

### L22-23: More Examples…

Preview: [../../web-content/slides/L22-23.webp](../../web-content/slides/L22-23.webp). Content words: 45. Flags: check.

```text
More Examples…
Show that E = {ww | w ∈ {0, 1}*} is not a CFL.
Given p ≥ 0
Choose w = 0p1p0p1p ∈ E.
Since |w| > p, there are u, v, w, x, y such that z = uvxyz, |vxy| ≤ p, |vy| > 0 and
uvixyiz ∈ E for all i ≥ 0. let |vy| = k | k ≥ 1
Case 1: vxy consists of only 1 symbol. Assume, vxy is contained in the first block of 0's.
Choose i = 0, uv0xy0z = 0p-k1p0p1p does not belong to E since k ≥ 1
Case 2: vxy consists of 2 symbols. Let vxy contain 0's and 1's from the first two blocks.
Choose i = 2, uv2xy2z = 0k11k20p1p does not belong to E since k1 + k2 > 2p
Case 3: Suppose vxy straddles the middle. Then uv0xy0z must be of the form 0p1i0j1p , where either i
or j is not p. Thus, uv0xy0z does not belong to E.
23 CS F351 Theory of Computation
```

Mapped to:

- part18.md:206: Slide 23 chooses s = 0 p1 p0 p1 p E , the string 0 p1 p written twice, of length 4p . It then says "there are u, v, w, x, y such that z = uvxyz "; that is a typo for "there are u, v, x, y, z such...

Best unmarked candidates:

- part18.md:193 (0.10, Example: $a^nb^nc^n$): 1. Case 1: vxy lies in one block , say the a's (the slide's case 1). Then uxz = a p-k b pc p : fewer a's than b's,...
- part18.md:204 (0.09, Example: $ww$): A stack reads back in reverse order, so it can check ww R but not a string repeated in the same order. Slide 22 asks...

### L22-24: More Examples……..

Preview: [../../web-content/slides/L22-24.webp](../../web-content/slides/L22-24.webp). Content words: 24. Flags: check.

```text
More Examples……..
Show that L2 = aibjck | i ≤ j ≤ k.
Assume L2is a CFL. Hence, there exists a pumping constant p for L2.
Choose w = apbpcp
Look at all decompositions into uvxyz
Case 1: v and y are only in a's.
Take i = 2 => uv2xy2z has more a's than b's or c's.
Case 2: v and y are only in b's.
Take i = 2 => uv2xy2z has more b's than c's.
Case 3: v and y are only in c's.
Take i = 0 => uv0xy0z has more b's than c's.
Case 4: v and y only have a's and b's.
Take i = 2 => uv2xy2z has more a's or b's than c's.
Case 5: v and y only have b's and c's.
Take i = 0 => uv0xy0z has fewer b's or c's than a's.
Hence, L2 is not a CFL.
24
```

Mapped to:

- part18.md:234: Here the counts need not be equal, only ordered, so the right choice of i depends on the case. Slide 24 shows that L 2 = a ib jc k i j k is not a CFL (the slide's title leaves out "is not a CFL";...

Best unmarked candidates:

- part18.md:193 (0.14, Example: $a^nb^nc^n$): 1. Case 1: vxy lies in one block , say the a's (the slide's case 1). Then uxz = a p-k b pc p : fewer a's than b's,...
- part18.md:196 (0.10, Example: $a^nb^nc^n$): The slide adds that i = 2 also works: uv 2xy 2z has more a's or b's than c's. One more point that the slide skips....

### L22-25: Practice Problems

Preview: [../../web-content/slides/L22-25.webp](../../web-content/slides/L22-25.webp). Content words: 15. Flags: check.

```text
Practice Problems
Prove that the following languages are not context-free.
(a) L1 = {an bm cndm | n, m ≥ 0}
2
(b) L2 = {0 1 | n ≥ 0}
n n
(c) L3 = {0n | n is prime}
25
```

Mapped to:

- part18.md:262: Slide 25 gives three languages to prove not context free. Each is a question below; the exponent in (b) is n 2 , the slide's raised 2.

Best unmarked candidates:

- part18.md:436 (0.06, Quick Revision: Non-Context-Free...): Using the lemma - You choose the ==string==; you must handle ==every decomposition==. Method - In a pb pc p , vxy...
- part18.md:158 (0.05, How to Prove a Language Is Not...): Slide 19 gives the method, a proof by contradiction.

### L23-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L23-1.webp](../../web-content/slides/L23-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Closure properties of DCFLs
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part19.md:1: A deterministic pushdown automaton (DPDA) has at most one move in every situation, and the languages DPDAs accept are the deterministic context-free languages (DCFLs), defined in part 17 . Part 17...

Best unmarked candidates:

- part19.md:38 (0.02, Concatenation): Answer. L conc , the concatenation of the DCFLs 0 and 0L 1 L 2 , is not a DCFL , so DCFLs are not closed under...
- part19.md:27 (0.02, Concatenation): Find. Why L conc is not a DCFL.

### L23-2: Closure Properties of DCFL

Preview: [../../web-content/slides/L23-2.webp](../../web-content/slides/L23-2.webp). Content words: 11.

```text
Closure Properties of DCFL
DCFLs are not closed under intersection
operation and Kleene Star.
DCFLs are not closed under union operation
as well.
2
```

Mapped to:

- part19.md:7: Context-free languages are closed under union, concatenation and star ( part 16 ). For DCFLs, all three fail, because each of them can hide a choice that a deterministic machine has to make before...

Best unmarked candidates:

- part19.md:532 (0.22, Questions on DCFLs and Parsing): Is the class of DCFLs closed under union A classmate argues: " L 1 = a ib jc k i j and L 2 = a ib jc k j k are...
- part19.md:536 (0.17, Questions on DCFLs and Parsing): Answer. No. The union is context-free, but it is not a DCFL, so this pair is in fact a counterexample to closure...

### L23-3: DCFLs are not closed under Concatenation

Preview: [../../web-content/slides/L23-3.webp](../../web-content/slides/L23-3.webp). Content words: 28. Flags: check.

```text
DCFLs are not closed under Concatenation
L1={aibjck|i≠j} and L2={aibjck|j≠k}; both are DCFL and L3=0L1 ∪ L2 is DCFL, too.
L0=0* is DCFL (regular)
But Lconc=L0⋅L3=0*L3 is not DCFL.
Proof: Suppose that Lconc (which is the concatenation of two DCFLs) is DCFL.
If we intersect Lconc with the regular language 0a*b*c*, we should get a DCFL language:
Lconc∩{0a*b*c*} = 0L1 ∪ 0L2. (which is not a DCFL)
Hence, DCFLs are not closed under concatenation operation.
3 CS F351 Theory of Computation
```

Mapped to:

- part19.md:15: Slide 3 proves that DCFLs are not closed under concatenation with one careful example. It uses three DCFLs over 0, a, b, c :

Best unmarked candidates:

- part19.md:532 (0.15, Questions on DCFLs and Parsing): Is the class of DCFLs closed under union A classmate argues: " L 1 = a ib jc k i j and L 2 = a ib jc k j k are...
- part19.md:536 (0.14, Questions on DCFLs and Parsing): Answer. No. The union is context-free, but it is not a DCFL, so this pair is in fact a counterexample to closure...

### L23-4: Closure Properties of DCFL

Preview: [../../web-content/slides/L23-4.webp](../../web-content/slides/L23-4.webp). Content words: 13. Flags: check.

```text
Closure Properties of DCFL
DCFL are closed under complement operation.
How are we going to prove this?
4
CS F351 Theory of Computation
```

Mapped to:

- part19.md:48: For a deterministic finite automaton (DFA), complement is easy: swap accepting and non-accepting states. Slide 4 states that DCFL are closed under complement operation and asks how to prove it....

Best unmarked candidates:

- part19.md:38 (0.14, Concatenation): Answer. L conc , the concatenation of the DCFLs 0 and 0L 1 L 2 , is not a DCFL , so DCFLs are not closed under...
- part19.md:536 (0.14, Questions on DCFLs and Parsing): Answer. No. The union is context-free, but it is not a DCFL, so this pair is in fact a counterexample to closure...

### L23-5: DPDA for 0^p 1^p

Preview: [../../web-content/slides/L23-5.webp](../../web-content/slides/L23-5.webp). Content words: 5. Flags: check.

```text
Closure Properties of DCFL…….
DPDA for {apbp | p ≥ 0}
∈
∈∈
∈
5
```

Mapped to:

- part19.md:55: Slides 5 and 6 , which repeat each other, show a DPDA for 0 p1 p p 0 with end marker . (The slide title writes a pb p ; the machine reads 0s and 1s.) Its moves: S q 0 on " , z 0 "; loops on q 0 "...

Best unmarked candidates:

- part19.md:495 (0.65, Questions on DCFLs and Parsing): Complementing the DPDA for 0 p 1 p The DPDA of Slide 5 accepts 0 p1 p p 0 : S q 0 on " , z 0 "; loops on q 0 " 0, z...
- part19.md:19 (0.06, Concatenation): - L 1 = a ib jc k i j and L 2 = a ib jc k j k . Each is a DCFL: a DPDA compares the two counts it cares about and...

### L23-6: DPDA for 0^p 1^p

Preview: [../../web-content/slides/L23-6.webp](../../web-content/slides/L23-6.webp). Content words: 5. Flags: check.

```text
Closure Properties of DCFL...
DPDA for {apbp | p ≥ 0}
∈
∈∈
∈
6
```

Mapped to:

- part19.md:55: Slides 5 and 6 , which repeat each other, show a DPDA for 0 p1 p p 0 with end marker . (The slide title writes a pb p ; the machine reads 0s and 1s.) Its moves: S q 0 on " , z 0 "; loops on q 0 "...

Best unmarked candidates:

- part19.md:495 (0.15, Questions on DCFLs and Parsing): Complementing the DPDA for 0 p 1 p The DPDA of Slide 5 accepts 0 p1 p p 0 : S q 0 on " , z 0 "; loops on q 0 " 0, z...
- part19.md:19 (0.06, Concatenation): - L 1 = a ib jc k i j and L 2 = a ib jc k j k . Each is a DCFL: a DPDA compares the two counts it cares about and...

### L23-7: Deterministic CFL's are closed under complement

Preview: [../../web-content/slides/L23-7.webp](../../web-content/slides/L23-7.webp). Content words: 25.

```text
Deterministic CFL's are closed under complement
operation.
Let L be a language such that L# is accepted by the
deterministic PDA M.
We construct a deterministic PDA M` to accept (the complement of L)#, just
as we did in Finite Automata.
We say that a triple (q, a, A) is a dead end if there is no state
p and stack symbol string 𝝰 such that the configuration (q, a,
A) yields (p, 𝝰).
7
```

Mapped to:

- part19.md:61: The fix starts by naming the trouble spots. Let L be a language such that L is accepted by a DPDA M . The slide builds a DPDA M' that accepts L , just as we did in Finite Automata . The slide...

Best unmarked candidates:

- part19.md:50 (0.23, Closure under Complement): For a deterministic finite automaton (DFA), complement is easy: swap accepting and non-accepting states. Slide 4...
- part19.md:57 (0.16, Closure under Complement): Slides 5 and 6 , which repeat each other, show a DPDA for 0 p1 p p 0 with end marker . (The slide title writes a pb...

### L23-8: More Examples

Preview: [../../web-content/slides/L23-8.webp](../../web-content/slides/L23-8.webp). Content words: 23. Flags: check.

```text
More Examples
Consider the following CFL
L1 = 0n1m | n, m ≥ 1, n ≠ m
For the above CFL
Design a deterministic PDA assuming that end of input string is #. Complement the DPDA such the language
recognized by the resultant DPDA is the complement of language L1
8
CS F351 Theory of Computation
```

Mapped to:

- part19.md:75: Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA recognizes the complement of L 1 . The slide's language is missing its opening...
- part19.md:460: These questions use the complement construction, the two grammar rewrites, the lookahead machine and M 4 on new inputs.

Best unmarked candidates:

- part19.md:116 (0.08, Complementing the DPDA for 0^n 1^m...): l23-complement The complement of the DPDA for 0 n1 m with n m (L23-9 to L23-17), corrected: green moves lead the...
- part19.md:321 (0.08, Left Recursion): A A 1 A 2 A n 1 2 m, n > 0

### L23-9: Complementing the n != m DPDA, step 1 of 9

Preview: [../../web-content/slides/L23-9.webp](../../web-content/slides/L23-9.webp). Content words: 7. Flags: check.

```text
Example…
∈
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈
9 CS F351 Theory of Computation
```

Mapped to:

- part19.md:79: The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :

Best unmarked candidates:

- part19.md:77 (0.19, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...
- part19.md:116 (0.18, Complementing the DPDA for 0^n 1^m...): l23-complement The complement of the DPDA for 0 n1 m with n m (L23-9 to L23-17), corrected: green moves lead the...

### L23-10: Complementing the n != m DPDA, step 2 of 9

Preview: [../../web-content/slides/L23-10.webp](../../web-content/slides/L23-10.webp). Content words: 8. Flags: check.

```text
Example…
∈
L1 = 0n1m | n, m ≥ 1, n ≠ m
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈
∈
10 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.23, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.19, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-11: Complementing the n != m DPDA, step 3 of 9

Preview: [../../web-content/slides/L23-11.webp](../../web-content/slides/L23-11.webp). Content words: 6. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈
∈
∈
11 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.21, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.17, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-12: Complementing the n != m DPDA, step 4 of 9

Preview: [../../web-content/slides/L23-12.webp](../../web-content/slides/L23-12.webp). Content words: 6. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈ ∈
∈ ∈
∈
∈
12 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.21, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.17, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-13: Complementing the n != m DPDA, step 5 of 9

Preview: [../../web-content/slides/L23-13.webp](../../web-content/slides/L23-13.webp). Content words: 10. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
Empty the Stack
∈ ∈ ∈ except z0.
∈ ∈
∈
∈
∈ ∈
13 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.19, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.15, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-14: Complementing the n != m DPDA, step 6 of 9

Preview: [../../web-content/slides/L23-14.webp](../../web-content/slides/L23-14.webp). Content words: 6. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈ ∈
∈ ∈
∈
∈
∈ ∈
∈ ∈
14 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.21, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.17, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-15: Complementing the n != m DPDA, step 7 of 9

Preview: [../../web-content/slides/L23-15.webp](../../web-content/slides/L23-15.webp). Content words: 8. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
∈ ∈ ∈ Pop z0.
∈ ∈
∈
∈
∈ ∈
∈ ∈
15 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.19, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.16, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-16: Complementing the n != m DPDA, step 8 of 9

Preview: [../../web-content/slides/L23-16.webp](../../web-content/slides/L23-16.webp). Content words: 11. Flags: check.

```text
Example…
∈
∈∈ ∈ ∈
∈
∈ ∈
Consume the rest
∈ ∈ ∈ of input on R` if it
∈ ∈ is present on your
∈
∈ input tape.
∈∈
∈ ∈ ∈∈
∈∈
∈ ∈
16 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...

Best unmarked candidates:

- part19.md:81 (0.17, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :
- part19.md:77 (0.14, Complementing the DPDA for 0^n 1^m...): Slide 8 asks: for L 1 = 0 n1 m n, m 1, n m , design a DPDA with end marker , and complement it so that the new DPDA...

### L23-17: Complementing the n != m DPDA, step 9 of 9

Preview: [../../web-content/slides/L23-17.webp](../../web-content/slides/L23-17.webp). Content words: 11. Flags: check.

```text
Example……
∈
∈∈ ∈ ∈
∈
∈ ∈ Finally,
Interchange
∈ ∈ ∈ accepting and
∈ ∈
∈ non-accepting
∈ states
∈∈
∈ ∈ ∈∈
∈∈
∈ ∈
17 CS F351 Theory of Computation
```

Mapped to:

- part19.md:100: Building the complement, slide by slide Each step adds the moves one slide adds. R is the new rejecting state; every green move of the slides leads into it. 1. Dead ends of q 1 ( Slide 10 ). q 1 R...
- part19.md:126: Each string with a at the end must be accepted by exactly one of the two machines. Keep in view: each row of the runs below uses one of its moves.

Best unmarked candidates:

- part19.md:692 (0.53, Quick Revision: DCFLs and Parsing): Closure of DCFLs Operation DCFLs closed? Where :- :- :- complement ==yes== Complement union, intersection, star...
- part19.md:81 (0.20, Complementing the DPDA for 0^n 1^m...): The DPDA M for L 1 , accepting by final state with F = q 4, q 6 :

### L23-18: Determinism and Parsing

Preview: [../../web-content/slides/L23-18.webp](../../web-content/slides/L23-18.webp). Content words: 31.

```text
Determinism and Parsing
Parser is an Algorithm to determine whether a given string is in the language
generated by a given CFG, and, if so, to construct the parse tree of the string.
A PDA is not of IMMEDIATE practical use in parsing because of its non-
deterministic nature.
Q. Can we make every PDA deterministic ???
Acknowledgment: Few slides of this lecture related to determinism in PDA and parsing
has been taken from Prof. Vishal Gupta
```

Mapped to:

- part19.md:172: A compiler must check that a program follows its language's context-free grammar (CFG) and build the parse tree, fast.

Best unmarked candidates:

- part19.md:182 (0.34, Determinism and Parsing): For a deterministic CFG, Slide 19 lists four kinds of PDA one can build:
- part19.md:184 (0.32, Determinism and Parsing): - a nondeterministic PDA, the construction of part 14; - a deterministic PDA that does not act as a parser: it says...

### L23-19: Types of PDA's

Preview: [../../web-content/slides/L23-19.webp](../../web-content/slides/L23-19.webp). Content words: 16.

```text
Types of PDA's
Given a deterministic CFG G, we can make following types of
PDA's for it:
Non-deterministic PDA.
Deterministic PDA which does not act as a parser.
Deterministic PDA which acts as a top down parser.
Deterministic PDA which acts as a bottom up parser.
```

Mapped to:

- part19.md:180: For a deterministic CFG, Slide 19 lists four kinds of PDA one can build:

Best unmarked candidates:

- part19.md:360 (0.09, The Deterministic Parser M4): Slide 31 puts the lookahead idea and G' together into a deterministic PDA M 4 that accepts L(G) :
- part19.md:711 (0.05, Quick Revision: DCFLs and Parsing): Term Also written as Defined at Card text :- :- :- :- dead end dead ends l23-dead-ends A triple (state, next input...

### L23-20: Top Down Parsing:

Preview: [../../web-content/slides/L23-20.webp](../../web-content/slides/L23-20.webp). Content words: 19. Flags: check.

```text
Top Down Parsing:
"Look-ahead" WHY and HOW
Let L = {anbn : n ≥ 0}. Let the corresponding Grammar be: G
= ({a, b, S} , {a, b} , R , S)
Where R contains: S → aSb | e [Note: e is used for empty string]
The transformed PDA will be:
The corresponding PDA will be: M1=({p, q, qa, qb, q$} , {a, b} , {a, b, S} , Δ1 , p ,{q$})
M = ({p, q} , {a, b} , {a, b, S} , Δ , p , Where Δ1 contains:
{q}) ((p, e, e) , (q, S))
Where Δ contains: ((q, a, e) , (qa, e))
((qa, e, a), (q, e))
((p, e, e) , (q, S)) ((qa, e, S), (qa, aSb))
((q, e, S) , (q, aSb)) ((q, b, e), (qb, e))
((q, e, S) , (q, e)) ((qb, e, b), (q, e))
((q, a, a) , (q, e)) ((qb, e, S), (qb, e))
((q, $, e), (q$, e))
((q, b, b) , (q, e))
```

Mapped to:

- part19.md:193: Take L = a nb n n 0 with the grammar S aSb . The PDA of part 14 for it is M = ( p, q , a, b , a, b, S , , p, q ) with

Best unmarked candidates:

- part19.md:230 (0.19, Tracing M1 on aabb$): Step State Unread input Stack Transition used Rule of G :- :- :- :- :- :- 0 p aabb 1 q aabb S ((p, , ), (q, S)) 2 q...
- part19.md:594 (0.09, Questions on DCFLs and Parsing): Given. S aSc b , generating a nbc n n 0 ; acceptance in q with the input read and the stack empty. Find. The...

### L23-21: M1 trace table

Preview: [../../web-content/slides/L23-21.webp](../../web-content/slides/L23-21.webp). Content words: 13.

```text
The transformed PDA will be: M1=({p, q, qa, qb, q$} , {a, b} , {a, b, S} , Δ1 , p ,{q$}), Where Δ1 contains:
((p, e, e) , (q, S)) ((q, a, e) , (qa, e)) ((qa, e, a), (q, e)) ((qa, e, S), (qa, aSb))
((q, b, e), (qb, e)) ((qb, e, b), (q, e)) ((qb, e, S), (qb, e))
((q, $, e), (q$, e))
State Unread Input Stack Transition used Rule of G
```

Mapped to:

- part19.md:218: Slide 21 repeats M 1 above an empty table with the columns State, Unread input, Stack, Transition used and Rule of G. Here it is filled.

Best unmarked candidates:

- part19.md:197 (0.16, Looking Ahead One Symbol): ((p, , ), (q, S)), ((q, , S), (q, aSb)), ((q, , S), (q, )), ((q, a, a), (q, )), ((q, b, b), (q, ))
- part19.md:205 (0.10, Looking Ahead One Symbol): Transition What it does :- :- ((p, , ), (q, S)) push the start variable ((q, a, ), (q a, )) read an a and remember...

### L23-22: Not all CFL's have deterministic PDA's that can be derived from the

Preview: [../../web-content/slides/L23-22.webp](../../web-content/slides/L23-22.webp). Content words: 30.

```text
Not all CFL's have deterministic PDA's that can be derived from the
"standard non-deterministic" one via the look ahead idea.
For example: L = {w wR | w ϵ (a U b)*}
Even for certain deterministic CFL's look ahead of just one symbol may
not be sufficient.
For example: S -> a S A | e
A -> a b S | c
But some languages have certain "always observable" anomalies because
of which they cannot become parsers using the idea of look ahead. Let's
see these ……
```

Mapped to:

- part19.md:265: Lookahead works when the next symbol always picks the rule. Slide 22 warns that this is not always so.

Best unmarked candidates:

- part19.md:631 (0.51, Questions on DCFLs and Parsing): Why one symbol of lookahead fails here For the grammar S aSA , A abS c of Slide 22, a classmate proposes: "With S on...
- part19.md:360 (0.06, The Deterministic Parser M4): Slide 31 puts the lookahead idea and G' together into a deterministic PDA M 4 that accepts L(G) :

### L23-23: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-23.webp](../../web-content/slides/L23-23.webp). Content words: 14. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E))
E→E+T
((q, e, E), (q, E + T))
E→T
((q, e, E), (q, T))
T→T*F
((q, e, T), (q, T*F))
T→F
((q, e, T), (q, F))
F → (E)
((q, e, F), (q, (E)))
F → id
((q, e, F), (q, id))
F → id (E)
((q, e, F), (q, id(E)))
((q, a, a), (q, e)) for all a ϵ ∑
Generate parse tree using 1 look ahead for:
a) id
b) id (id)
```

Mapped to:

- part19.md:281: Slide 23 gives a grammar for arithmetic expressions with identifiers, sums, products, brackets and function calls like id(E) :

Best unmarked candidates:

- part19.md:368 (0.25, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...
- part19.md:362 (0.14, The Deterministic Parser M4): M 4 = (K, , V', , p, q ), K = p, q, q id , q +, q , q ), q (, q

### L23-24: Left Factoring

Preview: [../../web-content/slides/L23-24.webp](../../web-content/slides/L23-24.webp). Content words: 8.

```text
Left Factoring
Left Factoring: Whenever rules of the form
A → αβ1 | αβ2 | …………… | αβn where α ≠ e and n ≥ 2
are present, then replace them by the rules:
A → αA'
A' → β1 | β2 | …………… | βn
```

Mapped to:

- part19.md:291: Two rules for the same variable can start with the same symbols. With F on top and id next, both F id and F id(E) fit: they start with the same symbol, and only the symbol after id decides. The...

Best unmarked candidates:

- part19.md:285 (0.37, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)
- part19.md:283 (0.31, Left Factoring and Left Recursion): Slide 23 gives a grammar for arithmetic expressions with identifiers, sums, products, brackets and function calls...

### L23-25: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-25.webp](../../web-content/slides/L23-25.webp). Content words: 11. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E))
E→E+T
((q, e, E), (q, E + T))
E→T
((q, e, E), (q, T))
T→T*F
((q, e, T), (q, T*F))
T→F
((q, e, T), (q, F))
F → (E)
((q, e, F), (q, (E)))
F → id
((q, e, F), (q, id))
F → id (E)
((q, e, F), (q, id(E)))
((q, a, a), (q, e)) for all a ϵ ∑
```

Mapped to:

- part19.md:307: For F : = id , 1 = and 2 = (E) . Left factoring gives F id ,A and A (E) , as Slides 25 and 26 show; the PDA's two F moves for id become ((q, , F), (q, idA)) , ((q, , A), (q, )) and ((q, , A), (q,...

Best unmarked candidates:

- part19.md:368 (0.27, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...
- part19.md:285 (0.26, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)

### L23-26: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-26.webp](../../web-content/slides/L23-26.webp). Content words: 12. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E))
E→E+T
((q, e, E), (q, E + T))
E→T
((q, e, E), (q, T))
T→T*F
((q, e, T), (q, T*F))
T→F
((q, e, T), (q, F))
F → (E)
((q, e, F), (q, (E)))
F → id F -> id A
((q, e, F), (q, id)) ((q, e, F),(q, idA))
F → id (E) A -> e | (E)
((q, e, F), (q, id(E))) ((q, e, A),(q, e))
((q, e, A)(q,(E)))
((q, a, a), (q, e)) for all a ϵ ∑
```

Mapped to:

- part19.md:307: For F : = id , 1 = and 2 = (E) . Left factoring gives F id ,A and A (E) , as Slides 25 and 26 show; the PDA's two F moves for id become ((q, , F), (q, idA)) , ((q, , A), (q, )) and ((q, , A), (q,...

Best unmarked candidates:

- part19.md:368 (0.28, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...
- part19.md:285 (0.26, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)

### L23-27: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-27.webp](../../web-content/slides/L23-27.webp). Content words: 21. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E))
E→E+T
((q, e, E), (q, E + T))
E→T
((q, e, E), (q, T))
T→T*F
((q, e, T), (q, T*F))
T→F
((q, e, T), (q, F))
F → (E)
((q, e, F), (q, (E)))
F → id F -> id A
((q, e, F), (q, id)) ((q, e, F),(q, idA))
F → id (E) A -> e | (E)
((q, e, F), (q, id(E))) ((q, e, A),(q, e))
Now, think what PDA will do if the next ((q, e, A)(q,(E)))
input symbol is "id" and top of stack is E ?
For example, if strings are: ((q, a, a), (q, e)) for all a ϵ ∑
a) id
b) id + id c) id + id + id
```

Mapped to:

- part19.md:311: Slide 27 asks: what will the PDA do if the next input symbol is id and the top of the stack is E ? Its examples are id , id + id and id + id + id .

Best unmarked candidates:

- part19.md:285 (0.26, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)
- part19.md:368 (0.25, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...

### L23-28: Left Factoring and Left Recursion

Preview: [../../web-content/slides/L23-28.webp](../../web-content/slides/L23-28.webp). Content words: 9.

```text
Left Factoring and Left Recursion
Left Recursion: Whenever rules of the form
A → Aα1 | Aα2 | …… | Aαn| β1 | β2 | …………… | βm
where n > 0
are present, then replace them by the rules:
A → β1 A' | β2 A' | ……… | βm A'
A' → α1 A' | α2 A' | αn A' | e
```

Mapped to:

- part19.md:317: The slide's fix: whenever rules of the form

Best unmarked candidates:

- part19.md:299 (0.57, Left Factoring): are present, replace them by
- part19.md:285 (0.49, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)

### L23-29: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-29.webp](../../web-content/slides/L23-29.webp). Content words: 12. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E))
E→E+T
((q, e, E), (q, E + T))
E→T
((q, e, E), (q, T))
T→T*F
((q, e, T), (q, T*F))
T→F
((q, e, T), (q, F))
F → (E)
((q, e, F), (q, (E)))
F → id F -> id A
((q, e, F), (q, id)) ((q, e, F),(q, idA))
F → id (E) A -> e | (E)
((q, e, F), (q, id(E))) ((q, e, A),(q, e))
((q, e, A)(q,(E)))
((q, a, a), (q, e)) for all a ϵ ∑
```

Mapped to:

- part19.md:333: For E : 1 = +T and 1 = T , so E TE' and E' +TE' . For T : 1 = F and 1 = F , so T FT' and T' FT' . Slide 30 strikes out the four old moves for E and T and marks them "???", because new moves must...

Best unmarked candidates:

- part19.md:368 (0.28, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...
- part19.md:285 (0.26, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)

### L23-30: Ques. Can Look-ahead

Preview: [../../web-content/slides/L23-30.webp](../../web-content/slides/L23-30.webp). Content words: 14. Flags: check.

```text
Ques. Can Look-ahead
always work??
Consider the following grammar and corres. PDA:
Grammar: G = (V, ∑, R, E) PDA M = (Q, ∑, Γ, Δ, s, F)
Where Δ is
Where R is
((p, e, e), (q, E)) ???
E → E + T E -> TE'
((q, e, E), (q, E + T)) ???
E' -> +TE' | e
((q, e, E), (q, T)) ???
E→T
((q, e, T), (q, T*F)) ???
T → T * F T -> FT'
((q, e, T), (q, F)) ???
T' -> *FT' | e
((q, e, F), (q, (E)))
T→F
((q, e, F), (q, id)) ((q, e, F),(q, idA))
F → (E)
((q, e, F), (q, id(E))) ((q, e, A),(q, e))
F → id F -> id A
((q, e, A)(q,(E)))
F → id (E) A -> e | (E)
((q, a, a), (q, e)) for all a ϵ ∑
```

Mapped to:

- part19.md:333: For E : 1 = +T and 1 = T , so E TE' and E' +TE' . For T : 1 = F and 1 = F , so T FT' and T' FT' . Slide 30 strikes out the four old moves for E and T and marks them "???", because new moves must...

Best unmarked candidates:

- part19.md:368 (0.36, The Deterministic Parser M4): Transition For which a Rule :- :- :- ((p, , ), (q, E)) push E ((q, a, ), (q a, )) each a read and remember ((q a, ,...
- part19.md:285 (0.21, Left Factoring and Left Recursion): E E + T T, T T F F, F (E) id id(E)

### L23-31: Deterministic PDA

Preview: [../../web-content/slides/L23-31.webp](../../web-content/slides/L23-31.webp). Content words: 13. Flags: check.

```text
Deterministic PDA
Thus we can construct the following deterministic PDA M4 that accepts the
language L(G)$:
Where delta is given as →→
E -> TE'
E' -> +TE' | e
T -> FT'
T' -> *FT' | e
F → (E)
F -> id A
A -> e | (E)
```

Mapped to:

- part19.md:358: Slide 31 puts the lookahead idea and G' together into a deterministic PDA M 4 that accepts L(G) :

Best unmarked candidates:

- part19.md:648 (0.54, Questions on DCFLs and Parsing): Tracing M4 on id+id and on +id Trace M 4 of Slide 31 on id + id , giving the rule of G' at each step, and then say...
- part19.md:337 (0.34, Left Recursion): No. Rule :- :- 1 E TE' 2 E' +TE' 3 E' 4 T FT' 5 T' FT' 6 T' 7 F (E) 8 F id ,A 9 A 10 A (E)

### L23-32: M4 parse of id*(id)

Preview: [../../web-content/slides/L23-32.webp](../../web-content/slides/L23-32.webp). Content words: 0. Flags: needs eyes.

(no text on the slide)

Mapped to:

- part19.md:388: Slide 32 traces M 4 on id (id) in 27 rows. shows the parse tree the run builds; keep it in view while reading the rule column.

Best unmarked candidates:

- part19.md:335 (0.50, Left Recursion): For E : 1 = +T and 1 = T , so E TE' and E' +TE' . For T : 1 = F and 1 = F , so T FT' and T' FT' . Slide 30 strikes...
- part19.md:313 (0.18, Left Recursion): Slide 27 asks: what will the PDA do if the next input symbol is id and the top of the stack is E ? Its examples are...
