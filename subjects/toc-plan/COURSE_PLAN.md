# Course plan: CS F351Theory of Computation

Rendered by `intake.ts plan` from `course-plan.json` (plan sha256 `8011939ebe8e590fcb852f0fb5fbe1fd4b0c1487ad2cff8dd9753e0c198ae15d`); edit the JSON, never this file. Approve it before any writing starts. After any later edit of the JSON (an open topic decided, a question added), run `intake.ts plan` again, show this file again, then update each project with `new-project.ts --plan <this plan> --page <id> --sync <project>`.

## 1. Course, exam and decisions

- Folder: `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC`
- Exam target: Comprehensive; scope: whole course, all 29 decks; components: Quizzes 1 to 3 30%, Mid Sem Exam 30%, Comprehensive Exam 40%
- When the slides and the instructor notes disagree: the slides always win; the passage names the notes version, and a slip in either is an erratum corrected in place (`slides`).
- Writers at a time: 3; parts run in waves; the Parts column shows the writer and wave each part will get.
- 2026-12-12: Which exam? Whole course (Comprehensive, 15 Dec 2026)
- 2026-12-12: Order of the unnumbered decks From the handout's lecture schedule: Turing Machine, Turing Machine 2, Variants of Turing Machine, Decidability Turing Machine, Closure Properties and Unrestricted Grammar, Undecidability, Reductions, Rices Theorem, Computational Complexity Theory, Np Completeness 1
- 2026-12-12: Missing material User added the course handout; no sheets or past papers; work from the decks and the handout
- 2026-12-12: Output folder TOC/notes (published HTML only)
- 2026-12-12: Slides versus instructor notes No instructor notes in the folder; precedence set to slides
- 2026-12-12: Writers Opus subagents write (user allowed Opus and Sol subagents); Sol does browser QA
- 2026-12-12: Approve the plan? Approved
- 2026-12-12: Pages Three pages by handout module: toc-a regular languages, toc-b CFLs and PDAs, toc-c TMs, computability and complexity
- 2026-12-12: Writing order Page C first, then B, then A (exam on 15 Dec)
- 2026-12-12: Topics with no deck (t45, t46, t47) Short sections marked as not from the slides, written from the standard textbook treatment
- 2026-12-12: Practice questions Normal set; no sheets or past papers exist

## 2. Units

