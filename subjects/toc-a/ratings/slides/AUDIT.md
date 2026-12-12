# Slide coverage audit

Generated 2026-12-12 by `node web-app/scripts/slide-audit.ts` from the `{slides:...}` markers in `web-content/part*.md`, `web-content/slides/index.json` and `web-content/slides/notes.json`. Rerunning it regenerates every column except Verdict, which is kept per slide.

How to review (proposal 3.4): open each flagged slide preview next to its mapped passages (details below the table) and fill Verdict with `covered`, `covered elsewhere: <file:line>`, or `gap: <what is missing>`. Gaps go to `ratings/slides/GAPS.md` as concrete requests.

Flags: `needs eyes` the slide has under 40 characters of text (a picture or trace), so the numbers say nothing; `unmapped` no marker names it and notes.json does not skip it; `check` under 60% of the slide's content words occur in the mapped passages; `misplaced?` under 40% where it is mapped but another passage holds 60% or more. Coverage is lexical: a sort order, not a verdict.

| Slide | Title | Chars | Mapped | Cov. mapped | Cov. notes | Flag | Verdict |
|---|---|---|---|---|---|---|---|
| L1-1 | CS F351 Theory of Computation | 185 | part1.md:1 | 5% | 36% | check |  |
| L1-2 | Reading Reference | 170 |  |  | 50% | skipped |  |
| L1-3 | Outline | 109 |  |  | 55% | skipped |  |
| L1-4 | Introduction | 264 | part1.md:5 | 77% | 88% |  |  |
| L1-5 | Introduction… | 279 | part1.md:11 | 65% | 87% |  |  |
| L1-6 | Finite Automata | 182 | part1.md:20 | 76% | 82% |  |  |
| L1-7 | Informal Examples | 51 | part1.md:28 | 57% | 86% | check |  |
| L1-8 | Informal Examples… | 101 | part1.md:44 | 43% | 86% | check |  |
| L1-9 | Basic Notations and Definitions | 318 | part1.md:85 | 52% | 84% | check |  |
| L1-10 | Some More Notations | 181 | part1.md:94 | 50% | 83% | check |  |
| L1-11 | Deterministic Finite Automata | 288 | part1.md:108 | 64% | 86% |  |  |
| L1-12 | Deterministic Property of DFA | 349 | part1.md:143 | 65% | 87% |  |  |
| L1-13 | Language Acceptance Mechanism | 252 | part1.md:149 | 61% | 78% |  |  |
| L1-14 | Observations regarding DFA | 178 | part1.md:158 | 53% | 68% | check |  |
| L1-15 | Computation of DFA | 270 | part1.md:165 | 50% | 69% | check |  |
| L1-16 | Formal Examples on DFA | 274 | part1.md:183 | 45% | 95% | check |  |
| L1-17 | Language of DFA | 179 | part1.md:177 | 55% | 73% | check |  |
| L1-18 | More Formal Examples… | 171 | part1.md:217, part1.md:365 | 29% | 79% | check |  |
| L1-19 | More Formal Examples… | 168 | part1.md:268, part1.md:446 | 67% | 94% |  |  |
| L1-20 | More Formal Examples… | 377 | part1.md:291 | 48% | 88% | check |  |
| L1-21 | Complement of a Language | 266 | part1.md:324, part1.md:476 | 59% | 88% | check |  |
| L4-1 | CS F351 Theory of Computation | 154 | part2.md:1 | 5% | 45% | check |  |
| L4-2 | Non-Determinism | 355 | part2.md:5 | 87% | 96% |  |  |
| L4-3 | NFA with states A, B, C | 363 | part2.md:20 | 63% | 88% |  |  |
| L4-4 | NFA and computation tree of 010110 | 41 | part2.md:61 | 100% | 100% |  |  |
| L4-5 | Formal Definition of NFA | 350 | part2.md:120 | 56% | 92% | check |  |
| L4-6 | Computation and Acceptance Mechanism of NFA | 293 | part2.md:148 | 44% | 81% | check |  |
| L4-7 | Formal Definition of NFA | 350 | part2.md:142 | 52% | 92% | check |  |
| L4-8 | Computation and Acceptance Mechanism of NFA | 293 | part2.md:156 | 30% | 81% | check |  |
| L4-9 | NFA: third last symbol is 1 | 51 | part2.md:167, part2.md:171 | 57% | 100% | check |  |
| L4-10 | NFA: length divisible by 2 or 5 | 54 | part2.md:207 | 60% | 100% |  |  |
| L4-11 | More Examples (Covered on Lecture Board) | 616 | part2.md:249 | 84% | 95% |  |  |
| L5-1 | CS F351 Theory of Computation | 145 | part3.md:1 | 11% | 42% | check |  |
| L5-2 | Equivalence of DFA and NFA | 253 | part3.md:5 | 85% | 92% |  |  |
| L5-3 | How to handle ∈ transitions | 402 | part3.md:131 | 92% | 100% |  |  |
| L5-4 | Example | 137 | part3.md:204, part3.md:478 | 83% | 100% |  |  |
| L5-5 | Example… | 209 | part3.md:266 | 80% | 100% |  |  |
| L5-6 | More Practice Problems | 189 | part3.md:300 | 95% | 100% |  |  |
| L6-1 | CS F351 Theory of Computation | 141 | part4.md:1 | 11% | 39% | check |  |
| L6-2 | Regular Operations | 279 | part4.md:5 | 70% | 78% |  |  |
| L6-3 | Regular Expressions | 279 | part4.md:37 | 57% | 74% | check |  |
| L6-4 | Formal Definition | 498 | part4.md:43, part4.md:323 | 32% | 77% | check |  |
| L6-5 | If Σ = {0,1}, we can write Σ (as shorthand) for the regular | 387 | part4.md:70 | 47% | 79% | check |  |
| L6-6 | Properties and Some Notations | 491 | part4.md:79, part4.md:370 | 60% | 91% |  |  |
| L6-7 | Few Examples | 308 | part4.md:115, part4.md:234 | 55% | 86% | check |  |
| L6-8 | Algebraic Properties of Regular Expression | 164 | part4.md:153, part4.md:346, part4.md:390 | 8% | 50% | check |  |
| L6-9 | Regular Expressions for email addresses | 226 | part4.md:194, part4.md:410 | 84% | 92% |  |  |
| L7-1 | CS F351 Theory of Computation | 164 | part5.md:1 | 10% | 45% | check |  |
| L7-2 | Regular Expressions (REs) and Regular Languages | 157 | part5.md:5 | 83% | 92% |  |  |
| L7-3 | Converting RE to NFA | 157 | part5.md:20 | 63% | 94% |  |  |
| L7-4 | Case 1 | 126 | part5.md:26 | 22% | 67% | check |  |
| L7-5 | Case 2 | 132 | part5.md:32 | 20% | 70% | check |  |
| L7-6 | Case 3 | 192 | part5.md:36 | 14% | 79% | check |  |
| L7-7 | NFA for a union | 49 | part5.md:52 | 17% | 67% | check |  |
| L7-8 | Construction of N to recognize L(R) | 40 | part5.md:56 | 50% | 75% | check |  |
| L7-9 | NFA for a concatenation | 48 | part5.md:67 | 17% | 67% | check |  |
| L7-10 | Construction of N to recognize L(R) | 41 | part5.md:71 | 40% | 80% | check |  |
| L7-11 | NFA for a star | 49 | part5.md:82 | 29% | 71% | check |  |
| L7-12 | Construction of N to recognize L(R) | 41 | part5.md:86 | 40% | 80% | check |  |
| L7-13 | NFA for a plus | 48 | part5.md:97 | 43% | 71% | check |  |
| L7-14 | RE to NFA in stages: (ab + a)* | 84 | part5.md:111, part5.md:346 | 75% | 92% |  |  |
| L7-15 | RE to NFA in stages: (a + b)*aba | 61 | part5.md:140 | 67% | 89% |  |  |
| L7-16 | Converting DFA to RE | 294 | part5.md:159 | 64% | 96% |  |  |
| L7-17 | Generalized NFA (GNFA) | 401 | part5.md:163 | 69% | 88% |  |  |
| L7-18 | Generalized NFA (GNFA) | 235 | part5.md:171 | 30% | 75% | check |  |
| L7-19 | Properties of GNFA | 455 | part5.md:181 | 64% | 93% |  |  |
| L7-20 | Properties of GNFA… | 494 | part5.md:199 | 45% | 95% | check |  |
| L7-21 | Algorithmic Steps for Conversion for FA to GNFA | 616 | part5.md:221 | 43% | 84% | check |  |
| L7-22 | Ripping one state | 46 | part5.md:237 | 38% | 88% | check |  |
| L7-23 | Stages in converting a DFA to RE | 385 | part5.md:264 | 53% | 93% | check |  |
| L7-24 | State elimination example 1: the DFA | 61 | part5.md:268 | 44% | 89% | check |  |
| L7-25 | DFA to RE example 1: the GNFA with new start and accept states | 21 | part5.md:272 | 25% | 75% | needs eyes, check |  |
| L7-26 | DFA to RE example 1: removing A | 31 | part5.md:272 | 20% | 80% | needs eyes, check |  |
| L7-27 | DFA to RE example 1: removing B | 29 | part5.md:272 | 20% | 80% | needs eyes, check |  |
| L7-28 | Generalized NFA (GNFA)… | 402 | part5.md:207 | 61% | 75% |  |  |
| L7-29 | Generalized NFA (GNFA)… | 306 | part5.md:217 | 47% | 67% | check |  |
| L7-30 | State elimination example 2: the DFA | 66 | part5.md:301 | 44% | 89% | check |  |
| L7-31 | DFA to RE example 2: the GNFA with new start and accept states | 22 | part5.md:305 | 50% | 75% | needs eyes, check |  |
| L7-32 | DFA to RE example 2: removing A | 35 | part5.md:305 | 40% | 80% | needs eyes, check |  |
| L7-33 | DFA to RE example 2: removing B | 36 | part5.md:305 | 40% | 80% | needs eyes, check |  |
| L7-34 | State elimination example 2: removing C | 69 | part5.md:305 | 40% | 80% | check |  |
| L9-1 | CS F351 Theory of Computation | 152 | part6.md:1 | 10% | 45% | check |  |
| L9-2 | Closure Properties under Regular Operations | 280 | part6.md:5 | 100% | 100% |  |  |
| L9-3 | Closure Properties of Regular Language | 195 | part6.md:25, part6.md:441 | 93% | 100% |  |  |
| L9-4 | Constructive Proof | 228 | part6.md:35 | 31% | 65% | check |  |
| L9-5 | Closure Properties: Union | 80 | part6.md:53 | 30% | 80% | check |  |
| L9-6 | Closure Properties: Concatenation | 87 | part6.md:94 | 20% | 80% | check |  |
| L9-7 | Closure Properties: Kleene Star | 79 | part6.md:136 | 30% | 80% | check |  |
| L9-8 | More Closure Properties: Complement | 112 | part6.md:186 | 25% | 75% | check |  |
| L9-9 | Closure Properties: Complement | 135 | part6.md:194 | 42% | 83% | check |  |
| L9-10 | Closure Properties: Intersection | 117 | part6.md:218 | 45% | 82% | check |  |
| L9-11 | Closure Properties: Intersection | 220 | part6.md:224 | 56% | 89% | check |  |
| L9-12 | Closure Properties: Set Difference | 136 | part6.md:290 | 42% | 83% | check |  |
| L9-13 | Closure Properties: Reversal | 139 | part6.md:302 | 36% | 86% | check |  |
| L9-14 | Closure Properties: Reversal | 120 | part6.md:312 | 29% | 86% | check |  |
| L9-15 | Closure Properties: Reversal | 147 | part6.md:320 | 45% | 82% | check |  |
| L9-16 | Closure Properties: Subset Operation | 180 | part6.md:371 | 67% | 80% |  |  |
| L9-17 | Closure Properties: Homomorphism | 161 | part6.md:391 | 33% | 87% | check |  |
| L9-18 | Closure Properties: Homomorphism | 222 | part6.md:395 | 58% | 89% | check |  |
| L9-19 | Closure under Homomorphism | 236 | part6.md:407 | 72% | 89% |  |  |
| L9-20 | Closure under Homomorphism | 166 | part6.md:419 | 53% | 87% | check |  |
| L9-21 | Closure under Homomorphism | 242 | part6.md:433 | 19% | 69% | check |  |
| L10-1 | CS F351 Theory of Computation | 140 | part7.md:1 | 6% | 39% | check |  |
| L10-2 | Recap… | 317 | part7.md:5 | 74% | 89% |  |  |
| L10-3 | DFA Minimization | 181 | part7.md:14 | 71% | 86% |  |  |
| L10-4 | How to decide which states to Collapse? | 278 | part7.md:20 | 52% | 83% | check |  |
| L10-5 | Example | 322 | part7.md:24 | 23% | 77% | check |  |
| L10-6 | Example… | 58 | part7.md:40 | 25% | 75% | check |  |
| L10-7 | State Equivalence | 288 | part7.md:54 | 53% | 82% | check |  |
| L10-8 | Distinguishable States | 214 | part7.md:66 | 43% | 86% | check |  |
| L10-9 | K-Equivalence Mechanism | 313 | part7.md:76 | 69% | 81% |  |  |
| L10-10 | Example | 239 | part7.md:84 | 56% | 81% | check |  |
| L10-11 | Steps for Minimizing the DFA using K-equivalence | 356 | part7.md:98 | 33% | 89% | check |  |
| L10-12 | Example | 164 | part7.md:126 | 17% | 83% | check |  |
| L10-13 | Example… | 341 | part7.md:138 | 9% | 88% | check |  |
| L10-14 | Example… | 147 | part7.md:142 | 55% | 85% | check |  |
| L10-15 | DFA Equivalence Class Algorithm | 109 | part7.md:108 | 43% | 86% | check |  |
| L10-16 | DFA Equivalence Class Algorithm… | 325 | part7.md:108 | 46% | 73% | check |  |
| L10-17 | DFA Equivalence Class Algorithm… | 129 | part7.md:108 | 54% | 69% | check |  |
| L10-18 | More Examples | 151 | part7.md:162 | 15% | 90% | check |  |
| L10-19 | Example… | 444 | part7.md:197 | 7% | 83% | check |  |
| L10-20 | Example… | 470 | part7.md:213 | 18% | 82% | check |  |
| L10-21 | Example… | 436 | part7.md:231 | 6% | 85% | check |  |
| L10-22 | Example… | 215 | part7.md:248 | 26% | 91% | check |  |
| L10-23 | Practice Problem (for Home) | 132 | part7.md:293 | 63% | 75% |  |  |
| L11-1 | CS F351 Theory of Computation | 143 | part8.md:1 | 16% | 42% | check |  |
| L11-2 | Weak Points of Finite Automaton (FA) | 167 | part8.md:5 | 56% | 83% | check |  |
| L11-3 | Pumping Lemma for Regular Languages | 323 | part8.md:16 | 62% | 96% |  |  |
| L11-4 | Pumping Lemma for Regular Languages… | 254 | part8.md:20 | 50% | 78% | check |  |
| L11-5 | Contrapositive form of Pumping Lemma | 156 | part8.md:86 | 50% | 71% | check |  |
| L11-6 | Contrapositive form of Pumping Lemma | 204 | part8.md:99 | 44% | 75% | check |  |
| L11-7 | Example | 251 | part8.md:123 | 42% | 73% | check |  |
| L11-8 | More Examples | 262 | part8.md:155 | 36% | 68% | check |  |
| L11-9 | More Examples | 179 | part8.md:177 | 46% | 85% | check |  |
| L11-10 | Revisited Pumping Lemma | 229 | part8.md:36 | 17% | 72% | check |  |
| L11-11 | Proof of Pumping Lemma | 266 | part8.md:40 | 33% | 78% | check |  |
| L11-12 | Proof of Pumping Lemma | 278 | part8.md:60 | 39% | 68% | check |  |
| L11-13 | More Examples | 281 | part8.md:208 | 42% | 77% | check |  |

## Details

### L1-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L1-1.webp](../../web-content/slides/L1-1.webp). Content words: 22. Flags: check.