| Unit | Title | Handout lectures | Deck (file, pages) | Instructor notes | Sheets | Weight | Parts (writer, wave) |
| :- | :- | :- | :- | :- | :- | :- | :- |
| L1 | Lectures 1 to 3: Computation and Finite Automata | Handout L1 to L5 | Lec 1-3.pdf p1 to 21 |  |  | slides 4% | part1 s1 to 21 `l1-` writer 1, wave 8 |
| L4 | Lecture 4: Non-Determinism in Finite Automata | Handout L6 | Lec 4.pdf p1 to 11 |  |  | slides 2% | part2 s1 to 11 `l4-` writer 2, wave 8 |
| L5 | Lecture 5: Equivalence of NFA and DFA | Handout L7, L8 | Lec 5.pdf p1 to 6 |  |  | slides 1% | part3 s1 to 6 `l5-` writer 3, wave 8 |
| L6 | Lecture 6: Regular Expressions | Handout L7, L8 | Lec 6.pdf p1 to 9 |  |  | slides 2% | part4 s1 to 9 `l6-` writer 1, wave 9 |
| L7 | Lectures 7 and 8: Regular Expressions and their Equivalence with FA | Handout L7, L8 | Lec 7-8.pdf p1 to 34 |  |  | slides 6% | part5 s1 to 34 `l7-` writer 2, wave 9 |
| L9 | Lecture 9: Closure under Regular Operations | Handout L7 to L9 | Lec 9.pdf p1 to 21 |  |  | slides 4% | part6 s1 to 21 `l9-` writer 3, wave 9 |
| L10 | Lecture 10: Minimization of DFA | Handout L10 | Lec 10.pdf p1 to 23 |  |  | slides 4% | part7 s1 to 23 `l10-` writer 1, wave 10 |
| L11 | Lecture 11: Non-Regular Languages | Handout L9 | Lec 11.pdf p1 to 13 |  |  | slides 2% | part8 s1 to 13 `l11-` writer 2, wave 10 |
| L12 | Lectures 12 and 13: Context-Free Grammars | Handout L11 | Lec 12-13.pdf p1 to 22 |  |  | slides 4% | part9 s1 to 22 `l12-` writer 2, wave 4 |
| L14 | Lecture 14: Grammars: Derivations, Parse Trees and Ambiguity | Handout L12, L13 | Lec 14.pdf p1 to 11 |  |  | slides 2% | part10 s1 to 11 `l14-` writer 3, wave 4 |
| L15 | Lecture 15: Chomsky Normal Form of CFG | Handout L12, L13 | Lec 15.pdf p1 to 45 |  |  | slides 8% | part11 s1 to 45 `l15-` writer 1, wave 5 |
| L16 | Lecture 16: Decision Problems in CFG | Handout L16, L17 | Lec 16.pdf p1 to 34 |  |  | slides 6% | part12 s1 to 34 `l16-` writer 2, wave 5 |
| L17 | Lecture 17: Pushdown Automaton | Handout L14 | Lec 17.pdf p1 to 20 |  |  | slides 4% | part13 s1 to 20 `l17-` writer 3, wave 5 |
| L18 | Lecture 18: Equivalence of CFG and PDA: CFG to PDA | Handout L15 | Lec 18.pdf p1 to 19 |  |  | slides 3% | part14 s1 to 19 `l18-` writer 1, wave 6 |
| L19 | Lecture 19: Equivalence of CFG and PDA: PDA to CFG | Handout L15 | Lec 19.pdf p1 to 19 |  |  | slides 3% | part15 s1 to 19 `l19-` writer 2, wave 6 |
| L20 | Lecture 20: Closure Properties of CFLs | Handout L16, L17 | Lec 20.pdf p1 to 13 |  |  | slides 2% | part16 s1 to 13 `l20-` writer 3, wave 6 |
| L21 | Lecture 21: Determinism in Pushdown Automaton | Handout L18 | Lec 21.pdf p1 to 26 |  |  | slides 5% | part17 s1 to 26 `l21-` writer 1, wave 7 |
| L22 | Lecture 22: Non-Context-Free Languages | Handout L16, L17 | Lec 22.pdf p1 to 25 |  |  | slides 4% | part18 s1 to 25 `l22-` writer 2, wave 7 |
| L23 | Lecture 23: Closure Properties of DCFLs, Determinism and Parsing | Handout L18 to L20 | Lec 23.pdf p1 to 32 |  |  | slides 6% | part19 s1 to 32 `l23-` writer 3, wave 7 |
| TM1 | Turing Machine: Turing Machine: A Mathematical Model | Handout L21, L22 | Turing Machine.pdf p1 to 19 |  |  | slides 3% | part20 s1 to 19 `tm1-` writer 1, wave 1 |
| TM2 | Turing Machine 2: Turing Machine: Configurations and Languages | Handout L22, L23 | Turing Machine 2.pdf p1 to 11 |  |  | slides 2% | part21 s1 to 11 `tm2-` writer 2, wave 1 |
| TM3 | Variants of Turing Machine: Multi-tape, Stack, Queue and Non-Deterministic TMs | Handout L24 to L27 | Variants of Turing Machine.pdf p1 to 32 |  |  | slides 6% | part22 s1 to 32 `tm3-` writer 3, wave 1 |
| DC1 | Decidability Turing Machine: Decidability Properties of Regular and Context-Free Languages | Handout L31, L35 | Decidability Turing Machine.pdf p1 to 14 |  |  | slides 3% | part23 s1 to 14 `dc1-` writer 1, wave 2 |
| DC2 | Closure Properties and Unrestricted Grammar: Closure of Decidable and Recognizable Languages; Unrestricted Grammars | Handout L28, L35 | Closure Properties and Unrestricted Grammar.pdf p1 to 13 |  |  | slides 2% | part24 s1 to 13 `dc2-` writer 2, wave 2 |
| UD1 | Undecidability: Undecidability and the Halting Problem | Handout L31, L32 | Undecidability.pdf p1 to 15 |  |  | slides 3% | part25 s1 to 15 `ud1-` writer 3, wave 2 |
| UD2 | Reductions: Reductions | Handout L33, L34 | Reductions.pdf p1 to 21 |  |  | slides 4% | part26 s1 to 21 `ud2-` writer 1, wave 3 |
| UD3 | Rices Theorem: Property of Languages and Rice's Theorem | Handout L33 to L35 | Rices Theorem.pdf p1 to 9 |  |  | slides 2% | part27 s1 to 9 `ud3-` writer 2, wave 3 |
| CX1 | Computational Complexity Theory: Time and Space Complexity, P, NP and Co-NP | Handout L36 to L39 | Computational Complexity Theoryewrfrr.pdf p1 to 18 |  |  | slides 3% | part28 s1 to 18 `cx1-` writer 3, wave 3 |
| CX2 | Np Completeness 1: NP-Completeness | Handout L38 to L41 | Np Completeness 1.pdf p1 to 15 |  |  | slides 3% | part29 s1 to 15 `cx2-` writer 1, wave 4 |