```text
CS F351 Theory of Computation
Computation and Finite Automata
Instructor: Shashank Gupta
Associate Professor and Applied AI faculty, APPCAIR
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part1.md:1: This course asks what machines can compute, and what they cannot. It starts with the simplest machine worth studying. That machine reads its input once, from left to right, and remembers only...

Best unmarked candidates:

- part1.md:675 (0.05, Quick Revision: Computation and...): Notation - An alphabet is a ==finite, non-empty== set of symbols; is the string of length ==0==. Notation - = i 0 i...
- part1.md:690 (0.05, Quick Revision: Computation and...): Complement - The complement L is == - L ==. Complement - Complemented DFA: same Q, , , q 0 , accept states == Q - F...

### L1-2: Reading Reference

Preview: [../../web-content/slides/L1-2.webp](../../web-content/slides/L1-2.webp). Content words: 18. Flags: skipped.

```text
Reading Reference
Michael Sipser, Introduction to Theory of
Computation
Acknowledgement: Most of the content of
my lecture notes has taken from this text
book.
CS F351 Theory of Computation
2 8/6/2025
```

Skipped: reading reference and acknowledgement only (the book is named in the chapter opener)
Mapped to: nothing yet.

Best unmarked candidates:

- part1.md:122 (0.01, Deterministic Finite Automata): The transition function takes a pair (state, symbol) and gives one state: (q, a) = q' means "in state q , on reading...
- part1.md:702 (0.01, Quick Revision: Computation and...): Term Also written as Defined at Card text :- :- :- :- computation l1-introduction A well-defined, step-by-step...

### L1-3: Outline

Preview: [../../web-content/slides/L1-3.webp](../../web-content/slides/L1-3.webp). Content words: 11. Flags: skipped.

```text
Outline
Background and Introduction
Finite Automaton
Determinism in Finite Automaton
3 8/6/2025 CS F351 Theory of Computation
```

Skipped: outline (agenda) slide; its items are the headings of this chapter
Mapped to: nothing yet.

Best unmarked candidates:

- part1.md:112 (0.07, Deterministic Finite Automata): Slide 11 defines a deterministic finite automaton (DFA) as a 5-tuple (Q, , , q 0, F) :
- part1.md:46 (0.04, Example: Binary Numbers Divisible by 4): A finite automaton can also answer a yes-or-no question about an input string. The machines from here on are...

### L1-4: Introduction

Preview: [../../web-content/slides/L1-4.webp](../../web-content/slides/L1-4.webp). Content words: 26.

```text
Introduction
Computation: A well defined step-by-step method to solve
a problem.
Multiplication of two numbers,
Searching for a word in a dictionary, etc.
Computational Devices
Calculator, computer, phone, pen and paper, etc.
Focus is on the study of such devices based on the resources that they use.
4 8/6/2025
```

Mapped to:

- part1.md:5: You already compute every day: multiplying two numbers by hand, or finding a word in a dictionary by opening it near the right letter. In each case you follow fixed steps that always lead to the...

Best unmarked candidates:

- part1.md:15 (0.06, What Computation Means): - Introduce mathematical models that capture all such devices by their basic property, and study the models instead...
- part1.md:702 (0.05, Quick Revision: Computation and...): Term Also written as Defined at Card text :- :- :- :- computation l1-introduction A well-defined, step-by-step...

### L1-5: Introduction…

Preview: [../../web-content/slides/L1-5.webp](../../web-content/slides/L1-5.webp). Content words: 23.

```text
Introduction…
Introduce mathematical models that characterize all such
computational devices based on their fundamental property
and study them.
We will be studying power and limitations of these models.
How do we come up with a solution? (Algorithms)
What can be computed? Are there problems that cannot be
computed?
5 8/6/2025
```

Mapped to:

- part1.md:11: Slide 5 states the plan of the course:

Best unmarked candidates:

- part1.md:22 (0.05, Finite Automata, Informally): The first model has the least memory possible: it keeps only its current state. Slide 6 introduces it.
- part1.md:9 (0.04, What Computation Means): Slide 4 defines computation as a well-defined, step-by-step method to solve a problem. It gives those two examples:...

### L1-6: Finite Automata

Preview: [../../web-content/slides/L1-6.webp](../../web-content/slides/L1-6.webp). Content words: 17.

```text
Finite Automata
Automata is the plural of the word
automaton.
Informally, it is a model consisting of a set
of states and interaction between them.
States are finite and does not depend on
the size of an input.
6 8/6/2025
```

Mapped to:

- part1.md:20: The first model has the least memory possible: it keeps only its current state. Slide 6 introduces it.

Best unmarked candidates:

- part1.md:131 (0.28, Deterministic Finite Automata): draws it.
- part1.md:112 (0.24, Deterministic Finite Automata): Slide 11 defines a deterministic finite automaton (DFA) as a 5-tuple (Q, , , q 0, F) :

### L1-7: Informal Examples

Preview: [../../web-content/slides/L1-7.webp](../../web-content/slides/L1-7.webp). Content words: 7. Flags: check.

```text
Informal Examples
Electric Switch Fan Regulator
7 8/6/2025
```

Mapped to:

- part1.md:28: Many household devices already behave like finite automata. Their state names are plain words: OFF and ON for a switch, and the fan speeds LOW, MEDIUM and HIGH. Slide 7 draws two of them, and...

Best unmarked candidates:

- part1.md:702 (0.07, Quick Revision: Computation and...): Term Also written as Defined at Card text :- :- :- :- computation l1-introduction A well-defined, step-by-step...
- part1.md:62 (0.01, Example: Binary Numbers Divisible by 4): Find. Whether each input is accepted.

### L1-8: Informal Examples…

Preview: [../../web-content/slides/L1-8.webp](../../web-content/slides/L1-8.webp). Content words: 7. Flags: check.

```text
Informal Examples…
L = {x | x is a binary number and divisible by 4}
Checking if a binary number is divisible by 4.
8 8/6/2025
```

Mapped to:

- part1.md:44: A finite automaton can also answer a yes-or-no question about an input string. The machines from here on are deterministic finite automata (DFAs), defined exactly below. Slide 8 checks whether a...

Best unmarked candidates:

- part1.md:233 (0.14, Binary Numbers Divisible by 3): l1-div3 The DFA of Slide 18 for binary numbers divisible by 3, corrected: the arrow from q 1 to q 0 is labelled 1,...
- part1.md:330 (0.13, Complement of a Language): L = x x L = - L

### L1-9: Basic Notations and Definitions

Preview: [../../web-content/slides/L1-9.webp](../../web-content/slides/L1-9.webp). Content words: 25. Flags: check.

```text
Basic Notations and Definitions
A finite, non-empty set symbols.
Alphabet Convention: Σ, Γ. E.g.: {0, 1}, {a, b, . . . , z}.
A finite sequence of symbols chosen over some fixed alphabet Σ. Eg. 0110.
Special String: The empty string is the string having 0 symbols. Denoted as 𝝐
String (Epsilon)
Length of a string is the number of symbols in it.
Length E.g. |0110| = 4, |𝝐| = 0.
9 8/6/2025
```

Mapped to:

- part1.md:85: To define a machine exactly we need exact words for its input. Slide 9 gives them.

Best unmarked candidates:

- part1.md:96 (0.31, Basic Notation): Slide 10 builds sets of strings from these.
- part1.md:98 (0.27, Basic Notation): - i is the set of all strings over of length i . Over = 0, 1 : 0 = , 1 = 0, 1 , 2 = 00, 01, 10, 11 . - is the set of...

### L1-10: Some More Notations

Preview: [../../web-content/slides/L1-10.webp](../../web-content/slides/L1-10.webp). Content words: 12. Flags: check.

```text
Some More Notations
For an alphabet Σ,
Σi = {w|w is a string over Σ of length i}.
Σ∗ = ‫ڂ‬i ≥ 0 Σi
Σ+ = ‫ڂ‬i > 0 Σi
Language: Any collection of strings from Σ∗.
L is a language over Σ if L ⊆ Σ∗ .
Note that L can be Σ∗ as well.
10 8/6/2025
```

Mapped to:

- part1.md:94: Slide 10 builds sets of strings from these.

Best unmarked candidates:

- part1.md:675 (0.12, Quick Revision: Computation and...): Notation - An alphabet is a ==finite, non-empty== set of symbols; is the string of length ==0==. Notation - = i 0 i...
- part1.md:89 (0.11, Basic Notation): - An alphabet is a finite, non-empty set of symbols . It is usually written with the Greek letter , sigma, or ,...

### L1-11: Deterministic Finite Automata

Preview: [../../web-content/slides/L1-11.webp](../../web-content/slides/L1-11.webp). Content words: 22.

```text
Deterministic Finite Automata
DFA (in short) is represented by 5 tuples (Q, Σ, δ, q0, F) where
Q: Finite Set of States
Σ: Input Alphabet
δ: Transition Function i.e. Q × Σ → Q
q0 ∈ Q is the start state
F ⊆ Q is the set of accept states
Now, according to above definition, here
Q:{P, Q}, ∑: {a, b}
δ : (P, a) → P, (P, b) → Q, (Q, a) → P, (Q, b) → Q
q0: P, F: {Q}
11 8/6/2025
```

Mapped to:

- part1.md:108: The divisible-by-4 machine was described in words and a picture. To prove things about such machines, we need a definition with exact parts.

Best unmarked candidates:

- part1.md:147 (0.75, Determinism): Because is a function on all of Q , a DFA has exactly one move for every state and every symbol. The transition...
- part1.md:156 (0.65, Acceptance and the Language of a DFA): "And no more" matters: the DFA of Slide 11 accepts every string of b, ab , but it does not recognize b, ab , because...

### L1-12: Deterministic Property of DFA

Preview: [../../web-content/slides/L1-12.webp](../../web-content/slides/L1-12.webp). Content words: 31.

```text
Deterministic Property of DFA
δ ( q, a ) ⇒ q '
Here, deterministic property states that given a (state, input
alphabet) pair, the computational model will deterministically goes
to a unique state.
This means that once a string is fixed, the automaton has a unique
walk starting from the start state. If the last state is an accept state
then the string is accepted, otherwise not.
CS F351 Theory of Computation
12 8/6/2025
```

Mapped to:

- part1.md:143: "Deterministic" means the machine never has a choice. Slide 12 writes the move as (q, a) q' , in these notes (q, a) = q' . For each pair of a state and an input symbol, the model goes to a unique...

Best unmarked candidates:

- part1.md:114 (0.11, Deterministic Finite Automata): Part What it is :- :- Q a finite set of states the input alphabet the transition function : Q Q q 0 Q the start...
- part1.md:126 (0.11, Deterministic Finite Automata): State on a on b :- :- :- P P Q state Q (accept) P Q

### L1-13: Language Acceptance Mechanism

Preview: [../../web-content/slides/L1-13.webp](../../web-content/slides/L1-13.webp). Content words: 18.

```text
Language Acceptance Mechanism
A DFA M = (Q, Σ, δ, q0, F) accepts a string w
if starting at the state q0, the DFA ends at an accept state on
reading the string w.
The DFA M accepts a language L ⊆ Σ*
if every string in L is accepted by M and no more.
Denoted as L(M)
This is also referred to as M recognizes L.
13 8/6/2025
```

Mapped to:

- part1.md:149: Now we can say what a DFA does with a whole set of strings. Slide 13 defines:

Best unmarked candidates:

- part1.md:179 (0.12, Regular Languages): The languages that finite automata can recognize get their own name. Slide 17 restates that M accepts L when L = w M...
- part1.md:334 (0.07, Complement of a Language): the strings over that are not in L . The slide puts a bar over L ; some later slides write L for the same thing. For...

### L1-14: Observations regarding DFA

Preview: [../../web-content/slides/L1-14.webp](../../web-content/slides/L1-14.webp). Content words: 19. Flags: check.

```text
Observations regarding DFA
For a language, there can be many
DFA DFAs.
Infact, there can be infinitely many
DFAs.
However, every DFA accepts exactly
one unique language.
14 8/6/2025 CS F351 Theory of Computation
```

Mapped to:

- part1.md:158: Slide 14 adds three observations.

Best unmarked candidates:

- part1.md:553 (0.06, Proof by Contradiction): Claim. There are infinitely many prime numbers.
- part1.md:344 (0.05, Complement of a Language): Find. The complemented DFA and its language.

### L1-15: Computation of DFA

Preview: [../../web-content/slides/L1-15.webp](../../web-content/slides/L1-15.webp). Content words: 26. Flags: check.

```text
Computation of DFA
Let M = {Q, ∑, δ, q0, F}and let w = a1a2a3---anwhere ai ∈ ∑
We can say that M accepts w if ∃ exists a sequence of states r0, r1,
r2,----,rn s.t.
1) r0 = q0 (Initial Condition)
2) ri = δ(ri-1, ai) ∀ i = 1,2,---n (Transition Condition)
3) rn = F (Acceptance Condition)
Note that here ri need not to be distinct
15 8/6/2025
```

Mapped to:

- part1.md:165: The phrase "the walk ends in an accept state" can be written with indices, which proofs need. Slide 15 : let M = (Q, , , q 0, F) and w = a 1a 2 a n with each a i . Then M accepts w if there exists...

Best unmarked candidates:

- part1.md:452 (0.55, Complement of a Language): Given. The drawing of Slide 19: A start, C accept, the dump state D ; arrows A 0 B , A 1 D , B 0 B , B 1 C , C 1 C ,...
- part1.md:448 (0.51, Complement of a Language): The 5-tuple of Slide 19's DFA Write the DFA of Slide 19 (starts with 0, ends with 1) as a 5-tuple, with as a...

### L1-16: Formal Examples on DFA

Preview: [../../web-content/slides/L1-16.webp](../../web-content/slides/L1-16.webp). Content words: 22. Flags: check.

```text
Formal Examples on DFA
L1 ={w ∈ {0, 1}* | w begins and ends with the same symbol}
The states captures the following property:
q1: all strings that begin with 0 and end with 0
q2: all strings that begin with 1 and end with 1
q3: all strings that begin with 0 and end with 1
q4: all strings that begin with 1 and end with 0
q0: epsilon
16 8/6/2025
```

Mapped to:

- part1.md:183: Designing a DFA means deciding what the machine must remember about the part of the string read so far. Then make one state for each thing it could need to remember. The slides write that meaning...

Best unmarked candidates:

- part1.md:500 (0.61, Complement of a Language): Given. Slide 16's DFA with Q = q 0, q 1, q 2, q 3, q 4 and, as drawn, F = q 0, q 1, q 2 . Find. Q - F , and whether...
- part1.md:496 (0.59, Complement of a Language): The complement of Slide 16's machine Complement the DFA of Slide 16 (begins and ends with the same symbol). Which...

### L1-17: Language of DFA

Preview: [../../web-content/slides/L1-17.webp](../../web-content/slides/L1-17.webp). Content words: 11. Flags: check.

```text
Language of DFA
Let L ⊆ Σ*, we say that M accepts L
if L = {w ∈ Σ* | M accepts w}
Let L ⊆ Σ*, we say that L is regular
if ∃ a DFA M s.t. L = L(M)
However, not every language is regular. L = anbn | n ≥ 1 is not
regular language.
17 8/6/2025
```

Mapped to:

- part1.md:177: The languages that finite automata can recognize get their own name. Slide 17 restates that M accepts L when L = w M accepts w , and defines: a language L is regular if there is a DFA M with L =...

Best unmarked candidates:

- part1.md:153 (0.26, Acceptance and the Language of a DFA): - A DFA M = (Q, , , q 0, F) accepts a string w if, starting in q 0 and reading w , it ends in an accept state. - M...
- part1.md:151 (0.16, Acceptance and the Language of a DFA): Now we can say what a DFA does with a whole set of strings. Slide 13 defines:

### L1-18: More Formal Examples…

Preview: [../../web-content/slides/L1-18.webp](../../web-content/slides/L1-18.webp). Content words: 14. Flags: check.

```text
More Formal Examples…
L3 ={w ∈ {0, 1}* | w is divisible by 3}
The states captures the following property:
q0: all strings w s.t. w mod 3 ≡ 0
q1: all strings w s.t. w mod 3 ≡ 1
q0: all strings w s.t. w mod 3 ≡ 2
18 8/6/2025
```

Mapped to:

- part1.md:217: Divisibility by 3 cannot be read off the last few bits, so the machine must keep a running remainder. Slide 18 designs a DFA for L 3 = w 0, 1 w , read as a binary number, is divisible by 3 .
- part1.md:365: Running the divisible-by-3 DFA Run the corrected divisible-by-3 DFA of Slide 18 on 10101 and on 1000 . Give the walk for each, say whether it is accepted, and check the answer by converting the...

Best unmarked candidates:

- part1.md:681 (0.51, Quick Revision: Computation and...): DFAs - A DFA is the 5-tuple == (Q, , , q 0, F) == with : Q Q . Definition - Deterministic: one ==unique== next state...
- part1.md:363 (0.04, Complement of a Language): The swap works only for a complete DFA, one with a move for every symbol from every state, which the definition of a...

### L1-19: More Formal Examples…

Preview: [../../web-content/slides/L1-19.webp](../../web-content/slides/L1-19.webp). Content words: 18.

```text
More Formal Examples…
Construct a DFA which accepts all strings of 0's and 1's where
each string starts with symbol '0' and ends with the symbol '1'.
L = {01, 001, 011, 010101, 011101, ------}
19 8/6/2025
```

Mapped to:

- part1.md:268: Some strings are hopeless from their first symbol, and a DFA still needs a move for them. Slide 19 builds a DFA for the binary strings that start with 0 and end with 1, such as 01 , 001 , 011 ,...
- part1.md:446: The 5-tuple of Slide 19's DFA Write the DFA of Slide 19 (starts with 0, ends with 1) as a 5-tuple, with as a transition table. Name the dump state D . Then use the definition of Slide 15 to show...

Best unmarked candidates:

- part1.md:363 (0.51, Complement of a Language): The swap works only for a complete DFA, one with a move for every symbol from every state, which the definition of a...
- part1.md:313 (0.51, No 11 as a Substring): The slide names q 2 a dump state , also called a dead state: a state from which the automaton cannot reach an accept...

### L1-20: More Formal Examples…

Preview: [../../web-content/slides/L1-20.webp](../../web-content/slides/L1-20.webp). Content words: 25. Flags: check.

```text
More Formal Examples…
L2 ={w ∈ {0, 1}* | w does not contain 11 as a substring}
The states captures the following property:
q2: all strings that contain 11 as a substring
q1: all strings that do not contain 11 as a substring and
end with 1
q0: all strings that do not contain 11 as a substring and
does not end with 1
Here, state q2 corresponds to dump state (aka dead state)
A dump state is a state from where the automaton cannot reach
to an accept state.
20 8/6/2025
```

Mapped to:

- part1.md:291: Here the machine must notice a forbidden pattern, and once it has seen it, never accept again. Slide 20 builds a DFA for L 2 = w 0, 1 w does not contain 11 .

Best unmarked candidates:

- part1.md:342 (0.53, Complement of a Language): Given. The DFA for no 11 (Slide 20): Q = q 0, q 1, q 2 , F = q 0, q 1 .
- part1.md:428 (0.52, Complement of a Language): Given. The five arrows above; accept state s 2 . Find. L(M) , the state meanings, and two test runs. Method. Follow...

### L1-21: Complement of a Language

Preview: [../../web-content/slides/L1-21.webp](../../web-content/slides/L1-21.webp). Content words: 17. Flags: check.

```text
Complement of a Language
Suppose L ⊆ Σ* then Complement of L is as follows
−
L = {x ∈∑ | x ∉ L} = ∑ − L
* *
Then a DFA that accepts the complement of L, i.e. Σ* - L, can be
obtained by swapping its accepting states with its non-
accepting states,
Mc = < Q, Σ, q0, δ, Q - F > is a DFA that accepts Σ* - L
Also known as Complemented DFA.
21 8/6/2025
```

Mapped to:

- part1.md:324: Once a DFA answers "is w in L ?", the opposite question costs nothing: flip the answer. Slide 21 makes this exact.
- part1.md:476: Complementing a machine that is missing moves A classmate draws Slide 19's machine without the dump state, so A has no move on 1. Then they swap its accepting and non-accepting states to get a...

Best unmarked candidates:

- part1.md:397 (0.28, Complement of a Language): Design a DFA for strings ending in 01 Design a DFA over 0, 1 that accepts exactly the strings ending in 01 . Say...
- part1.md:367 (0.28, Complement of a Language): Running the divisible-by-3 DFA Run the corrected divisible-by-3 DFA of Slide 18 on 10101 and on 1000 . Give the walk...

### L4-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L4-1.webp](../../web-content/slides/L4-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Non-Determinism in Finite Automata
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part2.md:1: A deterministic finite automaton (DFA) from part 1 has exactly one move for every state and every symbol, so its run on a string is one fixed path. Designing a DFA can be hard for exactly that...

Best unmarked candidates:

- part2.md:13 (0.06, What Non-Determinism Means): Slide 2 lists the four changes from a DFA.
- part2.md:9 (0.06, What Non-Determinism Means): Non-determinism A nondeterministic machine may have several possible moves at once. It runs all of them side by...

### L4-2: Non-Determinism

Preview: [../../web-content/slides/L4-2.webp](../../web-content/slides/L4-2.webp). Content words: 23.

```text
Non-Determinism
1. From a state q on an input symbol a, the automaton can go to
multiple k states (k >= 0)
2. Here, computation executes simultaneously along each of
these computation paths.
3. Here, transitions can also be labelled by ∈. On an epsilon
transition, the automaton moves to corresponding state
without reading an input bit.
4. Automaton accepts its input if one of the computation paths
leads to an accept state.
2
```

Mapped to:

- part2.md:5: Suppose you want a machine for "the strings over 0, 1 whose third last symbol is 1". Reading left to right, a DFA cannot know which 1 will turn out to be the third last, so it must remember the...

Best unmarked candidates:

- part2.md:484 (0.26, Quick Revision: Non-Determinism in...): Term Also written as Defined at Card text :- :- :- :- nondeterministic finite automaton NFA; NFAs; non-deterministic...
- part2.md:467 (0.23, Quick Revision: Non-Determinism in...): The NFA - An NFA is (Q, , , q 0, F) with : Q == == == 2 Q ==. Definition - From one state on one symbol an NFA may...

### L4-3: NFA with states A, B, C

Preview: [../../web-content/slides/L4-3.webp](../../web-content/slides/L4-3.webp). Content words: 24.

```text
Example of Non-deterministic Automaton (NFA in
short)
0,1 or many transitions from a state on seeing a symbol. For e.g.
δ(A,0) → {A}
δ(B,0) → {} or φ
Labels on transitions are marked with symbols from Σ∈ = Σ ∪ {∈}.
If there is a transition from a state qi to another state qj labelled with ∈,
then the automaton simultaneously moves to the states qi (i.e. stays at
the same state) and qj without reading any input symbol. Example
δ(B, ∈) → {B, C}
3
```

Mapped to:

- part2.md:20: Slide 3 draws a first NFA, with states A, B and C; A is the start state and C the only accept state. redraws it.

Best unmarked candidates:

- part2.md:134 (0.10, The Formal Definition): 0 1 :- :- :- :- A A A, B B C C B, C A, C
- part2.md:467 (0.06, Quick Revision: Non-Determinism in...): The NFA - An NFA is (Q, , , q 0, F) with : Q == == == 2 Q ==. Definition - From one state on one symbol an NFA may...

### L4-4: NFA and computation tree of 010110

Preview: [../../web-content/slides/L4-4.webp](../../web-content/slides/L4-4.webp). Content words: 3.

```text
Computation of NFA
Computation of 010110 on NFA
4
```

Mapped to:

- part2.md:61: With several paths at once, a single line of states no longer describes a run. Slide 4 draws all the paths of one run as a tree: the root is the start state, each level is one symbol read, and a...

Best unmarked candidates:

- part2.md:391 (0.51, Board Problems and Questions): The transition table of the L4-4 NFA Write the NFA of Slide 4 as a 5 tuple, with as a table whose columns are the...
- part2.md:367 (0.51, Board Problems and Questions): Given. The NFA of Slide 4: q 1 loops on 0 and 1 and goes to q 2 on 1; q 2 goes to q 3 on 0 and on ; q 3 goes to q 4...

### L4-5: Formal Definition of NFA

Preview: [../../web-content/slides/L4-5.webp](../../web-content/slides/L4-5.webp). Content words: 25. Flags: check.

```text
Formal Definition of NFA
It is represented by 5 tuples N = (Q, Σ, δ, q0, F) where
Q: Finite Set of States
Σ: Input Alphabet
δ: Transition Function i.e. Q × Σ∈ → 2Q
q0 ∈ Q is the Start State
F ⊆ Q is the Set of Accept States.
A NFA N = (Q, Σ, δ, q0, F) accepts a string w by one of the computation
path leads to one of the accept state.
Hence, NFA will reject the strings only if all the computation paths ends
up in any of the non-accept states.
5
```

Mapped to:

- part2.md:120: The examples used three new ideas: sets of next states, ε moves and acceptance by some path. The formal definition writes them down with the same five parts as a DFA, and changes only the...

Best unmarked candidates:

- part2.md:38 (0.57, An NFA with an ε Move): That last line mixes two things. The transition function gives only the target of the edge: (B, ) = C , as in the...
- part2.md:146 (0.44, The Formal Definition): The slide writes: A NFA N accepts a string w by one of the computation path leads to one of the accept state. And...

### L4-6: Computation and Acceptance Mechanism of NFA

Preview: [../../web-content/slides/L4-6.webp](../../web-content/slides/L4-6.webp). Content words: 27. Flags: check.

```text
Computation and Acceptance Mechanism of NFA
N accepts an input w = a1 a2 a3 ---- an if
we can write w as w = b1 b2 b3 --- bm where bi ∈ Σ∈ and
∃ exist a sequence of states r0, r1, ----, r m (not necessarily distinct) s.t.
1. r0 = q0 (Initial Condition)
2. ri ∈ δ (ri-1, bi)∀ i = 1, 2, --- m (Transition Condition)
3. r m ∈ F (Acceptance Condition)
L(N) = { w ∈ Σ*| N accepts w}
6
```

Mapped to:

- part2.md:148: "Some path" needs a precise form, because ε moves let a path take more steps than the input has symbols. Slide 6 (repeated on Slide 8 ) says: N accepts w = a 1a 2 a n if we can write w = b 1b 2 b...

Best unmarked candidates:

- part2.md:158 (0.11, Acceptance by Some Path, Formally): Slide 8 repeats these three conditions word for word. Writing w as b 1 b m means inserting s between its symbols,...
- part2.md:162 (0.11, Acceptance by Some Path, Formally): The NFA in exam words - N = (Q, , , q 0, F) with : Q 2 Q . - N accepts w when some sequence r 0, , r m starts at q 0...

### L4-7: Formal Definition of NFA

Preview: [../../web-content/slides/L4-7.webp](../../web-content/slides/L4-7.webp). Content words: 25. Flags: check.

```text
Formal Definition of NFA
It is represented by 5 tuples N = (Q, Σ, δ, q0, F) where
Q: Finite Set of States
Σ: Input Alphabet
δ: Transition Function i.e. Q × Σ∈ → 2Q
q0 ∈ Q is the Start State
F ⊆ Q is the Set of Accept States.
A NFA N = (Q, Σ, δ, q0, F) accepts a string w by one of the computation
path leads to one of the accept state.
Hence, NFA will reject the strings only if all the computation paths ends
up in any of the non-accept states.
7
```

Mapped to:

- part2.md:142: The slide states acceptance in words, here as on the repeat in Slide 7 .

Best unmarked candidates:

- part2.md:122 (0.80, The Formal Definition): The examples used three new ideas: sets of next states, ε moves and acceptance by some path. The formal definition...
- part2.md:124 (0.48, The Formal Definition): - Q : a finite set of states; - : the input alphabet; - : Q 2 Q : the transition function; - q 0 Q : the start...

### L4-8: Computation and Acceptance Mechanism of NFA

Preview: [../../web-content/slides/L4-8.webp](../../web-content/slides/L4-8.webp). Content words: 27. Flags: check.

```text
Computation and Acceptance Mechanism of NFA
N accepts an input w = a1 a2 a3 ---- an if we can write w as w = b1 b2
b3 --- bm where bi ∈ Σ∈ and ∃ exist a sequence of states r0, r1, ----, r m
(not necessarily distinct) s.t.
1. r0 = q0 (Initial Condition)
2. ri ∈ δ (ri-1, bi)∀ i = 1, 2, --- m (Transition Condition)
3. r m ∈ F (Acceptance Condition)
L(N) = { w ∈ Σ*| N accepts w}
8
```

Mapped to:

- part2.md:156: Slide 8 repeats these three conditions word for word. Writing w as b 1 b m means inserting s between its symbols, one per ε move, so m can be larger than n . The language of N is L(N) = w N...

Best unmarked candidates:

- part2.md:150 (0.65, Acceptance by Some Path, Formally): "Some path" needs a precise form, because ε moves let a path take more steps than the input has symbols. Slide 6...
- part2.md:152 (0.18, Acceptance by Some Path, Formally): 1. r 0 = q 0 (initial condition): the path starts at the start state; 2. r i (r i-1 , b i) for i = 1, 2, , m...

### L4-9: NFA: third last symbol is 1

Preview: [../../web-content/slides/L4-9.webp](../../web-content/slides/L4-9.webp). Content words: 7. Flags: check.

```text
Few Examples of NFA
L1 ={w ∈ {0, 1}* | 3rd last symbol of w is a 1}
9
```

Mapped to:

- part2.md:167: Guessing makes some machines much smaller than any DFA for the same language. The slides show two designs: one guesses where the interesting part of the string starts, the other guesses which of...
- part2.md:171: Slide 9 designs an NFA for L 1 = w 0, 1 the 3rd last symbol of w is a 1 , drawn in .

Best unmarked candidates:

- part2.md:7 (0.12, What Non-Determinism Means): Suppose you want a machine for "the strings over 0, 1 whose third last symbol is 1". Reading left to right, a DFA...
- part2.md:475 (0.11, Quick Revision: Non-Determinism in...): The slides' machines Machine Language Fact to recall Where :- :- :- :- L4-3 (A, B, C) strings with a ==1== accepts...

### L4-10: NFA: length divisible by 2 or 5

Preview: [../../web-content/slides/L4-10.webp](../../web-content/slides/L4-10.webp). Content words: 5.

```text
More Examples of NFA…
L2 ={w ∈ {0}* | |w| is divisible by 2 or by 5}
10
```

Mapped to:

- part2.md:207: Slide 10 designs an NFA for L 2 = w 0 w is divisible by 2 or by 5 . The machine guesses at the start which of the two conditions it will check, with two ε moves, as shows.

Best unmarked candidates:

- part2.md:446 (0.54, Board Problems and Questions): Given. The NFA of Slide 10: q 0 with ε moves to q 1 and q 2 ; the 2-cycle q 1 q 3 q 1 ; the 5-cycle q 2 q 4 q 5 q 6...
- part2.md:442 (0.52, Board Problems and Questions): Which cycle accepts Run the NFA of Slide 10 on 0 7 and on 0 10 , the strings of seven and of ten 0s. For each, give...

### L4-11: More Examples (Covered on Lecture Board)

Preview: [../../web-content/slides/L4-11.webp](../../web-content/slides/L4-11.webp). Content words: 37.

```text
More Examples (Covered on Lecture Board)
Design a Non-Deterministic Finite Automata all strings of p, q and r where
each string consist of zero or any occurrences of "qrpp".
Design a Non-Deterministic Finite Automata that accepts all strings of a's and
b's where each string consist of two a's separated by a substring whose length
is divisible by 4.
Design a Non-Deterministic Finite Automata For all strings of p and q where
each string contains exactly one occurrence of substring 'ppp'.
Design a Non-Deterministic Finite Automata that accepts all strings of 0's, 1's
and 2's such that each string can be broken into different fragments where
each fragment starts and end with the same alphabet and have length at least 2.
11 8/11/2026
```

Mapped to:

- part2.md:249: Slide 11 lists four design problems solved on the lecture board; they are the first four questions below, in the slide's words. The other questions trace, tabulate and compare.

Best unmarked candidates:

- part2.md:484 (0.04, Quick Revision: Non-Determinism in...): Term Also written as Defined at Card text :- :- :- :- nondeterministic finite automaton NFA; NFAs; non-deterministic...
- part2.md:107 (0.04, Computation of an NFA): A path reaches q 4 through q 2 0 q 3 when the input contains 101 , and through q 2 q 3 when it contains 11 . So this...

### L5-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L5-1.webp](../../web-content/slides/L5-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Equivalence of NFA and DFA
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part3.md:1: A nondeterministic finite automaton (NFA), as part 2 defined it, may have several moves to choose from, or ε moves that read nothing. It accepts a string when some path through it accepts. A...

Best unmarked candidates:

- part3.md:740 (0.04, Quick Revision: Equivalence of NFA...): The examples NFA Start state Reachable DFA states Accept states Where :- :- :- :- :- L5-4 == 1, 3 == ==6==; 1 and 1,...
- part3.md:734 (0.04, Quick Revision: Equivalence of NFA...): ε moves - E(R) holds every state reachable from R by ==zero or more== ε moves, so R E(R) . ε-closure - With ε moves,...

### L5-2: Equivalence of DFA and NFA

Preview: [../../web-content/slides/L5-2.webp](../../web-content/slides/L5-2.webp). Content words: 13.

```text
Equivalence of DFA and NFA
Every DFA is also an NFA
Theorem: Let N = (Q, Σ, δ, q0, F) be an NFA, we can construct a
DFA M = (Q`, Σ, δ`, q0`, F`) s.t. L(N) = L(M)
Construction of D (using subset construction method) is as
follows:
Q` = 2Q
Let A ⊆ Q and a ∈ Σ then 𝛿`(𝐴, 𝑎) = ‫𝑟(𝛿 𝐴∈𝑟ڂ‬, 𝑎)
q`0= {q0}
F` = {A ⊆ Q | A ∩ F ≠ φ}
2
```

Mapped to:

- part3.md:5: Picture yourself running an NFA by hand on a long string. At every symbol it may split into several paths, and you have to keep track of all of them. A DFA cannot split, so it seems to have less...

Best unmarked candidates:

- part3.md:726 (0.13, Quick Revision: Equivalence of NFA...): The construction - Every DFA is also an ==NFA==; the subset construction gives the other direction, so L(N) = L(M) ....
- part3.md:749 (0.06, Quick Revision: Equivalence of NFA...): Term Also written as Defined at Card text :- :- :- :- subset construction subset-construction procedure...

### L5-3: How to handle ∈ transitions

Preview: [../../web-content/slides/L5-3.webp](../../web-content/slides/L5-3.webp). Content words: 25.

```text
How to handle ∈ transitions
Let R ⊆ Q
Define the ∈-closure of R as
E(R) = ‫𝑐𝑎𝑒𝑟 𝑠𝑖 𝑡 𝑡 𝑅𝜖𝑟ڂ‬ℎ𝑎𝑏𝑙𝑒 𝑓𝑟𝑜𝑚 𝑟 𝑢𝑠𝑖𝑛𝑔 0 𝑜𝑟 𝑚𝑜𝑟𝑒 ∈ 𝑡𝑟𝑎𝑛𝑠𝑖𝑡𝑖𝑜𝑛𝑠}
We will re-define δ` to accommodate ∈ transitions.
δ`(A, a) = ‫( 𝐸 𝐴𝜖𝑟ڂ‬δ(r, a))
Additionally, we need to modify the start state of DFA M to move the
fingers initially to all possible states that can be reached from the start
state of NFA N along the ∈ arrows.
Changing q0` = E ({q0}) achieves this effect.
3
```

Mapped to:

- part3.md:131: Look at the NFA of Slide L5-4 , drawn in . It has an ε arrow from state 1 to state 3. Run the card of the last section on the string a . It starts in 1 , and state 1 has no a arrow, so the DFA...

Best unmarked candidates:

- part3.md:749 (0.04, Quick Revision: Equivalence of NFA...): Term Also written as Defined at Card text :- :- :- :- subset construction subset-construction procedure...
- part3.md:377 (0.04, Practice Problems of Slide L5-6): l5-prac1-dfa The DFA for the left NFA of L5-6: start state 0 , accept state 0, 2 , and the empty set state reached...

### L5-4: Example

Preview: [../../web-content/slides/L5-4.webp](../../web-content/slides/L5-4.webp). Content words: 6.

```text
Example
DFA's state set = {∅, {1}, {2}, {3}, {1,2}, {1,3}, {2,3}, {1,2,3}}
DFA's start state is E({1}) = {1, 3}
DFA's accept state(s): {{1}, {1, 2}, {1, 3}, {1, 2, 3}}
4
```

Mapped to:

- part3.md:204: Slides L5-4 and L5-5 convert the NFA of into a DFA. Keep the figure in view: every cell below reads the arrows of one state off it.
- part3.md:478: The worked examples left some paths of the construction untried. These questions take them: a chain of ε arrows, a run that dies, and a larger NFA from part 2. Two more ask for arguments about the...

Best unmarked candidates:

- part3.md:277 (0.06, Worked Example: the NFA of L5-4): l5-sipser-dfa The DFA of L5-5 built from the L5-4 NFA: six subset states, start state 1, 3 , accept states 1, 3 and...
- part3.md:290 (0.05, Worked Example: the NFA of L5-4): Answer. The DFA has 6 reachable states : 1, 3 (the start), 2 , 2, 3 , 3 , 1, 2, 3 and . Its accept states are 1, 3...

### L5-5: Example…

Preview: [../../web-content/slides/L5-5.webp](../../web-content/slides/L5-5.webp). Content words: 5.

```text
Example…
Few Entries of transition function
δ`({1, 3}, a) = E(δ(1, a) U δ(3, a)) = E(∅ ∪ {1}) = E({1}) = {1, 3}
δ`({2}, a) = E(δ(2, a)) = E({2, 3}) = {2, 3}
δ`({2, 3}, a) = E(δ(2, a) U δ(3,a)) = E({2,3}∪ {1}) = E({1, 2, 3 }) = {1, 2, 3}
δ`({3}, b) = E(δ(3, b)) = E(∅) = ∅
5
```

Mapped to:

- part3.md:266: Slide L5-5 draws the NFA beside the reachable DFA and prints Few Entries of transition function . Each is one of our steps. The slide writes the union sign as a capital U in places, and δ for ' :

Best unmarked candidates:

- part3.md:749 (0.05, Quick Revision: Equivalence of NFA...): Term Also written as Defined at Card text :- :- :- :- subset construction subset-construction procedure...
- part3.md:210 (0.05, Worked Example: the NFA of L5-4): State On a On b On :- :- :- :- 1 2 3 2 2, 3 3 3 1

### L5-6: More Practice Problems

Preview: [../../web-content/slides/L5-6.webp](../../web-content/slides/L5-6.webp). Content words: 19.

```text
More Practice Problems
Convert the following NFA to an equivalent DFA using the
subset-construction procedure. Take {a, b} as the input alphabet.
Draw the state-transition diagram/transition table notation of
your DFA.
6
```

Mapped to:

- part3.md:300: Slide L5-6 gives two NFAs to convert and prints no answers. It asks: Convert the following NFA to an equivalent DFA using the subset-construction procedure. Take a, b as the input alphabet. Draw...

Best unmarked candidates:

- part3.md:66 (0.07, Building the DFA): Find. The subset table of the equivalent DFA and its accept states.
- part3.md:749 (0.06, Quick Revision: Equivalence of NFA...): Term Also written as Defined at Card text :- :- :- :- subset construction subset-construction procedure...

### L6-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L6-1.webp](../../web-content/slides/L6-1.webp). Content words: 18. Flags: check.