## 3. Topics

| Topic | Text | Module | Lectures | Units | Status |
| :- | :- | :- | :- | :- | :- |
| t01 | Computation, computational models and automata; basic terminology: symbol, alphabet, string, length, language, Sigma star | Finite automata and regular languages | Lectures 1 to 3 | L1 | in |
| t02 | Deterministic finite automata: formal definition, computation, acceptance, language of a DFA, designing DFAs | Finite automata and regular languages | Lectures 1 to 3 | L1 | in |
| t03 | Complement of a language and the complement DFA | Finite automata and regular languages | Lectures 1 to 3 | L1 | in |
| t04 | Non-deterministic finite automata: formal definition, computation and acceptance, designing NFAs | Finite automata and regular languages | Lecture 4 | L4 | in |
| t05 | Equivalence of NFA and DFA: subset construction | Finite automata and regular languages | Lecture 5 | L5 | in |
| t06 | NFA with epsilon (null) moves and conversion of an epsilon NFA to a DFA | Finite automata and regular languages | Lecture 5 | L5 | in |
| t07 | Regular operations and regular expressions: formal definition, notation, designing regular expressions | Finite automata and regular languages | Lecture 6 | L6 | in |
| t08 | Algebraic identities of regular expressions | Finite automata and regular languages | Lecture 6 | L6 | in |
| t09 | Converting a regular expression to an NFA | Finite automata and regular languages | Lectures 7 and 8 | L7 | in |
| t10 | Converting a DFA to a regular expression through a generalized NFA (state elimination) | Finite automata and regular languages | Lectures 7 and 8 | L7 | in |
| t11 | Closure properties of regular languages: union, concatenation, star, complement, intersection, difference, reversal, homomorphism | Finite automata and regular languages | Lecture 9 | L9 | in |
| t12 | DFA minimization: state equivalence, distinguishable states, k equivalence and the equivalence class algorithm | Finite automata and regular languages | Lecture 10 | L10 | in |
| t13 | Non-regular languages: pumping lemma for regular languages, its proof and its contrapositive use | Finite automata and regular languages | Lecture 11 | L11 | in |
| t14 | Context-free grammars: formal definition, language of a CFG, designing CFGs | Context free languages and push down automata | Lectures 12 and 13 | L12 | in |
| t15 | The Chomsky hierarchy of grammars | Context free languages and push down automata | Lectures 12 and 13 | L12 | in |
| t16 | Leftmost and rightmost derivations, parse trees and ambiguity in CFGs | Context free languages and push down automata | Lecture 14 | L14 | in |
| t17 | Simplification of CFGs: eliminating null, unit and useless productions | Context free languages and push down automata | Lecture 15 | L15 | in |
| t18 | Chomsky normal form and the conversion of a CFG to CNF | Context free languages and push down automata | Lecture 15 | L15 | in |
| t19 | Decision properties of CFLs: emptiness, finiteness, membership | Context free languages and push down automata | Lecture 16 | L16 | in |
| t20 | The CYK membership algorithm | Context free languages and push down automata | Lecture 16 | L16 | in |
| t21 | Pushdown automata: formal definition, transitions, designing PDAs, acceptance by final state and by empty stack | Context free languages and push down automata | Lecture 17 | L17 | in |
| t22 | Converting a CFG to an equivalent PDA | Context free languages and push down automata | Lecture 18 | L18 | in |
| t23 | Instantaneous descriptions of a PDA and converting a PDA to an equivalent CFG | Context free languages and push down automata | Lecture 19 | L19 | in |
| t24 | Closure properties of CFLs: union, concatenation, star, reversal, homomorphism, intersection and difference with a regular language; non-closure under intersection and complement | Context free languages and push down automata | Lecture 20 | L20 | in |
| t25 | Deterministic PDAs and deterministic context-free languages; the power of non-determinism | Context free languages and push down automata | Lecture 21 | L21 | in |
| t26 | Pumping lemma for CFLs: statement, proof, and proving a language is not context-free | Context free languages and push down automata | Lecture 22 | L22 | in |
| t27 | Closure properties of DCFLs | Context free languages and push down automata | Lecture 23 | L23 | in |
| t28 | Determinism and parsing: top-down parsing with lookahead, left factoring and left recursion, bottom-up parsing | Context free languages and push down automata | Lecture 23 | L23 | in |
| t29 | Turing machines: the model, transition function, formal definition, designing TMs, representation | Turing machines | Turing Machine | TM1 | in |
| t30 | Configurations of a TM, standard configurations, recursive (decidable) and recursively enumerable (Turing recognizable) languages | Turing machines | Turing Machine 2 | TM2 | in |
| t31 | Multitape Turing machines and their equivalence with single tape TMs; two stack and queue machines | Turing machines | Variants of Turing Machine | TM3 | in |
| t32 | Non-deterministic Turing machines, configuration graphs, equivalence of deterministic and non-deterministic TMs | Turing machines | Variants of Turing Machine | TM3 | in |
| t33 | Machine encodings and the universal Turing machine | Computability and decidability | Decidability Turing Machine | DC1 | in |
| t34 | Decidable problems about regular and context-free languages: A_DFA, A_NFA, A_REX, E_DFA, EQ_DFA, A_CFG, E_CFG, EQ_CFG | Computability and decidability | Decidability Turing Machine | DC1 | in |
| t35 | Closure properties of decidable and Turing recognizable languages | Computability and decidability | Closure Properties and Unrestricted Grammar | DC2 | in |
| t36 | Unrestricted (type 0) grammars | Computability and decidability | Closure Properties and Unrestricted Grammar | DC2 | in |
| t37 | Church-Turing thesis | Computability and decidability | Undecidability | UD1 | in |
| t38 | Diagonalization, a non Turing recognizable language, undecidability of A_TM and the halting problem | Computability and decidability | Undecidability | UD1 | in |
| t39 | TMs with output, computable functions, mapping reductions and proving problems undecidable by reduction | Computability and decidability | Reductions | UD2 | in |
| t40 | Properties of languages and Rice's theorem with its proof and applications | Computability and decidability | Rices Theorem | UD3 | in |
| t41 | Running time of a TM, time and space complexity classes for deterministic and non-deterministic TMs | Complexity of classes | Computational Complexity Theory | CX1 | in |
| t42 | The classes P, NP (verifier definition) and Co-NP; certificates for graph isomorphism and clique | Complexity of classes | Computational Complexity Theory | CX1 | in |
| t43 | Polynomial time reductions, NP-complete and NP-hard problems | Complexity of classes | Np Completeness 1 | CX2 | in |
| t44 | Satisfiability, the Cook-Levin theorem, SAT and 3SAT, further NP-complete problems | Complexity of classes | Np Completeness 1 | CX2 | in |
| t45 | Infinite sets, proof techniques and closures (handout L2, L3; Lewis and Papadimitriou 1.4 to 1.6) | Background and Introduction |  | L1 | in |
| t46 | Random access Turing machines (handout L24 to L26; Lewis and Papadimitriou 4.3) | Turing Machine |  | TM3 | in |
| t47 | Primitive recursive and mu-recursive functions (handout L29, L30; Lewis and Papadimitriou 4.7) | Turing Machine |  | DC2 | in |

### Practice: every sheet problem and paper question, and the unit that answers it

- none: no sheet problem or paper question is used as a question

## 4. Pages

| Page | Title | File | Units | Slides | Notes pages shown | Estimate |
| :- | :- | :- | :- | -: | -: | :- |
| toc-a | Theory of Computation Notes: Regular Languages | TOC_Notes_A_Regular_Languages.html | L1, L4, L5, L6, L7, L9, L10, L11 | 138 | 0 | 8.6 MB of 25 MB |
| toc-b | Theory of Computation Notes: Context-Free Languages and PDAs | TOC_Notes_B_CFL_PDA.html | L12, L14, L15, L16, L17, L18, L19, L20, L21, L22, L23 | 266 | 0 | 12.9 MB of 25 MB |
| toc-c | Theory of Computation Notes: Turing Machines, Computability and Complexity | TOC_Notes_C_TM_Computability_Complexity.html | TM1, TM2, TM3, DC1, DC2, UD1, UD2, UD3, CX1, CX2 | 167 | 0 | 9.6 MB of 25 MB |

## 5. Files not used

- none listed

## 6. Textbook chapters that will be read

- none