```text
CS F351 Theory of Computation
Regular Expressions
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part4.md:1: A deterministic finite automaton (DFA) describes a language by a machine you have to run. Often you want something shorter that you can write in one line, as a search box in a text editor accepts...

Best unmarked candidates:

- part4.md:147 (0.02, Designing Regular Expressions): Answer. 1 (01 +) , as on the slide.
- part4.md:136 (0.02, Designing Regular Expressions): Find. A regular expression for L , with a test on a string inside and one outside.

### L6-2: Regular Operations

Preview: [../../web-content/slides/L6-2.webp](../../web-content/slides/L6-2.webp). Content words: 27.

```text
Regular Operations
Let A, B ⊆ Σ*
Union Operation: A ∪ B = {x | x ∈ A or x ∈ B}
Concatenation Operation: A.B = {xy | x ∈ A and y ∈ B} also denoted as AB
E.g. A = {a, b}, B = {1, 2, 3,…..} AB = {a1, b1, a2, b2, a3, b3,-----}
Star Operation: A* = {x1 x2…..xk | k ≥ 0 and xi ∈ A for all i}
E.g. A = {10, 001}, A* = {∈, 10, 001, 1010, 10001, 001001, 00110, ----
}
2 8/14/2026
```

Mapped to:

- part4.md:5: Before writing expressions we need ways to combine languages into bigger ones. Think of a language as a bag of words. We can pour two bags together, or glue a word from one bag to a word from...

Best unmarked candidates:

- part4.md:202 (0.50, Example: E-mail Addresses): Here the dot is a symbol of the alphabet , the full stop typed in an address. It is not the concatenation dot of...
- part4.md:39 (0.07, What a Regular Expression Is): Writing 10, 001 with set brackets is clumsy, and a program cannot easily read it. A regular expression writes the...

### L6-3: Regular Expressions

Preview: [../../web-content/slides/L6-3.webp](../../web-content/slides/L6-3.webp). Content words: 23. Flags: check.

```text
Regular Expressions
A way of describing a language via a string
representation.
Algebraic representation of a regular language.
In order to represent regular language using regular expression,
some operators will be utilized.
It has several applications in designing and
development of compilers and text editors.
3 8/14/2026
```

Mapped to:

- part4.md:37: Writing 10, 001 with set brackets is clumsy, and a program cannot easily read it. A regular expression writes the same thing as a short string of symbols and operators.

Best unmarked candidates:

- part4.md:147 (0.19, Designing Regular Expressions): Answer. 1 (01 +) , as on the slide.
- part4.md:136 (0.18, Designing Regular Expressions): Find. A regular expression for L , with a test on a string inside and one outside.

### L6-4: Formal Definition

Preview: [../../web-content/slides/L6-4.webp](../../web-content/slides/L6-4.webp). Content words: 22. Flags: check.

```text
Formal Definition
R is a regular expression (RE in short) if R is
1. a for some a in the alphabet Σ,
2. ε,
3. ∅,
4. (R1 ∪ R2),
5. (R1 ◦ R2),
6. (R1*),
7. (R1), where R1 and R2 are regular expressions
In items 1 and 2, the regular expressions a and ε represent the languages {a} and {ε},
respectively.
In item 3, the regular expression ∅ represents the empty language.
In items 4, 5, 6 and 7 the expressions represent the languages obtained by taking the union or
concatenation of the languages R1 and R2, or the star of the language R1, i.e. L (R1) ∪ L(R2), L
(R1) . L(R2), (L (R1) )* and L(R1) respectively.
4 8/14/2026
```

Mapped to:

- part4.md:43: To use expressions in proofs, we need to know exactly which strings of symbols are expressions and which language each one stands for. The definition is inductive : it lists the smallest...
- part4.md:323: Is the string described? Let R = (0 10) 1 . For each of 10010 , 1011 , 0110 and 100110 , say whether it is in L(R) , giving the split that matches or the reason none can.

Best unmarked candidates:

- part4.md:459 (0.55, Quick Revision: Regular Expressions): Term Also written as Defined at Card text :- :- :- :- regular operations regular operation l6-regular-operations...
- part4.md:72 (0.20, Shorthands): Some expressions come up so often that they get short names. Slide 5 gives them, for = 0, 1 .

### L6-5: If Σ = {0,1}, we can write Σ (as shorthand) for the regular

Preview: [../../web-content/slides/L6-5.webp](../../web-content/slides/L6-5.webp). Content words: 19. Flags: check.

```text
If Σ = {0,1}, we can write Σ (as shorthand) for the regular
expression (0 ∪ 1).
More generally, if Σ is any alphabet, the regular expression Σ
describes the language consisting of all strings of length 1 over
this alphabet, and Σ* describes the language consisting of all
strings over that alphabet.
Similarly, Σ*1 is the language that contains all strings that end
with 1.
The language (0 Σ*) ∪(Σ* 1) consists of all strings that start with
a 0 or end with a 1.
5 8/14/2026
```

Mapped to:

- part4.md:70: Some expressions come up so often that they get short names. Slide 5 gives them, for = 0, 1 .

Best unmarked candidates:

- part4.md:443 (0.07, Quick Revision: Regular Expressions): Expressions to know (over 0, 1 ) Language Expression Where :- :- :- exactly one 1 == 0 10 == Examples at most one 1...
- part4.md:119 (0.05, Designing Regular Expressions): Slide 7 gives six languages over = 0, 1 with their expressions. The slide writes union as + ; these notes write ,...

### L6-6: Properties and Some Notations

Preview: [../../web-content/slides/L6-6.webp](../../web-content/slides/L6-6.webp). Content words: 35.

```text
Properties and Some Notations
For every regular expression R, there is a unique language L(R)
corresponding to it.
It's converse is not true.
We often drop this . (concatenation) operator symbol from the regular expression.
(ab is also a regular expression without the dot operator).
Precedence of the operators of regular expression is from (High to
Low). (), Kleene Closure/Positive Closure, Concatenation, Union.
The language corresponding to the RE φ* = {∈} Note that φ is the regular
expression for Null set {} (the empty set) and this set does not contain the epsilon.
6 8/14/2026
```

Mapped to:

- part4.md:79: An expression is a string of symbols, so we must agree how to read it without brackets everywhere. Slide 6 gives three rules.
- part4.md:370: Why precedence matters A classmate reads 01 1 as "any number of copies of 01 , or a single 1". Show with two strings that this reading gives a different language from the real one, and give the...

Best unmarked candidates:

- part4.md:435 (0.07, Quick Revision: Regular Expressions): Operations and definition - Union: in A ==or== in B ; concatenation: a string of A ==followed by== a string of B ;...
- part4.md:459 (0.07, Quick Revision: Regular Expressions): Term Also written as Defined at Card text :- :- :- :- regular operations regular operation l6-regular-operations...

### L6-7: Few Examples

Preview: [../../web-content/slides/L6-7.webp](../../web-content/slides/L6-7.webp). Content words: 22. Flags: check.

```text
Few Examples
In the following instances of language, we assume that the alphabet Σ is
{0,1}
{w|w contains a single 1}. 0* 1 0*
{w| w has at atmost a single 1}. 0*(1 + ε) 0*
{w| |w| is divisible by 3}. (Σ Σ Σ)*
{w| w has a 1 at every odd position and length of w is odd}. 1((0+1)1)*
{w| every 0 in w is followed by at least one 1}. 1*(01+)*
{w| w is a string of even length}. (Σ Σ)*
7 8/14/2026
```

Mapped to:

- part4.md:115: Designing an expression means describing the strings of a language as pieces that repeat or choose. A good method is to say in words what every string of the language looks like, as a pattern of...
- part4.md:234: Design: containing 101 Write a regular expression over 0, 1 for the strings that contain 101 as a substring. Then test it on 11011 and 1001 .

Best unmarked candidates:

- part4.md:443 (0.04, Quick Revision: Regular Expressions): Expressions to know (over 0, 1 ) Language Expression Where :- :- :- exactly one 1 == 0 10 == Examples at most one 1...
- part4.md:352 (0.03, Example: E-mail Addresses): Given. ( 0 ) ,1( ) ,(1 ) . Find. A simpler expression with the same language. Method. Apply one identity per step,...

### L6-8: Algebraic Properties of Regular Expression

Preview: [../../web-content/slides/L6-8.webp](../../web-content/slides/L6-8.webp). Content words: 12. Flags: check.

```text
Algebraic Properties of Regular Expression
R1 + (R2 + R3) = (R1 + R2) + R3
R1(R2R3) = (R1R2)R3
R1(R2 + R3) = R1R2 + R1R3
(R1 + R2)R3 = R1R3 + R2R3
R1 + R2 = R2 + R1
(R1∗)∗ = R1∗
R1.∈ = ∈.R1 = R1
R1 + ∅ = R1
8 8/14/2026
```

Mapped to:

- part4.md:153: Since one language can have many expressions, we want rules that turn one expression into another with the same language, just as algebra turns 2(x + y) into 2x + 2y . Two expressions are equal ,...
- part4.md:346: Simplify with the identities Simplify ( 0 ) ,1( ) ,(1 ) step by step, naming the identity of Slide 8 used at each step.
- part4.md:390: Star does not split over union A classmate claims (0 1) = 0 1 , "because the star applies to each part". Decide whether the claim holds, and give an identity that is true about these expressions.

Best unmarked candidates:

- part4.md:41 (0.10, What a Regular Expression Is): Slide 3 describes a regular expression (RE) as a way of describing a language by a string. It is an algebraic...
- part4.md:39 (0.09, What a Regular Expression Is): Writing 10, 001 with set brackets is clumsy, and a program cannot easily read it. A regular expression writes the...

### L6-9: Regular Expressions for email addresses

Preview: [../../web-content/slides/L6-9.webp](../../web-content/slides/L6-9.webp). Content words: 25.

```text
Regular Expressions for email addresses
Let Σ = { a, ., @ }, where a represents "some letter."
Regular expression for email addresses:
aa*(.aa*)*@ aa*.aa*(.aa*)*
cs103@cs.stanford.edu
first.middle.last@mail.site.org
barack.obama@whitehouse.gov
9 8/14/2026
```

Mapped to:

- part4.md:194: Regular expressions are used to check that typed input has the right shape, and an e-mail address is the classic case. Slide 9 takes the alphabet = a, ., @ , where the symbol a stands for "some...
- part4.md:410: Testing the e-mail expression With the alphabet a, ., @ and the expression aa (.aa ) @aa .aa (.aa ) of Slide 9, decide for each string whether it is described: a@a.a , a.a@a , aa..a@a.a and...

Best unmarked candidates:

- part4.md:41 (0.09, What a Regular Expression Is): Slide 3 describes a regular expression (RE) as a way of describing a language by a string. It is an algebraic...
- part4.md:39 (0.09, What a Regular Expression Is): Writing 10, 001 with set brackets is clumsy, and a program cannot easily read it. A regular expression writes the...

### L7-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L7-1.webp](../../web-content/slides/L7-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Regular Expressions and its Equivalence with FA
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part5.md:1: A regular expression describes a language in one line, and a finite automaton recognizes a language step by step. Part 4 defined regular expressions. Part 2 and part 3 showed that nondeterministic...

Best unmarked candidates:

- part5.md:13 (0.02, Regular Expressions Equal Finite...): - Expression to automaton (if): for every regular expression R , build an NFA N with L(N) = L(R) . By the subset...
- part5.md:450 (0.02, Questions on Regular Expressions and...): Three rips: strings ending in ab A DFA over a, b has start state 0, a middle state 1 and accept state 2, with the...

### L7-2: Regular Expressions (REs) and Regular Languages

Preview: [../../web-content/slides/L7-2.webp](../../web-content/slides/L7-2.webp). Content words: 12.

```text
Regular Expressions (REs) and Regular Languages
Theorem: A language L is regular if and only if
L = L(R) for some regular expression R.
REs are equivalent in power to NFAs/DFAs.
2 8/21/2026
```

Mapped to:

- part5.md:5: Suppose an exam asks for a DFA, and you find a regular expression much easier to write, or the other way round. You need to know that the two descriptions always exist together, and how to get...

Best unmarked candidates:

- part5.md:22 (0.09, Converting a Regular Expression to...): A regular expression is built from small pieces: single symbols, and , joined by union, concatenation and star (...
- part5.md:161 (0.08, From a DFA to a Regular Expression): The other direction is harder: a DFA can have loops inside loops, and a regular expression must describe every path...

### L7-3: Converting RE to NFA

Preview: [../../web-content/slides/L7-3.webp](../../web-content/slides/L7-3.webp). Content words: 16.

```text
Converting RE to NFA
Given a regular expression, we will convert it
into a NFA N such that L(R) = L(N).
We will give a case-based analysis based on
the inductive definition of REs.
3 8/21/2026
```

Mapped to:

- part5.md:20: A regular expression is built from small pieces: single symbols, and , joined by union, concatenation and star ( part 4 ). Slide 3 says the construction follows the same shape: We will give a...

Best unmarked candidates:

- part5.md:30 (0.10, The Three Base Cases): - Case 1: R = . Then L(R) = , no strings at all. The NFA is one start state q that is not accepting and has no...
- part5.md:13 (0.09, Regular Expressions Equal Finite...): - Expression to automaton (if): for every regular expression R , build an NFA N with L(N) = L(R) . By the subset...

### L7-4: Case 1

Preview: [../../web-content/slides/L7-4.webp](../../web-content/slides/L7-4.webp). Content words: 9. Flags: check.

```text
Case 1
R = φ then L(R) = ∅, and the following NFA recognizes L(R).
Formally, N = {q}, Σ, δ, q, ∅ , where δ(r,b) = ∅ for any r and b.
CS F351 Theory of Computation
4
```

Mapped to:

- part5.md:26: The three smallest regular expressions each get a tiny NFA.

Best unmarked candidates:

- part5.md:38 (0.32, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...
- part5.md:34 (0.21, The Three Base Cases): - Case 2: R = . Then L(R) = , the empty string only. The NFA is one start state q 1 that is accepting and has no...

### L7-5: Case 2

Preview: [../../web-content/slides/L7-5.webp](../../web-content/slides/L7-5.webp). Content words: 10. Flags: check.

```text
Case 2
R = ∈ Then L(R)= {∈},and the following NFA recognizes L(R)
Formally, N = {q1}, Σ, δ, q1, {q1} , where δ(r ,b) = ∅ for any r and b.
CS F351 Theory of Computation
5
```

Mapped to:

- part5.md:32: - Case 2: R = . Then L(R) = , the empty string only. The NFA is one start state q 1 that is accepting and has no moves: N = ( q 1 , , , q 1, q 1 ) . It accepts the empty string, because it starts...

Best unmarked candidates:

- part5.md:38 (0.24, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...
- part5.md:30 (0.21, The Three Base Cases): - Case 1: R = . Then L(R) = , no strings at all. The NFA is one start state q that is not accepting and has no...

### L7-6: Case 3

Preview: [../../web-content/slides/L7-6.webp](../../web-content/slides/L7-6.webp). Content words: 14. Flags: check.

```text
Case 3
R = a for some a ∈ Σ. Then L(R) = {a}, and the following NFA
recognizes L(R).
Formally, N = ({q1, q2}, Σ, δ, q1, {q2}) ,where we describe δ by saying
that δ(q1, a) = {q2} and that δ(r, b) = ∅ for r ≠ q1 or b ≠ a.
CS F351 Theory of Computation
6
```

Mapped to:

- part5.md:36: - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N = ( q 1, q 2 , , , q 1, q 2 ) with (q 1, a) = q 2 , and (r, b) = for r q 1 or b a .

Best unmarked candidates:

- part5.md:30 (0.16, The Three Base Cases): - Case 1: R = . Then L(R) = , no strings at all. The NFA is one start state q that is not accepting and has no...
- part5.md:34 (0.13, The Three Base Cases): - Case 2: R = . Then L(R) = , the empty string only. The NFA is one start state q 1 that is accepting and has no...

### L7-7: NFA for a union

Preview: [../../web-content/slides/L7-7.webp](../../web-content/slides/L7-7.webp). Content words: 6. Flags: check.

```text
Case 4
R=a+b
∈
∈
NFA N for L(R)
CS F351 Theory of Computation
7
```

Mapped to:

- part5.md:52: To accept L(R 1) L(R 2) , a machine must accept a string if either part accepts it. With nondeterminism this is easy: add a new start state and let it jump, by , into either NFA. Slide 7 shows it...

Best unmarked candidates:

- part5.md:65 (0.55, Union): The state count: one new state plus both NFAs. For a b that is 1 + 2 + 2 = 5 states, the five of Slide 7.
- part5.md:38 (0.16, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...

### L7-8: Construction of N to recognize L(R)

Preview: [../../web-content/slides/L7-8.webp](../../web-content/slides/L7-8.webp). Content words: 4. Flags: check.

```text
Construction of N to recognize L(R)
8 8/21/2026
```

Mapped to:

- part5.md:56: Slide 8 gives the general construction, from Sipser. Let N 1 = (Q 1, , 1, q 1, F 1) recognize A 1 and N 2 = (Q 2, , 2, q 2, F 2) recognize A 2 , with no state in common. Then N = (Q, , , q 0, F)...

Best unmarked candidates:

- part5.md:88 (0.16, Star): Slide 12 gives the construction for A 1 : N = (Q, , , q 0, F) with
- part5.md:13 (0.09, Regular Expressions Equal Finite...): - Expression to automaton (if): for every regular expression R , build an NFA N with L(N) = L(R) . By the subset...

### L7-9: NFA for a concatenation

Preview: [../../web-content/slides/L7-9.webp](../../web-content/slides/L7-9.webp). Content words: 6. Flags: check.

```text
Case 5
R = a.b
∈
NFA N for L(R)
9 CS F351 Theory of Computation
```

Mapped to:

- part5.md:67: To accept L(R 1) L(R 2) , a string must split into a first part accepted by N 1 and a second part accepted by N 2 . The NFA runs N 1 , and whenever N 1 is in an accept state it may guess "the...

Best unmarked candidates:

- part5.md:38 (0.15, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...
- part5.md:30 (0.13, The Three Base Cases): - Case 1: R = . Then L(R) = , no strings at all. The NFA is one start state q that is not accepting and has no...

### L7-10: Construction of N to recognize L(R)

Preview: [../../web-content/slides/L7-10.webp](../../web-content/slides/L7-10.webp). Content words: 5. Flags: check.

```text
Construction of N to recognize L(R)
10 8/21/2026
```

Mapped to:

- part5.md:71: Slide 10 gives the general construction for A 1 A 2 , the concatenation: N = (Q, , , q 1, F 2) with

Best unmarked candidates:

- part5.md:88 (0.15, Star): Slide 12 gives the construction for A 1 : N = (Q, , , q 0, F) with
- part5.md:13 (0.09, Regular Expressions Equal Finite...): - Expression to automaton (if): for every regular expression R , build an NFA N with L(N) = L(R) . By the subset...

### L7-11: NFA for a star

Preview: [../../web-content/slides/L7-11.webp](../../web-content/slides/L7-11.webp). Content words: 7. Flags: check.

```text
Case 6
R = a*
∈
∈
NFA N for L(R)
11 CS F351 Theory of Computation
```

Mapped to:

- part5.md:82: L(R 1) holds zero or more strings of L(R 1) in a row. The NFA must accept the empty string, and after finishing one piece it must be able to start the next. Slide 11 shows R = a : a new start...

Best unmarked candidates:

- part5.md:38 (0.16, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...
- part5.md:30 (0.10, The Three Base Cases): - Case 1: R = . Then L(R) = , no strings at all. The NFA is one start state q that is not accepting and has no...

### L7-12: Construction of N to recognize L(R)

Preview: [../../web-content/slides/L7-12.webp](../../web-content/slides/L7-12.webp). Content words: 5. Flags: check.

```text
Construction of N to recognize L(R)
12 8/21/2026
```

Mapped to:

- part5.md:86: Slide 12 gives the construction for A 1 : N = (Q, , , q 0, F) with

Best unmarked candidates:

- part5.md:13 (0.09, Regular Expressions Equal Finite...): - Expression to automaton (if): for every regular expression R , build an NFA N with L(N) = L(R) . By the subset...
- part5.md:58 (0.07, Union): Slide 8 gives the general construction, from Sipser. Let N 1 = (Q 1, , 1, q 1, F 1) recognize A 1 and N 2 = (Q 2, ,...

### L7-13: NFA for a plus

Preview: [../../web-content/slides/L7-13.webp](../../web-content/slides/L7-13.webp). Content words: 7. Flags: check.

```text
Case 6
R = a+
∈
NFA N for L(R)
13 CS F351 Theory of Computation
```

Mapped to:

- part5.md:97: R + means one or more strings of L(R) in a row, so R + = RR . Slide 13 shows R = a + : A a B, with B accepting and an move from B back to A. It is the star construction without the new accepting...

Best unmarked candidates:

- part5.md:374 (0.58, Questions on Regular Expressions and...): The plus construction in use Build an NFA for a +b with the plus construction of Slide 13 and concatenation. Count...
- part5.md:38 (0.15, The Three Base Cases): - Case 3: R = a for a symbol a . Then L(R) = a . The NFA has a start state q 1 , an accept state q 2 and one move: N...

### L7-14: RE to NFA in stages: (ab + a)*

Preview: [../../web-content/slides/L7-14.webp](../../web-content/slides/L7-14.webp). Content words: 12.

```text
Example
Let's convert the regular expression (ab ∪ a)* to an NFA in a
sequence of stages.
14 8/21/2026
```

Mapped to:

- part5.md:111: Slide 14 converts (ab a) to an NFA in stages, from the inside out.
- part5.md:346: These questions convert in both directions on new inputs, change the order of elimination, and ask why the constructions are built the way they are.

Best unmarked candidates:

- part5.md:146 (0.17, Example: (a ∪ b)*aba): Find. The NFA, stage by stage, and its number of states.
- part5.md:287 (0.06, Example: Odd Number of 1s): shows the three stages.

### L7-15: RE to NFA in stages: (a + b)*aba

Preview: [../../web-content/slides/L7-15.webp](../../web-content/slides/L7-15.webp). Content words: 9.

```text
Example
Convert the regular expression (a ∪ b)∗aba to an NFA
15 8/21/2026
```

Mapped to:

- part5.md:140: The same stages work for any expression; the second example on the slides ends with a fixed word. Slide 15 converts (a b) aba , the strings that end in aba .

Best unmarked candidates:

- part5.md:113 (0.12, Example: (ab ∪ a)*): Slide 14 converts (ab a) to an NFA in stages, from the inside out.
- part5.md:117 (0.08, Example: (ab ∪ a)*): Find. An NFA for it, built stage by stage, and its number of states.

### L7-16: Converting DFA to RE

Preview: [../../web-content/slides/L7-16.webp](../../web-content/slides/L7-16.webp). Content words: 28.

```text
Converting DFA to RE
Theorem: If a language is regular, then it is described
by a regular expression.
Proof Idea: We break this procedure into two parts, using a new
type of finite automaton called a generalized nondeterministic
finite automaton, GNFA.
First we show how to convert DFAs into GNFAs, and
then GNFAs into regular expressions
16 8/21/2026
```

Mapped to:

- part5.md:159: The other direction is harder: a DFA can have loops inside loops, and a regular expression must describe every path through them. Slide 16 states: If a language is regular, then it is described by...

Best unmarked candidates:

- part5.md:575 (0.10, Quick Revision: Regular Expressions...): Term Also written as Defined at Card text :- :- :- :- generalized nondeterministic finite automaton GNFA; GNFAs;...
- part5.md:24 (0.10, Converting a Regular Expression to...): In this chapter the slides write union with + on some slides and on others; these notes write for union and keep +...

### L7-17: Generalized NFA (GNFA)

Preview: [../../web-content/slides/L7-17.webp](../../web-content/slides/L7-17.webp). Content words: 32.

```text
Generalized NFA (GNFA)
A NFA wherein the transition arrows may have any regular
expressions as labels.
Reads blocks of symbols from the input, not necessarily just one symbol.
Moves along a transition arrow connecting two states by reading a block of
symbols from the input, which themselves constitute a string described by
the regular expression on that arrow.
It accepts its input if its processing can cause the GNFA to
be in an accept state at the end of the input.
17 8/21/2026
```

Mapped to:

- part5.md:163: Generalized NFAs (GNFAs) need a new kind of label. An NFA's arrows are labelled with single symbols or . A GNFA allows any regular expression as a label.

Best unmarked candidates:

- part5.md:219 (0.12, The Formal Definition): Slide 29 defines acceptance: a GNFA accepts w if w can be written as w = w 1w 2 w k , each w i , and there are...
- part5.md:575 (0.11, Quick Revision: Regular Expressions...): Term Also written as Defined at Card text :- :- :- :- generalized nondeterministic finite automaton GNFA; GNFAs;...

### L7-18: Generalized NFA (GNFA)

Preview: [../../web-content/slides/L7-18.webp](../../web-content/slides/L7-18.webp). Content words: 20. Flags: check.

```text
Generalized NFA (GNFA)
A GNFA is a NFA with the transitions being labelled by regular
expressions.
For visualizing the property of GNF, we can remove the self transitions from state A and B and the
revised label of transition from A to B will become (bb)*.(a*b).(a + bb)*
18 8/21/2026
```

Mapped to:

- part5.md:171: A loop on a GNFA state can be folded into the arrows around it, and this is the whole trick of the method. Slide 18 shows a GNFA with start state A and accept state B. A has a loop labelled bb ,...

Best unmarked candidates:

- part5.md:496 (0.57, Questions on Regular Expressions and...): Accepting by blocks Show that the GNFA of Slide 18 (A loop bb , A to B a b , B loop a bb , start A, accept B)...
- part5.md:500 (0.55, Questions on Regular Expressions and...): Given. The GNFA of Slide 18 and the acceptance rule of Slide 29: w = w 1 w k , states q 0 = A, , q k = B , and each...

### L7-19: Properties of GNFA

Preview: [../../web-content/slides/L7-19.webp](../../web-content/slides/L7-19.webp). Content words: 28.

```text
Properties of GNFA
GNFAs always have a special form that meets
the following conditions.
1. The start state has transition arrows
going to every other state but no
arrows coming in from any other state.
2. There is only a single accept state, and
it has arrows coming in from every
other state but no arrows going to any
other state. Furthermore, the accept
state is not the same as the start state.
3. (Optional) Except for the start and
accept states, one arrow goes from
every state to every other state and
also from each state to itself.
19 8/21/2026
```

Mapped to:

- part5.md:181: Elimination is simplest when the GNFA has a tidy shape. Slide 19 lists it:

Best unmarked candidates:

- part5.md:475 (0.58, Questions on Regular Expressions and...): Ripping one state of the special-form GNFA In the GNFA of Slide 19, rip the state q 1 . Give the new labels of every...
- part5.md:479 (0.52, Questions on Regular Expressions and...): Given. The GNFA of Slide 19: q start q 0 : ab ; q start q 1 : ; q start q accept : b ; q 0 loop aa ; q 0 q 1 : a ; q...

### L7-20: Properties of GNFA…

Preview: [../../web-content/slides/L7-20.webp](../../web-content/slides/L7-20.webp). Content words: 22. Flags: check.

```text
Properties of GNFA…
GNFA has a unique accept state.
If multiple accept states are already there, include a new accept state and include
epsilon transitions from the set of old accept states to this new accept state.
Also, make old accept states as non-accept states.
GNFA has an unique start state
If there is a start state which has incoming transitions from other state, include a
new start state and include epsilon transitions from the new start state to the old
start state.
There are no incoming transitions to the start state and no outgoing transitions
from an accept state.
20 8/21/2026
```

Mapped to:

- part5.md:199: Slide 20 says how to reach this form:

Best unmarked candidates:

- part5.md:175 (0.09, A Two-State GNFA): (bb) , a b , (a bb)
- part5.md:191 (0.08, The Special Form): l7-special-form A GNFA in the special form (L7-19): the start state has only outgoing arrows, the single accept...

### L7-21: Algorithmic Steps for Conversion for FA to GNFA

Preview: [../../web-content/slides/L7-21.webp](../../web-content/slides/L7-21.webp). Content words: 44. Flags: check.

```text
Algorithmic Steps for Conversion for FA to GNFA
Create new start state s and new accepting state t.
Step 1
Add ∈ transition from s to old start state.
Step 2
Add ∈ transitions from old accept state(s) to t.
Step 3
If any arrows have multiple labels (or if there are multiple arrows going between the same two states in the
Step 4 same direction), we replace each with a single arrow whose label is the union of the previous labels.
start equation empty
set
Optionally, we add arrows labeled ∅; between the states that had no arrows.
Step 5
Delete states (except s and t) one at a time. Replace the resulting transitions with suitable labels
Step 6 as described further.
Repeat the step 6 until all states (except s and t) gets deleted.
Step 7
21 8/21/2026
```

Mapped to:

- part5.md:221: Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and S and D in the drawn examples (these notes use S and D).

Best unmarked candidates:

- part5.md:203 (0.07, The Special Form): - A unique accept state. If there are several accept states, add a new accept state, add arrows from every old...
- part5.md:185 (0.05, The Special Form): 1. The start state has arrows going to every other state but no arrows coming in. So no path ever returns to the...

### L7-22: Ripping one state

Preview: [../../web-content/slides/L7-22.webp](../../web-content/slides/L7-22.webp). Content words: 8. Flags: check.

```text
More About Step 6
On removing the state RIP
22 8/21/2026
```

Mapped to:

- part5.md:237: Ripping a state must keep every path that went through it. Slide 22 shows the rule for one pair of states. Suppose the state being removed is RIP, and for two remaining states A and B:

Best unmarked candidates:

- part5.md:266 (0.09, Why the Process Ends): Slide 23 argues that the steps always finish. Say the GNFA has k states. It has a start state and an accept state,...
- part5.md:475 (0.08, Questions on Regular Expressions and...): Ripping one state of the special-form GNFA In the GNFA of Slide 19, rip the state q 1 . Give the new labels of every...

### L7-23: Stages in converting a DFA to RE

Preview: [../../web-content/slides/L7-23.webp](../../web-content/slides/L7-23.webp). Content words: 30. Flags: check.

```text
Stages in converting a DFA to RE
Assume GNFA has k states. Then, because a GNFA must have a start and
an accept state and they must be different from each other, we know that k
> 2.
If k > 2, we construct an equivalent GNFA with k − 1 states. This step can
be repeated on the new GNFA until it is reduced to two states. If k = 2, the
GNFA has a single arrow that goes from the start state to the accept state.
The label of this arrow is the equivalent regular expression.
23 8/21/2026
```

Mapped to:

- part5.md:264: Slide 23 argues that the steps always finish. Say the GNFA has k states. It has a start state and an accept state, and they are different, so k 2 . The slide writes " k > 2 " here, a slip: it must...

Best unmarked candidates:

- part5.md:567 (0.10, Quick Revision: Regular Expressions...): DFA to expression - A GNFA labels arrows with ==regular expressions==; its start has ==no incoming== arrows and its...
- part5.md:117 (0.09, Example: (ab ∪ a)*): Find. An NFA for it, built stage by stage, and its number of states.

### L7-24: State elimination example 1: the DFA

Preview: [../../web-content/slides/L7-24.webp](../../web-content/slides/L7-24.webp). Content words: 9. Flags: check.

```text
Example
Convert the following DFA into regular expression
24 8/21/2026
```

Mapped to:

- part5.md:268: The first worked example has only two states, so two rips finish it. Slide 24 converts a DFA in which A, the start, loops on 0 and goes to B on 1, and B, accepting, loops on 0 and goes back to A...

Best unmarked candidates:

- part5.md:427 (0.58, Questions on Regular Expressions and...): Does the order of elimination matter For the DFA of Slide 24 (odd number of 1s), rip B first and then A. Compare...
- part5.md:223 (0.21, State Elimination): Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and...

### L7-25: DFA to RE example 1: the GNFA with new start and accept states

Preview: [../../web-content/slides/L7-25.webp](../../web-content/slides/L7-25.webp). Content words: 4. Flags: needs eyes, check.

```text
Example…
∈ ∈
25 8/21/2026
```

Mapped to:

- part5.md:272: Given. The DFA: A 0 A , A 1 B , B 0 B , B 1 A ; start A, accept B.

Best unmarked candidates:

- part5.md:161 (0.07, From a DFA to a Regular Expression): The other direction is harder: a DFA can have loops inside loops, and a regular expression must describe every path...
- part5.md:223 (0.06, State Elimination): Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and...

### L7-26: DFA to RE example 1: removing A

Preview: [../../web-content/slides/L7-26.webp](../../web-content/slides/L7-26.webp). Content words: 5. Flags: needs eyes, check.

```text
Example…
∈ ∈
Removing A
∈
26 8/21/2026
```

Mapped to:

- part5.md:272: Given. The DFA: A 0 A , A 1 B , B 0 B , B 1 A ; start A, accept B.

Best unmarked candidates:

- part5.md:9 (0.04, Regular Expressions Equal Finite...): Slide 2 states the theorem: A language L is regular if and only if L = L(R) for some regular expression R. Recall...
- part5.md:575 (0.02, Quick Revision: Regular Expressions...): Term Also written as Defined at Card text :- :- :- :- generalized nondeterministic finite automaton GNFA; GNFAs;...

### L7-27: DFA to RE example 1: removing B

Preview: [../../web-content/slides/L7-27.webp](../../web-content/slides/L7-27.webp). Content words: 5. Flags: needs eyes, check.

```text
Example…
∈
Removing B
27 8/21/2026
```

Mapped to:

- part5.md:272: Given. The DFA: A 0 A , A 1 B , B 0 B , B 1 A ; start A, accept B.

Best unmarked candidates:

- part5.md:144 (0.06, Example: (a ∪ b)*aba): Given. The expression (a b) aba over a, b .
- part5.md:115 (0.06, Example: (ab ∪ a)*): Given. The expression (ab a) over a, b .

### L7-28: Generalized NFA (GNFA)…

Preview: [../../web-content/slides/L7-28.webp](../../web-content/slides/L7-28.webp). Content words: 28.

```text
Generalized NFA (GNFA)…
It is represented by 5 tuples N = (Q, Σ, δ, qstart, qaccept) where
Q: Finite Set of States
Σ: Input Alphabet
δ: Transition Function i.e. (Q - {qaccept }) × (Q - {qstart }) → ℛ
qstart is the Start State
qaccept is the Accept State
The symbol ℛ is the collection of all regular expressions over the
alphabet , and qstart and qaccept are the start and accept states.
If (qi, qj) = 𝑹, the arrow from state qi to state qj has the regular
expression 𝑹 as its label.
28 8/21/2026
```

Mapped to:

- part5.md:207: Slide 28 defines a GNFA as a 5 tuple (Q, , , q start , q accept ) , where Q is a finite set of states, the input alphabet, and

Best unmarked candidates:

- part5.md:165 (0.14, Generalized NFAs): Generalized NFAs (GNFAs) need a new kind of label. An NFA's arrows are labelled with single symbols or . A GNFA...
- part5.md:167 (0.12, Generalized NFAs): The slide writes: A NFA wherein the transition arrows may have any regular expressions as labels. Such a machine...

### L7-29: Generalized NFA (GNFA)…

Preview: [../../web-content/slides/L7-29.webp](../../web-content/slides/L7-29.webp). Content words: 30. Flags: check.

```text
Generalized NFA (GNFA)…
A GNFA is said to accept a string w in Σ* if w can be written
as w = w1 w2---wk and ∃ states q0, q1, --- qk in the GNFA s.t.
q0 is the initial state
qk is the accept state
∀i if Ri is label on the transition qi-1 to qi, then wi ∈ L(Ri)
Infact, all standard DFA transitions are generalized transitions
with regular expressions of a single symbol.
29 8/21/2026
```

Mapped to:

- part5.md:217: Slide 29 defines acceptance: a GNFA accepts w if w can be written as w = w 1w 2 w k , each w i , and there are states q 0, q 1, , q k with q 0 = q start , q k = q accept , and, for every i , w i...

Best unmarked candidates:

- part5.md:496 (0.54, Questions on Regular Expressions and...): Accepting by blocks Show that the GNFA of Slide 18 (A loop bb , A to B a b , B loop a bb , start A, accept B)...
- part5.md:500 (0.53, Questions on Regular Expressions and...): Given. The GNFA of Slide 18 and the acceptance rule of Slide 29: w = w 1 w k , states q 0 = A, , q k = B , and each...

### L7-30: State elimination example 2: the DFA

Preview: [../../web-content/slides/L7-30.webp](../../web-content/slides/L7-30.webp). Content words: 9. Flags: check.

```text
More Examples
Convert the following DFA into regular expression
30 8/21/2026
```

Mapped to:

- part5.md:301: The second example has two accept states and three inner states, so it needs a merge and three rips. Slide 30 converts a DFA over p, q . A, the start, goes to B on p and on q ; B loops on p and...

Best unmarked candidates:

- part5.md:223 (0.22, State Elimination): Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and...
- part5.md:225 (0.19, State Elimination): From a finite automaton to a regular expression The input is a DFA or NFA. The output is one regular expression. 1....

### L7-31: DFA to RE example 2: the GNFA with new start and accept states

Preview: [../../web-content/slides/L7-31.webp](../../web-content/slides/L7-31.webp). Content words: 4. Flags: needs eyes, check.

```text
Example…
∈
∈
∈
31 8/21/2026
```

Mapped to:

- part5.md:305: Given. The DFA: A p, q B , B p B , B q C , C q B , C p A ; start A; accept A and C.

Best unmarked candidates:

- part5.md:161 (0.07, From a DFA to a Regular Expression): The other direction is harder: a DFA can have loops inside loops, and a regular expression must describe every path...
- part5.md:223 (0.06, State Elimination): Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and...

### L7-32: DFA to RE example 2: removing A

Preview: [../../web-content/slides/L7-32.webp](../../web-content/slides/L7-32.webp). Content words: 5. Flags: needs eyes, check.

```text
Example…
Removing A
∈
∈
∈
p +∈
∈
32 8/21/2026
```

Mapped to:

- part5.md:305: Given. The DFA: A p, q B , B p B , B q C , C q B , C p A ; start A; accept A and C.

Best unmarked candidates:

- part5.md:9 (0.03, Regular Expressions Equal Finite...): Slide 2 states the theorem: A language L is regular if and only if L = L(R) for some regular expression R. Recall...
- part5.md:303 (0.02, Example: A Three-State DFA over {p, q}): The second example has two accept states and three inner states, so it needs a merge and three rips. Slide 30...

### L7-33: DFA to RE example 2: removing B

Preview: [../../web-content/slides/L7-33.webp](../../web-content/slides/L7-33.webp). Content words: 5. Flags: needs eyes, check.

```text
Example…
Removing B
∈
∈
p +∈
p +∈
33 8/21/2026
```

Mapped to:

- part5.md:305: Given. The DFA: A p, q B , B p B , B q C , C q B , C p A ; start A; accept A and C.

Best unmarked candidates:

- part5.md:274 (0.06, Example: Odd Number of 1s): Given. The DFA: A 0 A , A 1 B , B 0 B , B 1 A ; start A, accept B.
- part5.md:144 (0.06, Example: (a ∪ b)*aba): Given. The expression (a b) aba over a, b .

### L7-34: State elimination example 2: removing C

Preview: [../../web-content/slides/L7-34.webp](../../web-content/slides/L7-34.webp). Content words: 5. Flags: check.

```text
Example…
Removing C
∈ ∈ + (( p + q) p * q)((q + ( p.( p + q)) p * q)) * . ( p +∈)
p +∈
34 8/21/2026
```

Mapped to:

- part5.md:305: Given. The DFA: A p, q B , B p B , B q C , C q B , C p A ; start A; accept A and C.

Best unmarked candidates:

- part5.md:223 (0.16, State Elimination): Now the conversion itself. Slide 21 lists seven steps; the new start and accept states are called s and t there, and...
- part5.md:303 (0.16, Example: A Three-State DFA over {p, q}): The second example has two accept states and three inner states, so it needs a merge and three rips. Slide 30...

### L9-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L9-1.webp](../../web-content/slides/L9-1.webp). Content words: 20. Flags: check.

```text
CS F351 Theory of Computation
Closure under Regular Operations
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part6.md:1: You can now build a finite automaton for a language. You also know that deterministic finite automata (DFAs) and nondeterministic finite automata (NFAs) recognize the same languages, by the subset...

Best unmarked candidates:

- part6.md:23 (0.06, What Closure Means): This chapter shows closure under eight operations: union, concatenation, star, complement, intersection, difference,...
- part6.md:234 (0.05, Intersection): 1. L 1 and L 2 are regular, by closure under complement. 2. L 1 L 2 is regular, by closure under union. 3. Its...

### L9-2: Closure Properties under Regular Operations

Preview: [../../web-content/slides/L9-2.webp](../../web-content/slides/L9-2.webp). Content words: 18.

```text
Closure Properties under Regular Operations
Closure properties on regular languages are defined as
certain operations on regular language which are
guaranteed to produce regular language.
Closure refers to some operation on a language, resulting in
a new language that is of same "type" as originally
operated on i.e., regular.
2
```

Mapped to:

- part6.md:5: Add two whole numbers and you always get a whole number. Divide them and you may not: 1 / 2 is not whole. Mathematicians say the whole numbers are closed under addition but not under division....

Best unmarked candidates:

- part6.md:672 (0.14, Quick Revision: Closure Properties): Facts to recall - Closure means the operation is ==guaranteed== to give a regular language for every regular input....
- part6.md:680 (0.12, Quick Revision: Closure Properties): Term Also written as Defined at Card text :- :- :- :- closed under closure property; closure properties; closed...

### L9-3: Closure Properties of Regular Language

Preview: [../../web-content/slides/L9-3.webp](../../web-content/slides/L9-3.webp). Content words: 14.

```text
Closure Properties of Regular Language
Theorem: If L1 and L2 are regular language, then
L1 ∪ L2, L1 . L2 and L1* are also regular.
For a regular language, we can assume that there is a
NFA accepting it with a unique start and accept state.
3
```

Mapped to:

- part6.md:25: Part 4 defined the three regular operations on languages: union, concatenation and star. A string of L 1 L 2 is a string of L 1 followed by a string of L 2 . A string of L 1 is zero or more...
- part6.md:441: These questions try the constructions on new machines. They also use closure as a tool, to show that a language is not regular.

Best unmarked candidates:

- part6.md:222 (0.30, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:15 (0.24, What Closure Means): Closure properties on regular languages are defined as certain operations on regular language which are guaranteed...

### L9-4: Constructive Proof

Preview: [../../web-content/slides/L9-4.webp](../../web-content/slides/L9-4.webp). Content words: 26. Flags: check.

```text
Constructive Proof
Assume L1 and L2 are the regular languages for NFA
N1 and N2 respectively.
Similarly, consider q1 and q2 are the initial states whereas, f1 and
f2 are the accept states of N1 and N2 respectively.
Hence, L1 = L (N1) and L2 = L (N2)
4 CS F351 Theory of Computation
```

Mapped to:

- part6.md:35: The constructions are easiest to draw when each NFA has exactly one start state and exactly one accept state. The slide says: For a regular language, we can assume that there is a NFA accepting it...

Best unmarked candidates:

- part6.md:222 (0.14, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:29 (0.08, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-5: Closure Properties: Union

Preview: [../../web-content/slides/L9-5.webp](../../web-content/slides/L9-5.webp). Content words: 10. Flags: check.

```text
Closure Properties: Union
NFA for L1 ∈ ∈
∈ ∈
NFA for L1 + L2
NFA for L2
5 CS F351 Theory of Computation
```

Mapped to:

- part6.md:53: A string is in L 1 L 2 when it is in L 1 or in L 2 . Run on a string, the new machine does not know in advance which of the two it is. So it guesses: at the start it jumps, without reading...

Best unmarked candidates:

- part6.md:222 (0.19, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:29 (0.15, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-6: Closure Properties: Concatenation

Preview: [../../web-content/slides/L9-6.webp](../../web-content/slides/L9-6.webp). Content words: 10. Flags: check.

```text
Closure Properties: Concatenation
NFA for L1 NFA for L2
∈ ∈ ∈
NFA for L1 . L2
6 CS F351 Theory of Computation
```

Mapped to:

- part6.md:94: A string is in L 1 L 2 when it splits into two pieces, the first in L 1 and the second in L 2 . The new machine has to find the split point. It runs N 1 on the start of the string. Whenever N 1 is...

Best unmarked candidates:

- part6.md:222 (0.18, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:29 (0.15, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-7: Closure Properties: Kleene Star

Preview: [../../web-content/slides/L9-7.webp](../../web-content/slides/L9-7.webp). Content words: 10. Flags: check.

```text
Closure Properties: Kleene Star
NFA for L1 = a
∈
∈ ∈
∈
NFA for L1 = a*
7 CS F351 Theory of Computation
```

Mapped to:

- part6.md:136: A string is in L 1 when it is made of zero or more pieces, each in L 1 . Zero pieces gives the empty string ε, so ε is always in L 1 . The new machine runs N 1 on the first piece; each time N 1...

Best unmarked candidates:

- part6.md:672 (0.09, Quick Revision: Closure Properties): Facts to recall - Closure means the operation is ==guaranteed== to give a regular language for every regular input....
- part6.md:659 (0.09, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...

### L9-8: More Closure Properties: Complement

Preview: [../../web-content/slides/L9-8.webp](../../web-content/slides/L9-8.webp). Content words: 8. Flags: check.

```text
More Closure Properties: Complement
Complement of L is
L` = Σ* - L
If L is regular then L` is also regular.
CS F351 Theory of Computation
8
```

Mapped to:

- part6.md:186: Union, concatenation and star were built with NFAs. The next three operations, complement, intersection and difference, are about strings that are not accepted, and an NFA is awkward there. An NFA...

Best unmarked candidates:

- part6.md:234 (0.23, Intersection): 1. L 1 and L 2 are regular, by closure under complement. 2. L 1 L 2 is regular, by closure under union. 3. Its...
- part6.md:659 (0.20, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...

### L9-9: Closure Properties: Complement

Preview: [../../web-content/slides/L9-9.webp](../../web-content/slides/L9-9.webp). Content words: 12. Flags: check.

```text
Closure Properties: Complement
Let D = (Q, Σ, δ, q0, F) be some DFA for L
We can also construct a DFA D` for L` where
D` = (Q, Σ, δ, q0, Q - F)
CS F351 Theory of Computation
9
```

Mapped to:

- part6.md:194: Slide L9-9 gives the construction. Let D = (Q, Σ, δ, q0, F) be some DFA for L. Then D = (Q, Σ, δ, q0, Q − F) is a DFA for L . Everything is kept except the accept states, which become all the...

Best unmarked candidates:

- part6.md:659 (0.15, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...
- part6.md:258 (0.15, Intersection): Find. The product DFA for L(D 1) L(D 2) , and its verdict on abab and ab .

### L9-10: Closure Properties: Intersection

Preview: [../../web-content/slides/L9-10.webp](../../web-content/slides/L9-10.webp). Content words: 11. Flags: check.

```text
Closure Properties: Intersection
A ∩ B = { x | x ∈ A and x ∈ B}
If L1 and L2 are regular, then L1 ∩ L2 is also
regular.
CS F351 Theory of Computation
10
```

Mapped to:

- part6.md:218: The intersection of two languages holds the strings that are in both. Slide L9-10 writes A ∩ B = x x ∈ A and x ∈ B , where ∈ means "is an element of". It then states:

Best unmarked candidates:

- part6.md:292 (0.32, Difference): The difference A - B holds the strings of A that are not in B . Slide L9-12 writes A − B = x x ∈ A and x ∉ B . Being...
- part6.md:29 (0.15, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-11: Closure Properties: Intersection

Preview: [../../web-content/slides/L9-11.webp](../../web-content/slides/L9-11.webp). Content words: 18. Flags: check.

```text
Closure Properties: Intersection
− −
L1∩ L2 = L1∪ L2
− −
L1 and L2 are regular under complement
− −
L1∪ L2 are also regular under union
− −
Hence, L1∪ L2 is also regular.
Hence, regular languages are closed under intersection operation.
CS F351 Theory of Computation
11
```

Mapped to:

- part6.md:224: Slide L9-11 proves it without building anything new, using De Morgan's law : the intersection is the complement of the union of the complements,

Best unmarked candidates:

- part6.md:222 (0.39, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:29 (0.21, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-12: Closure Properties: Set Difference

Preview: [../../web-content/slides/L9-12.webp](../../web-content/slides/L9-12.webp). Content words: 12. Flags: check.

```text
Closure Properties: Set Difference
A - B = { x | x ∈ A and x ∉ B}
A− B = A∩ B
If L1 and L2 are regular, then L1 - L2 is also
regular.
L1− L2 = L1∩ L2
CS F351 Theory of Computation
12
```

Mapped to:

- part6.md:290: The difference A - B holds the strings of A that are not in B . Slide L9-12 writes A − B = x x ∈ A and x ∉ B . Being "not in B " means being in B , so the slide rewrites it as an intersection: A -...

Best unmarked candidates:

- part6.md:222 (0.40, Intersection): If L1 and L2 are regular, then L1 ∩ L2 is also regular.
- part6.md:29 (0.18, Union, Concatenation and Star): Slide L9-3 states the answer. Theorem: If L1 and L2 are regular language, then L1 ∪ L2, L1 . L2 and L1 are also...

### L9-13: Closure Properties: Reversal

Preview: [../../web-content/slides/L9-13.webp](../../web-content/slides/L9-13.webp). Content words: 14. Flags: check.

```text
Closure Properties: Reversal
Let w = a1 a2 ---- an be a string then rev (w) = an
an-1---- a1
For a language L ⊆ Σ*,
rev(L) = {w∈Σ* | rev(w) ∈ L}
CS F351 Theory of Computation
13
```

Mapped to:

- part6.md:302: The last operations change the strings themselves. Reversal reads every string backwards. A homomorphism replaces each symbol by a string. Between them, the slides look at one operation that does...

Best unmarked candidates:

- part6.md:680 (0.17, Quick Revision: Closure Properties): Term Also written as Defined at Card text :- :- :- :- closed under closure property; closure properties; closed...
- part6.md:659 (0.16, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...

### L9-14: Closure Properties: Reversal

Preview: [../../web-content/slides/L9-14.webp](../../web-content/slides/L9-14.webp). Content words: 14. Flags: check.

```text
Closure Properties: Reversal
If L is regular then, rev(L) is also regular.
Let D = (Q, Σ, δ, q0, F) be some DFA for L
CS F351 Theory of Computation
14
```

Mapped to:

- part6.md:312: Slide L9-14 states: If L is regular then, rev(L) is also regular. It starts from a DFA D = (Q, , , q 0, F) for L . The idea: an accepting run of D goes from q 0 to a state of F . Run it backwards,...

Best unmarked candidates:

- part6.md:196 (0.21, Complement): Slide L9-9 gives the construction. Let D = (Q, Σ, δ, q0, F) be some DFA for L. Then D = (Q, Σ, δ, q0, Q − F) is a...
- part6.md:659 (0.17, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...

### L9-15: Closure Properties: Reversal

Preview: [../../web-content/slides/L9-15.webp](../../web-content/slides/L9-15.webp). Content words: 11. Flags: check.

```text
Closure Properties: Reversal
N` = (Q`, Σ, δ`, q0`, F`) where
Q` = Q ∪ {q1}
δ`(q,a) = {r | δ(r,a) = q }
δ`(q1,∈) = {A | A ∈ F}
F` = {q0}
Then L(N`) = rev (L)
∈
∈
15
CS F351 Theory of Computation
```

Mapped to:

- part6.md:320: Slide L9-15 draws a part of a DFA N and its reversal N' , and gives the formal definition. N = (Q , Σ, δ , q0 , F ) where:

Best unmarked candidates:

- part6.md:659 (0.19, Quick Revision: Closure Properties): The constructions Operation Start from Construction Where :- :- :- :- L 1 L 2 NFAs new start q with ε moves to == q...
- part6.md:680 (0.14, Quick Revision: Closure Properties): Term Also written as Defined at Card text :- :- :- :- closed under closure property; closure properties; closed...

### L9-16: Closure Properties: Subset Operation

Preview: [../../web-content/slides/L9-16.webp](../../web-content/slides/L9-16.webp). Content words: 15.

```text
Closure Properties: Subset Operation
Regular languages are not closed under subset
operation
The subset of a language may or may not be regular.
a*b* ⊆ (a + b)*
anbn | n ≥ 1 is not regular
16 CS F351 Theory of Computation
```

Mapped to:

- part6.md:371: Not every operation keeps a language regular. Slide L9-16 says Regular languages are not closed under subset operation , and explains: The subset of a language may or may not be regular.

Best unmarked candidates:

- part6.md:680 (0.16, Quick Revision: Closure Properties): Term Also written as Defined at Card text :- :- :- :- closed under closure property; closure properties; closed...
- part6.md:9 (0.15, What Closure Means): Closed under an operation The regular languages are closed under an operation when that operation, applied to...

### L9-17: Closure Properties: Homomorphism

Preview: [../../web-content/slides/L9-17.webp](../../web-content/slides/L9-17.webp). Content words: 15. Flags: check.

```text
Closure Properties: Homomorphism
Let Σ, γ be two alphabets
A homomorphism is a map
h: Σ →γ*
Let w = a1 a2 a3---an be a string in Σ*.Then, h(w) =
h(a1)h(a2)----h(an)
17 CS F351 Theory of Computation
```

Mapped to:

- part6.md:391: A homomorphism is a code that replaces every symbol by a fixed string. Slide L9-17 takes two alphabets, Σ and Γ (the slide prints the second as γ). A homomorphism is a map h: Σ → Γ : it gives each...

Best unmarked candidates:

- part6.md:411 (0.20, Closure under Homomorphism): If L is a regular language, and h is a homomorphism on its alphabet, then h(L) = h(w) w is in L is also a regular...
- part6.md:405 (0.17, Homomorphism): For a language L , h(L) = h(w) w L is the set of codes of its strings.

### L9-18: Closure Properties: Homomorphism

Preview: [../../web-content/slides/L9-18.webp](../../web-content/slides/L9-18.webp). Content words: 19. Flags: check.

```text
Closure Properties: Homomorphism
A homomorphism on an alphabet is a function that
gives a string for each symbol in that alphabet.
Example: h(0) = ab; h(1) = ε .
Extend to strings by h(a1…an) = h(a1)…h(an).
Example: h(01010) = ababab.
CS F351 Theory of Computation
18
```

Mapped to:

- part6.md:395: Slide L9-18 says it again in words:

Best unmarked candidates:

- part6.md:672 (0.23, Quick Revision: Closure Properties): Facts to recall - Closure means the operation is ==guaranteed== to give a regular language for every regular input....
- part6.md:411 (0.20, Closure under Homomorphism): If L is a regular language, and h is a homomorphism on its alphabet, then h(L) = h(w) w is in L is also a regular...

### L9-19: Closure under Homomorphism

Preview: [../../web-content/slides/L9-19.webp](../../web-content/slides/L9-19.webp). Content words: 18.

```text
Closure under Homomorphism
If L is a regular language, and h is a homomorphism on its
alphabet, then h(L) = {h(w) | w is in L} is also a regular
language.
Proof: Let E be a regular expression for L.
Apply h to each symbol in E. Language of resulting RE is h(L).
CS F351 Theory of Computation
19
```

Mapped to:

- part6.md:407: If L is regular, is the set of its codes regular? Slide L9-19 says yes:

Best unmarked candidates:

- part6.md:439 (0.42, Closure under Homomorphism): Answer. A regular expression for h(L) is (ab) .
- part6.md:423 (0.38, Closure under Homomorphism): Find. A regular expression for h(L) , as simple as possible.

### L9-20: Closure under Homomorphism

Preview: [../../web-content/slides/L9-20.webp](../../web-content/slides/L9-20.webp). Content words: 15. Flags: check.

```text
Closure under Homomorphism
Let h(0) = ab; h(1) = ∈.
Let L be the language of regular expression 01* +
10*.
Then, h(L) is the language of regular expression ab∈* +
∈(ab)*.
CS F351 Theory of Computation
20
```

Mapped to:

- part6.md:419: Given. Slide L9-20 : h(0) = ab and h(1) = , and L is the language of the regular expression 01 10 . The slide writes 01 + 10 .

Best unmarked candidates:

- part6.md:439 (0.45, Closure under Homomorphism): Answer. A regular expression for h(L) is (ab) .
- part6.md:411 (0.39, Closure under Homomorphism): If L is a regular language, and h is a homomorphism on its alphabet, then h(L) = h(w) w is in L is also a regular...

### L9-21: Closure under Homomorphism

Preview: [../../web-content/slides/L9-21.webp](../../web-content/slides/L9-21.webp). Content words: 16. Flags: check.

```text
Closure under Homomorphism
ab∈* + ∈(ab)* can be simplified.
∈* = ∈, so ab∈* = ab∈
∈ is the identity under concatenation.
That is, ∈E = E∈ = E for any RE E.
Thus, ab∈* + ∈(ab)* = ab∈ + ∈
(ab)* = ab + (ab)*.
Finally, L(ab) is contained in L((ab)*), so a RE for h(L) is (ab)*.
CS F351 Theory of Computation
21
```

Mapped to:

- part6.md:433: Slide L9-21 does these steps in its bullets. One equation there is split across two bullets. The bullet Thus, abε + ε(ab) = abε + ε continues in the next bullet, (ab) = ab + (ab) . Together they...

Best unmarked candidates:

- part6.md:427 (0.36, Closure under Homomorphism): 1. Substitute. 0 becomes ab and 1 becomes , so 01 10 becomes ab (ab) . The 0 under the star is replaced by ab as one...
- part6.md:415 (0.32, Closure under Homomorphism): Proof: Let E be a regular expression for L. Apply h to each symbol in E. Language of resulting RE is h(L).

### L10-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L10-1.webp](../../web-content/slides/L10-1.webp). Content words: 18. Flags: check.

```text
CS F351 Theory of Computation
Minimization of DFA
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part7.md:1: Two Deterministic Finite Automata (DFA) can accept exactly the same language while one of them has many more states than it needs. This chapter shows how to find the states that do the same job...

Best unmarked candidates:

- part7.md:466 (0.02, Quick Revision: Minimization of DFA): Results DFA States before States after Where :- :-: :-: :- Slide 5 4 ==3==: q 0q 2 merged Example Slide 12 3 ==2==:...
- part7.md:459 (0.02, Quick Revision: Minimization of DFA): The algorithm - E 0 : ==accept states== in one class, the rest in another. Algorithm - p, q stay together in E k+1...

### L10-2: Recap…

Preview: [../../web-content/slides/L10-2.webp](../../web-content/slides/L10-2.webp). Content words: 27.

```text
Recap…
Automata and algebraic models: DFA, NFA, regular expressions.
Regular languages: All these models accept the same class of
languages.
Conversions: from NFA to DFA (Subset construction, Regular
expressions to NFA, DFA to regular expressions (GNFA)
Closure Properties: under union, star, intersection, difference,
complementation, reversal, subset
2 8/25/2026
```

Mapped to:

- part7.md:5: Slide 2 recalls where the course stands before minimization. Each point is taught in its own chapter:

Best unmarked candidates:

- part7.md:140 (0.04, A Three-State Example): 2. E 1 ( Slide 13 ). A class with one state cannot split, so only q 1, q 2 is checked. On 0, q 1 goes to q 0 and q 2...
- part7.md:158 (0.03, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...

### L10-3: DFA Minimization

Preview: [../../web-content/slides/L10-3.webp](../../web-content/slides/L10-3.webp). Content words: 21.

```text
DFA Minimization
Every DFA accepts a unique language.
But in general, there may be many DFAs for a given language.
In practice, we are interested in DFA with the
minimal number of states.
CS F351 Theory of Computation
3
```

Mapped to:

- part7.md:14: A DFA built by a construction, such as the subset construction, often has states that repeat each other's work. Every extra state costs memory in a program and wires in a circuit.

Best unmarked candidates:

- part7.md:475 (0.11, Quick Revision: Minimization of DFA): Term Also written as Defined at Card text :- :- :- :- minimal DFA minimal DFAs l10-why A DFA with the fewest states...
- part7.md:466 (0.10, Quick Revision: Minimization of DFA): Results DFA States before States after Where :- :-: :-: :- Slide 5 4 ==3==: q 0q 2 merged Example Slide 12 3 ==2==:...

### L10-4: How to decide which states to Collapse?

Preview: [../../web-content/slides/L10-4.webp](../../web-content/slides/L10-4.webp). Content words: 23. Flags: check.

```text
How to decide which states to Collapse?
Two states can be merged if they behave similarly (in terms
of language acceptance) for the same input string
Starting from respective states, with the same input string,
either both lead to respective accept states or none lead to
respective non-accept states
CS F351 Theory of Computation
4
```

Mapped to:

- part7.md:20: Two states can be merged when nobody reading the input could ever tell which of the two the machine is in. Slide 4 says: two states can be merged if they behave the same, in terms of acceptance,...

Best unmarked candidates:

- part7.md:26 (0.06, A Four-State Example): Slide 5 gives a small DFA in which two states can be merged. Its start state is q 0 and its only accept state is q 3 :
- part7.md:52 (0.04, A Four-State Example): The merged state takes the moves both states shared, and every arrow that entered q 0 or q 2 now enters q 0q 2 . The...

### L10-5: Example

Preview: [../../web-content/slides/L10-5.webp](../../web-content/slides/L10-5.webp). Content words: 26. Flags: check.

```text
Example
Here, states, q0 and q2 shows the same behavior: - For each input
alphabet, both go to the same state: with 1 to q3 and with 0 to q1 . Hence,
q0 and q2 are equivalent.
However, states, q2 and q3 are not showing similar behavior: - since, q2
on 1 going to accept state q3 whereas, q3 on 1 going to non-accept state q1.
Hence, q2 and q3 are not equivalent states.
5 CS F351 Theory of Computation
```

Mapped to:

- part7.md:24: Slide 5 gives a small DFA in which two states can be merged. Its start state is q 0 and its only accept state is q 3 :

Best unmarked candidates:

- part7.md:44 (0.55, A Four-State Example): l10-four-state The DFA of Slide 5 (left) and its minimal DFA of Slide 6 (right): the equivalent states q 0 and q 2 ,...
- part7.md:122 (0.54, The Minimization Algorithm): dfa-min preset=l10-5 k=0 Run the steps on the four-state DFA of Slide 5: at E1 the class q0, q1, q2 splits, and at...

### L10-6: Example…

Preview: [../../web-content/slides/L10-6.webp](../../web-content/slides/L10-6.webp). Content words: 8. Flags: check.

```text
Example…
Non-Minimal DFA Minimal DFA
CS F351 Theory of Computation
6
```

Mapped to:

- part7.md:40: Slide 6 merges q 0 and q 2 into one state q 0q 2 . shows the DFA before and after.

Best unmarked candidates:

- part7.md:122 (0.51, The Minimization Algorithm): dfa-min preset=l10-5 k=0 Run the steps on the four-state DFA of Slide 5: at E1 the class q0, q1, q2 splits, and at...
- part7.md:187 (0.21, The Eight-State Example): Find. E 0 , E 1 , E 2 , E 3 and the minimal DFA.

### L10-7: State Equivalence

Preview: [../../web-content/slides/L10-7.webp](../../web-content/slides/L10-7.webp). Content words: 17. Flags: check.

```text
State Equivalence
Two states are equivalent (aka indistinguishable) if there is no
string which leads from one to an accepting state and from the
other to a non-accepting state.
Two states p and q of a DFA are called indistinguishable (p ≡ q)
if
δ (p, w) ∈ F implies δ (q, w) ∈ F, or
δ (p, w) ∉ F implies δ (q, w) ∉ F, for all w ∈ Σ∗
7 CS F351 Theory of Computation
```

Mapped to:

- part7.md:54: "Behave the same on every string" needs a precise form before it can be checked. It uses the extended transition function: (p, w) is the state reached from p by reading the whole string w , one...

Best unmarked candidates:

- part7.md:452 (0.65, Quick Revision: Minimization of DFA): Equivalence - p q when, for every w , (p, w) F ==exactly when== (q, w) F (Slide 7's "or" should be "and")....
- part7.md:70 (0.60, State Equivalence): (p, w) F and (q, w) F, or (p, w) F and (q, w) F

### L10-8: Distinguishable States

Preview: [../../web-content/slides/L10-8.webp](../../web-content/slides/L10-8.webp). Content words: 14. Flags: check.

```text
Distinguishable States
Two states p and q are not equivalent if there is a
string w such that either
δ (p, w) ∈ F and δ(q, w) ∉ F or
δ (p, w) ∉ F and δ(q, w) ∈ F
In other words, we can also say that p and q are
separated by a string w of length k.
CS F351 Theory of Computation
8
```

Mapped to:

- part7.md:66: Slide 8 gives the opposite. p and q are distinguishable , not equivalent, if some string w has

Best unmarked candidates:

- part7.md:60 (0.31, State Equivalence): (p, w) F (q, w) F
- part7.md:64 (0.18, State Equivalence): The slide writes this as two conditions joined by "or": " (p, w) F implies (q, w) F , or (p, w) F implies (q, w) F...

### L10-9: K-Equivalence Mechanism

Preview: [../../web-content/slides/L10-9.webp](../../web-content/slides/L10-9.webp). Content words: 16.

```text
K-Equivalence Mechanism
Two states p and q are K-equivalent (p ≡k q)
if they have no separating string of length ≤ K
Two K-equivalent states are always K-1, K-2, K-3,----0
equivalent.
Two equivalent states are always 0-equivalent.
Two (or more) final and two non-final (or more) states are always 0-
equivalent but need not to be 1-equivalent.
CS F351 Theory of Computation
9
```

Mapped to:

- part7.md:76: Checking every string is impossible, since there are infinitely many. So Slide 9 looks at short strings first. p and q are k -equivalent , written p k q , if no string of length at most k...

Best unmarked candidates:

- part7.md:74 (0.18, State Equivalence): Such a w is a separating string for p and q ; the slide says p and q are separated by a string of length k , where k...
- part7.md:452 (0.16, Quick Revision: Minimization of DFA): Equivalence - p q when, for every w , (p, w) F ==exactly when== (q, w) F (Slide 7's "or" should be "and")....

### L10-10: Example

Preview: [../../web-content/slides/L10-10.webp](../../web-content/slides/L10-10.webp). Content words: 16. Flags: check.

```text
Example
The states A and B are 2-equivalent because there is no string (of length 0,1,or 2)
that separates them. Formally: A ≡2 B
But, states A and B are not 3-equivalent because there is a string, w=000, that
separates them. δ(A, 000) = D ∉ F and δ (B, 000) = E ∈ F
CS F351 Theory of Computation
10
```

Mapped to:

- part7.md:84: States can agree on all short strings and still differ on a longer one, as Slide 10 shows. Its machine reads only the symbol 0: A 0 B 0 C 0 D 0 E , with E accepting. Moves the drawing leaves out...

Best unmarked candidates:

- part7.md:414 (0.56, The Eight-State Example): Given. States A, B, C, D, E, X over 0 ; moves on 0: A B , B C , C D , D E , E X , X X ; F = E . Find. E 0, E 1, and...
- part7.md:433 (0.56, The Eight-State Example): Why stopping is safe Slide 17 says the algorithm can stop as soon as E k = E k+1 . A classmate worries that a split...

### L10-11: Steps for Minimizing the DFA using K-equivalence

Preview: [../../web-content/slides/L10-11.webp](../../web-content/slides/L10-11.webp). Content words: 27. Flags: check.

```text
Steps for Minimizing the DFA using K-equivalence
Construct a 0-equivalence class by taking set of accept states
Step 1 in one set and set of non-accept states in another set.
Repeat this process of calculating the equivalence classes
Step 2 until K-equivalent and K-1 equivalent classes are same.
Construct a DFA by taking all the sets of K-equivalence class
Step 3 as new states of minimal DFA.
CS F351 Theory of Computation
11
```

Mapped to:

- part7.md:98: The chain shows that we may need longer and longer strings. The algorithm avoids listing strings: it computes the k -equivalence classes for k = 0, 1, 2, from each other.

Best unmarked candidates:

- part7.md:110 (0.63, The Minimization Algorithm): Minimizing a DFA by k -equivalence 1. Build E 0 ( Slide 11 , Slide 16 ). Put the accept states in one class, C 1 = F...
- part7.md:80 (0.12, State Equivalence): - k -equivalent states are also (k-1) -, (k-2) -, ..., 0-equivalent : a string of length at most k - 1 also has...

### L10-12: Example

Preview: [../../web-content/slides/L10-12.webp](../../web-content/slides/L10-12.webp). Content words: 18. Flags: check.

```text
Example
For E0, we have string of length 0 that separates between q0 and q1 ,q2 .
Hence, E0 is composed of two equivalents classes: {q0},{q1,q2}.
E0 = {{q0}, {q1,q2}}
CS F351 Theory of Computation
12
```

Mapped to:

- part7.md:126: The first run of the algorithm needs only one round. Slide 12 takes the DFA with q 0 (start, accept): 0 to q 1 , 1 to q 2 ; and q 1 , q 2 : 0 and 1 to q 0 .

Best unmarked candidates:

- part7.md:389 (0.55, The Eight-State Example): Are two DFAs equivalent? DFA M 1 is the three-state DFA of Slide 12. DFA M 2 has states r 0 , r 1 , r 2 and r 3 ,...
- part7.md:150 (0.55, A Three-State Example): l10-three-state The DFA of Slide 12 (left) and its minimal DFA of Slide 14 (right): q 1 and q 2 always return to q 0...

### L10-13: Example…

Preview: [../../web-content/slides/L10-13.webp](../../web-content/slides/L10-13.webp). Content words: 32. Flags: check.

```text
Example…
E0 : {{q0}, {q1,q2}}
The set with only one state can't be further divided into subclasses.
But, the set with more than one state can be divided. So, lets check the set {q1 ,q2 }.
For any string of length equal to 1 both of them lead to the same state q0.
So, there is no separating word (|w| ≤ 1) between q1 and q2 .
That means that they are 1-equivalent.
Hence E1 : {{q0}, {q1,q2}}
CS F351 Theory of Computation
13
```

Mapped to:

- part7.md:138: 2. E 1 ( Slide 13 ). A class with one state cannot split, so only q 1, q 2 is checked. On 0, q 1 goes to q 0 and q 2 goes to q 0 : same class. On 1, both go to q 0 : same class. So they stay...

Best unmarked candidates:

- part7.md:158 (0.12, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...
- part7.md:122 (0.09, The Minimization Algorithm): dfa-min preset=l10-5 k=0 Run the steps on the four-state DFA of Slide 5: at E1 the class q0, q1, q2 splits, and at...

### L10-14: Example…

Preview: [../../web-content/slides/L10-14.webp](../../web-content/slides/L10-14.webp). Content words: 20. Flags: check.

```text
Example…
Since, we are getting the same sets in both the K and K-1 equivalence classes, Stop
Minimal DFA
E0 : {{q0}, {q1,q2}}
E1 : {{q0}, {q1,q2}}
CS F351 Theory of Computation
14
```

Mapped to:

- part7.md:142: 3. Stop ( Slide 14 ). E 1 = E 0 , so these are the equivalence classes.

Best unmarked candidates:

- part7.md:132 (0.15, A Three-State Example): Find. The equivalence classes and the minimal DFA.
- part7.md:122 (0.12, The Minimization Algorithm): dfa-min preset=l10-5 k=0 Run the steps on the four-state DFA of Slide 5: at E1 the class q0, q1, q2 splits, and at...

### L10-15: DFA Equivalence Class Algorithm

Preview: [../../web-content/slides/L10-15.webp](../../web-content/slides/L10-15.webp). Content words: 14. Flags: check.

```text
DFA Equivalence Class Algorithm
Input: DFA, A= (Q, Σ, δ, q0, F)
Output: Equivalence classes over Q
CS F351 Theory of Computation
15
```

Mapped to:

- part7.md:108: Minimizing a DFA by k -equivalence 1. Build E 0 ( Slide 11 , Slide 16 ). Put the accept states in one class, C 1 = F , and the other states in another, C 2 = Q - F . 2. Build E k+1 from E k (...

Best unmarked candidates:

- part7.md:106 (0.86, The Minimization Algorithm): Slide 11 gives three steps, and Slide 15 , Slide 16 and Slide 17 restate them as the equivalence class algorithm ,...
- part7.md:132 (0.13, A Three-State Example): Find. The equivalence classes and the minimal DFA.

### L10-16: DFA Equivalence Class Algorithm…

Preview: [../../web-content/slides/L10-16.webp](../../web-content/slides/L10-16.webp). Content words: 26. Flags: check.

```text
DFA Equivalence Class Algorithm…
1. Divide Q into two classes C1 and C2 :
Final states C1 = F
Non-final states C2 = Q - F
2. While in the previous step a change has been made
do at step k+1
for each k-equivalence class Cj in Ek
for each pair of states p,q in Cj
for each σ∈Σ
if δ(p, σ) ≠k δ(q, σ) then divide
Cj into classes in such way that p and q
will be in different classes.
16 CS F351 Theory of Computation
```

Mapped to:

- part7.md:108: Minimizing a DFA by k -equivalence 1. Build E 0 ( Slide 11 , Slide 16 ). Put the accept states in one class, C 1 = F , and the other states in another, C 2 = Q - F . 2. Build E k+1 from E k (...

Best unmarked candidates:

- part7.md:106 (0.66, The Minimization Algorithm): Slide 11 gives three steps, and Slide 15 , Slide 16 and Slide 17 restate them as the equivalence class algorithm ,...
- part7.md:80 (0.15, State Equivalence): - k -equivalent states are also (k-1) -, (k-2) -, ..., 0-equivalent : a string of length at most k - 1 also has...

### L10-17: DFA Equivalence Class Algorithm…

Preview: [../../web-content/slides/L10-17.webp](../../web-content/slides/L10-17.webp). Content words: 13. Flags: check.

```text
DFA Equivalence Class Algorithm…
The computation of equivalence states can stop
when Ek =Ek+1
If Ek = Ek+1then Ek+1 = Ek+2
17 CS F351 Theory of Computation
```

Mapped to:

- part7.md:108: Minimizing a DFA by k -equivalence 1. Build E 0 ( Slide 11 , Slide 16 ). Put the accept states in one class, C 1 = F , and the other states in another, C 2 = Q - F . 2. Build E k+1 from E k (...

Best unmarked candidates:

- part7.md:106 (0.68, The Minimization Algorithm): Slide 11 gives three steps, and Slide 15 , Slide 16 and Slide 17 restate them as the equivalence class algorithm ,...
- part7.md:433 (0.56, The Eight-State Example): Why stopping is safe Slide 17 says the algorithm can stop as soon as E k = E k+1 . A classmate worries that a split...

### L10-18: More Examples

Preview: [../../web-content/slides/L10-18.webp](../../web-content/slides/L10-18.webp). Content words: 20. Flags: check.

```text
More Examples
For E0, we have string of length 0 that separates between q2 and q0, q1, q3, q4, q5, q6, q7 .
Hence, E0 : {{q2}, {q0 ,q1, q3, q4, q5, q6, q7}}.
CS F351 Theory of Computation
18
```

Mapped to:

- part7.md:162: A bigger DFA needs several rounds, and here a class splits only after two symbols. Slide 18 takes the eight-state DFA of Hopcroft, Motwani and Ullman, over 0, 1 , start q 0 , with q 2 the only...

Best unmarked candidates:

- part7.md:342 (0.56, The Eight-State Example): Given. The table of Slide 18, F = q 2 ; E 0 , E 1 , E 2 as computed in the notes. Find. A shortest separating string...
- part7.md:338 (0.55, The Eight-State Example): Separating strings In the eight-state DFA of Slide 18, find a shortest separating string for each pair: (a) q 0 and...

### L10-19: Example…

Preview: [../../web-content/slides/L10-19.webp](../../web-content/slides/L10-19.webp). Content words: 30. Flags: check.

```text
Example…
E0 : {{q2}, {q0 ,q1, q3, q4, q5, q6, q7}}
For any string of length equal to 1, the states {q0, q4, q6} over Σ={0,1} can lead to combination
of {NF,NF}. Hence, they are 1-equivalent states.
On the other hand, the states {q1, q7} over Σ={0,1} can lead to combination of {NF, F} for all
strings of length 1.
Similarly, the states {q3, q5} over Σ={0,1} can lead to combination of {F,NF}for all strings of
length 1.
That means that they are 1-equivalent.
Hence: E1 : {{q2}, {q0, q4, q6}, {q1, q7}, {q3, q5}}
19 CS F351 Theory of Computation
```

Mapped to:

- part7.md:197: E 1 ( Slide 19 ). For each state of N , the classes of its successors on 0 and on 1:

Best unmarked candidates:

- part7.md:158 (0.07, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...
- part7.md:342 (0.06, The Eight-State Example): Given. The table of Slide 18, F = q 2 ; E 0 , E 1 , E 2 as computed in the notes. Find. A shortest separating string...

### L10-20: Example…

Preview: [../../web-content/slides/L10-20.webp](../../web-content/slides/L10-20.webp). Content words: 34. Flags: check.

```text
Example…
E1 : {{q2}, {q0, q4, q6}, {q1, q7}, {q3, q5}}
For any string of length equal to 2, the states {q0, q4, q6} can be further partitioned into {q0,
q4} and {q6} since, δ(q0, 01) = q2 ∈ F, δ(q4, 01) = q2 ∈ F. However, δ(q6, 01) = q4 ∈ NF
On the other hand, the states {q1, q7} cannot be further partitioned since δ(q1,00) = q6 ∈ NF,
δ(q7, 00) = q6 ∈ NF.
Similarly, the states {q3, q5} cannot be further partitioned since δ(q3, 01) = q2 ∈ F, δ(q5, 01) =
q2 ∈ F. That means that they are 2-equivalent.
Hence: E2 : {{q2}, {q0, q4}, {q6}, {q1, q7}, {q3, q5}}
20 CS F351 Theory of Computation
```

Mapped to:

- part7.md:213: E 2 ( Slide 20 ). Name the classes of E 1 : F = q 2 , X = q 0, q 4, q 6 , Y = q 1, q 7 , Z = q 3, q 5 . Check each class with more than one state:

Best unmarked candidates:

- part7.md:288 (0.55, The Eight-State Example): Two mistakes in minimizing - Keeping a class together because one string gives the same answer. On Slide 20, q 1 and...
- part7.md:158 (0.07, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...

### L10-21: Example…

Preview: [../../web-content/slides/L10-21.webp](../../web-content/slides/L10-21.webp). Content words: 33. Flags: check.

```text
Example…
E2 : {q2}, {q0, q4}, {q6}, {q1, q7}, {q3, q5}
For any string of length equal to 3, the states {q0, q4} cannot be further partitioned since, δ(q0,
011) = q2 ∈ F, δ(q4, 011) = q2 ∈ F.
On the other hand, the states {q1, q7} cannot be further partitioned since δ(q1,000) = q6 ∈ NF,
δ(q7,000) = q6 ∈ NF.
Similarly, the states {q3, q5} cannot be further partitioned since δ(q3,011) = q2 ∈ F, δ(q5,011) = q2
∈ F. That means that they are 3-equivalent.
Hence: E3 : {{q2}, {q0, q4}, {q6}, {q1, q7}, {q3, q5}}
21 CS F351 Theory of Computation
```

Mapped to:

- part7.md:231: E 3 ( Slide 21 ). Name the classes of E 2 : F , P = q 0, q 4 , S = q 6 , Y = q 1, q 7 , Z = q 3, q 5 .

Best unmarked candidates:

- part7.md:158 (0.06, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...
- part7.md:195 (0.06, The Eight-State Example): E 0 ( Slide 18 ). The empty string separates q 2 from every other state: E 0 = q 2 , q 0, q 1, q 3, q 4, q 5, q 6, q...

### L10-22: Example…

Preview: [../../web-content/slides/L10-22.webp](../../web-content/slides/L10-22.webp). Content words: 23. Flags: check.

```text
Example…
E0 : {{q2}, {q0 ,q1, q3, q4, q5, q6, q7}}
E1 : {{q2}, {q0, q4, q6}, {q1, q7}, {q3, q5}}
E2 : {{q2}, {q0, q4}, {q6}, {q1, q7}, {q3, q5}} Transition Table
E3 : {{q2}, {q0, q4}, {q6}, {q1, q7}, {q3, q5}} Notation for Minimal
DFA
22 CS F351 Theory of Computation
```

Mapped to:

- part7.md:248: Slide 22 collects the levels, drawn in .

Best unmarked candidates:

- part7.md:158 (0.09, A Three-State Example): dfa-min preset=l10-12 k=0 Step from E0 to E1 and watch the class q1, q2 : for each symbol, check that both...
- part7.md:174 (0.07, The Eight-State Example): Given. The transition table, read from the slide:

### L10-23: Practice Problem (for Home)

Preview: [../../web-content/slides/L10-23.webp](../../web-content/slides/L10-23.webp). Content words: 16.

```text
Practice Problem (for Home)
Generate the minimal DFA for the following DFA over Σ = {a,b} using State Equivalence
Mechanism.
CS F351 Theory of Computation
23
```

Mapped to:

- part7.md:293: The practice DFA From Slide L10-23: generate the minimal DFA of the following DFA over = a, b using the state equivalence method. Start q 0 ; accept states q 0 and q 2 ; moves q 0 : a to q 1 , b...

Best unmarked candidates:

- part7.md:466 (0.53, Quick Revision: Minimization of DFA): Results DFA States before States after Where :- :-: :-: :- Slide 5 4 ==3==: q 0q 2 merged Example Slide 12 3 ==2==:...
- part7.md:132 (0.06, A Three-State Example): Find. The equivalence classes and the minimal DFA.

### L11-1: CS F351 Theory of Computation

Preview: [../../web-content/slides/L11-1.webp](../../web-content/slides/L11-1.webp). Content words: 19. Flags: check.

```text
CS F351 Theory of Computation
Non-Regular Languages
Instructor: Shashank Gupta
Dept. of CSIS
email: shashank.gupta@pilani.bits-pilani.ac.in
Profile Web Page Link
```

Mapped to:

- part8.md:1: Some languages need more memory than any finite automaton has. This chapter proves that such languages exist and gives two tools for showing that a given language is one of them. The first tool is...

Best unmarked candidates:

- part8.md:95 (0.05, Proving a Language Non-Regular): Then L is not regular.
- part8.md:111 (0.03, Proving a Language Non-Regular): The game tells you what a proof must contain:

### L11-2: Weak Points of Finite Automaton (FA)

Preview: [../../web-content/slides/L11-2.webp](../../web-content/slides/L11-2.webp). Content words: 18. Flags: check.

```text
Weak Points of Finite Automaton (FA)
Every language is not regular.
There exists some non-regular languages as well.
Non-regular languages cannot be recognized
by FA
2 CS F351 Theory of Computation
```

Mapped to:

- part8.md:5: A DFA ( part 1 ) remembers the input read so far only through its current state, and it has finitely many states. Slide 2 draws the consequence:

Best unmarked candidates:

- part8.md:493 (0.08, Quick Revision: Non-Regular Languages): Term Also written as Defined at Card text :- :- :- :- non-regular language non-regular; non-regular languages;...
- part8.md:3 (0.07, ): Some languages need more memory than any finite automaton has. This chapter proves that such languages exist and...

### L11-3: Pumping Lemma for Regular Languages

Preview: [../../web-content/slides/L11-3.webp](../../web-content/slides/L11-3.webp). Content words: 26.

```text
Pumping Lemma for Regular Languages
Technique for proving nonregularity comes from a theorem
about regular languages, traditionally called the pumping
lemma.
This theorem states that all regular languages have the
following special property:
Each string contains a section that can be repeated any number of times with
the resulting string remaining in the language.
3 8/30/2026
```

Mapped to:

- part8.md:16: The pumping lemma describes a property shared by every regular language. Slide 3 calls it the usual technique for proving non-regularity, a theorem "traditionally called the pumping lemma". The...

Best unmarked candidates:

- part8.md:22 (0.24, The Pumping Lemma): The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that...
- part8.md:34 (0.21, The Pumping Lemma): For example, take the regular language (01) , whose strings are , 01 , 0101 , 010101 and every longer repeat of 01 ....

### L11-4: Pumping Lemma for Regular Languages…

Preview: [../../web-content/slides/L11-4.webp](../../web-content/slides/L11-4.webp). Content words: 18. Flags: check.

```text
Pumping Lemma for Regular Languages…
Statement of Theorem: If L is a regular language, then there
exists a constant p such that for every string w ∈ L s.t. |w| ≥ p
there exists a partition of w in strings x, y, and z s.t. w = xyz such
that
|y| > 0,
|xy| ≤ p, and
for all i ≥ 0 we have xyiz ∈ L.
4 CS F351 Theory of Computation
```

Mapped to:

- part8.md:20: The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that every string w L with w p can be split into three parts, w = xyz , with 1. y > 0...

Best unmarked candidates:

- part8.md:18 (0.25, The Pumping Lemma): The pumping lemma describes a property shared by every regular language. Slide 3 calls it the usual technique for...
- part8.md:471 (0.22, Quick Revision: Non-Regular Languages): The lemma - Regular L has a pumping length p : every w L with w p splits as xyz with y > 0 , == xy p == and xy iz L...

### L11-5: Contrapositive form of Pumping Lemma

Preview: [../../web-content/slides/L11-5.webp](../../web-content/slides/L11-5.webp). Content words: 14. Flags: check.

```text
Contrapositive form of Pumping Lemma
Let L ⊆ Σ* if
∀ p ≥ 0,
∃ w ∈ L s.t. |w| ≥ p
s.t. ∀ partitions w = xyz where
|xy| ≤ p and |y| > 0
∃ i ≥ 0 s.t. xyiz ∉ L
Then L is not regular.
5 CS F351 Theory of Computation
```

Mapped to:

- part8.md:86: To prove that a language is not regular, we use the lemma backwards. If a language fails the property, it cannot be regular. Slide 5 writes this contrapositive form with the symbols , "for all",...

Best unmarked candidates:

- part8.md:22 (0.27, The Pumping Lemma): The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that...
- part8.md:18 (0.19, The Pumping Lemma): The pumping lemma describes a property shared by every regular language. Slide 3 calls it the usual technique for...

### L11-6: Contrapositive form of Pumping Lemma

Preview: [../../web-content/slides/L11-6.webp](../../web-content/slides/L11-6.webp). Content words: 16. Flags: check.

```text
Contrapositive form of Pumping Lemma
Let L ⊆ Σ* if
∀ p ≥ 0, {opponent move}
∃ w ∈ L s.t. |w| ≥ p {your move}
s.t. ∀ partitions w = xyz where {opponent move}
|xy| ≤ p and |y| > 0
∃ i ≥ 0 s.t. xyiz ∉ L {your move}
Then L is not regular.
6 CS F351 Theory of Computation
```

Mapped to:

- part8.md:99: Slide 6 reads the four lines as a game between you and an opponent who claims L is regular. The opponent moves on the "for all" lines, so you must answer every possible move. You move on the...

Best unmarked candidates:

- part8.md:392 (0.62, Practice: Pumping and Closure Proofs): Answer. The proof has two flaws. The split is the opponent's move, so the proof must handle every allowed split, not...
- part8.md:22 (0.26, The Pumping Lemma): The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that...

### L11-7: Example

Preview: [../../web-content/slides/L11-7.webp](../../web-content/slides/L11-7.webp). Content words: 26. Flags: check.

```text
Example
Prove that the language L1 = {0n1n| n ≥ 0} is not regular.
Proof: Given p ≥ 0
Choose w = 0p1p
Now, given a partition
w=xyz where |xy| ≤ p and |y| > 0
Note that x and y consist only of 0's.
Choose i = 0
xy0z = xz = 0r1p where r = p - |y| ≠ p
Hence, xy0z ∉L1, Therefore, L is not regular.
7 CS F351 Theory of Computation
```

Mapped to:

- part8.md:123: The first example on the slides is the language of the limits section. Slide 7 proves that L 1 = 0 n1 n n 0 is not regular.

Best unmarked candidates:

- part8.md:187 (0.55, Example by Closure: Equal 0s and 1s): 1. The intersection. L(0 1 ) is the set of strings made of 0s followed by 1s. A string in both L(0 1 ) and L 3 has...
- part8.md:457 (0.55, Practice: Pumping and Closure Proofs): Answer. It fails to prove xy p . The repeat could be near the end of the walk, with n close to t = w , so xy = n...

### L11-8: More Examples

Preview: [../../web-content/slides/L11-8.webp](../../web-content/slides/L11-8.webp). Content words: 25. Flags: check.

```text
More Examples
Prove that the language L2 = {albmcn| l+m≤n} is not regular.
Proof: Given p
Choose w = apbpc2p
Now, given a partition
w=xyz where |xy| ≤ p and |y| > 0
We have y = at for some t > 0
Choose i = 2
xy2z = ap+tbpc2p which implies |a|+|b|>|c|
Hence, xy2z ∉L2, Therefore, L is not regular.
8 CS F351 Theory of Computation
```

Mapped to:

- part8.md:155: Here pumping down would not work, so the proof pumps up. Slide 8 proves that L 2 = a lb mc n l + m n is not regular.

Best unmarked candidates:

- part8.md:457 (0.55, Practice: Pumping and Closure Proofs): Answer. It fails to prove xy p . The repeat could be near the end of the walk, with n close to t = w , so xy = n...
- part8.md:133 (0.12, Example: $0^n1^n$): 1. p . The opponent gives p 1 . 2. w . Choose w = 0 p1 p . It is in L 1 (with n = p ), and w = 2p p . 3. Splits. The...

### L11-9: More Examples

Preview: [../../web-content/slides/L11-9.webp](../../web-content/slides/L11-9.webp). Content words: 13. Flags: check.

```text
More Examples
Prove that the language L3 = {w ∈ {0, 1}*| # of 0's in w = # of 1's in w
} is not regular.
L(0*1*) ∩ L3 = L1
If L3 is regular which implies L1 is regular (which is contradiction)
Hence, L3 is not regular
9 8/30/2026
```

Mapped to:

- part8.md:177: A second route avoids pumping altogether. It reuses a language already proved non-regular. Slide 9 proves that L 3 = w 0, 1 w has as many 0s as 1s is not regular.

Best unmarked candidates:

- part8.md:133 (0.07, Example: $0^n1^n$): 1. p . The opponent gives p 1 . 2. w . Choose w = 0 p1 p . It is in L 1 (with n = p ), and w = 2p p . 3. Splits. The...
- part8.md:131 (0.05, Example: $0^n1^n$): Method. The steps card. Choose w so that the first p symbols are 0s; then y can only be 0s.

### L11-10: Revisited Pumping Lemma

Preview: [../../web-content/slides/L11-10.webp](../../web-content/slides/L11-10.webp). Content words: 18. Flags: check.

```text
Revisited Pumping Lemma
If L is a regular language, then there exists a constant p such that for
every string w ∈ L s.t. |w| ≥ p there exists a partition of w in
strings x, y, and z s.t. w = xyz such that
|y| > 0,
|xy| ≤ p, and
for all i ≥ 0 we have that xyiz ∈ L.
CS F351 Theory of Computation
10
```

Mapped to:

- part8.md:36: The proof finds the repeated section inside the DFA. A long string must make the machine visit some state twice, and the input read between the two visits can be repeated. Slide 10 restates the...

Best unmarked candidates:

- part8.md:22 (0.33, The Pumping Lemma): The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that...
- part8.md:32 (0.25, The Pumping Lemma): Read the order of the words carefully. The lemma promises one constant p for the language. Then, for each long...

### L11-11: Proof of Pumping Lemma

Preview: [../../web-content/slides/L11-11.webp](../../web-content/slides/L11-11.webp). Content words: 27. Flags: check.

```text
Proof of Pumping Lemma
Let D = (Q, Σ, δ, q0, F) be a DFA for L.
Set p = |Q|
Given w ∈L s.t. |w| ≥ p, ∃ a sequence of states q0, q1, q2, ------ qt s.t. t ≥ p and qt ∈ F
By pigeonhole principle, ∃ m, n ≥ 0 s.t. 0 ≤ m < n ≤ t and qm = qn
Set x = String from q0 to qm
y = String on the loop
z = Remaining String
Hence, ∀i, xyiz ∈L
11 CS F351 Theory of Computation
```

Mapped to:

- part8.md:40: Let D = (Q, , , q 0, F) be a DFA for L , and set p = Q , the number of states. Take any w L with w = t p . Reading w , the DFA passes through t + 1 states q 0, q 1, , q t , where q k is the state...

Best unmarked candidates:

- part8.md:38 (0.66, Why the Lemma Holds): The proof finds the repeated section inside the DFA. A long string must make the machine visit some state twice, and...
- part8.md:453 (0.61, Practice: Pumping and Closure Proofs): Where the proof looks for the repeat Slide 11 finds the repeated state anywhere in the walk, 0 m < n t . A student...

### L11-12: Proof of Pumping Lemma

Preview: [../../web-content/slides/L11-12.webp](../../web-content/slides/L11-12.webp). Content words: 28. Flags: check.

```text
Proof of Pumping Lemma
In other words, the DFA traverses from q0 to qm on x,
traverses from qm to qn (qn is the same as qm) on y and then
proceeds to qt .
Since m < n therefore |y| > 0.
Now for all i ≥ 0, δ(q0, xyi ) = qm, as the automaton loops on
the state qm on the string y.
Therefore δ(q0, xyiz) = qt and hence, xyi z ∈ L.
12 CS F351 Theory of Computation
```

Mapped to:

- part8.md:60: Slide 12 says the same in words. The DFA goes from q 0 to q m on x , from q m to q n (the same state) on y , then on to q t . Since m < n , y > 0 . For all i 0 , (q 0, xy i) = q m , because the...

Best unmarked candidates:

- part8.md:22 (0.22, The Pumping Lemma): The pumping lemma (Slide 4) If L is a regular language, then there is a constant p , the pumping length , such that...
- part8.md:32 (0.22, The Pumping Lemma): Read the order of the words carefully. The lemma promises one constant p for the language. Then, for each long...

### L11-13: More Examples

Preview: [../../web-content/slides/L11-13.webp](../../web-content/slides/L11-13.webp). Content words: 26. Flags: check.

```text
More Examples
Prove that the language L4 = {0p| p is a prime} is not regular.
Proof: Given q
Choose w = 0r where r is prime and |w| ≥ q
Now, given a partition
w = xyz where |y| = t
We have y = 0t for some t > 0
Choose i = r + 1
xyiz = 0r+(i-1)t which implies r + rt = r (1 + t) not a prime
Hence, xyiz ∉L4, Therefore, L is not regular.
13 CS F351 Theory of Computation
```

Mapped to:

- part8.md:208: The last slide example uses a large value of i that depends on w . Slide 13 proves that L 4 = 0 r r is prime is not regular. The slide writes the language with p as the prime, so it calls the...

Best unmarked candidates:

- part8.md:133 (0.10, Example: $0^n1^n$): 1. p . The opponent gives p 1 . 2. w . Choose w = 0 p1 p . It is in L 1 (with n = p ), and w = 2p p . 3. Splits. The...
- part8.md:151 (0.10, Example: $0^n1^n$): Answer. L 1 is not regular: for w = 0 p1 p , every allowed y is 0 t with t 1 , and xz = 0 p-t 1 p L 1 .
