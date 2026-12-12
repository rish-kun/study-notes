# Writing brief: Theory of Computation (CS F351) study notes, Turing machines, computability and complexity (page C)

For the 3 Opus writers (Claude Opus 5.5 writer threads). Parts go out in waves (section 2); the number of writers and the number of parts are independent.

```text
ROOT  = /Users/rishit/Coding/study-notes/subjects/toc-c
SKILL = /Users/rishit/Coding/study-notes/skill
```

This project produces `TOC_Notes_C_TM_Computability_Complexity.html` in `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes`: one offline HTML page built from `ROOT/web-content/part20.md` to `part29.md` and the diagrams in `ROOT/tex/parts/part20.tex` to `part29.tex` (every part file of the page, in reading order, as `AGENTS.md` lists them). A student who has never seen the subject reads it top to bottom on a laptop, with the current slide in a panel beside the notes. The course is split over three pages: page A (regular languages, Lectures 1 to 11, parts 1 to 8), page B (context-free languages and pushdown automata, Lectures 12 to 23, parts 9 to 19) and this page C (the ten unnumbered decks after Lecture 23, parts 20 to 29). Page C is written first because the Comprehensive Examination is on 15 December 2026.

## 1. What is binding, in this order

1. **`SKILL/references/EXPLANATION_SPEC.md` is binding for everything you write.** Read it in full before you write a single line: every recipe, the model answer in section 11 and the hand-in lists of section 12. Then read the model answer again. Nothing in this brief changes the spec; if something here seems to, the spec wins and you say so in your report.
2. **The style to match: `SKILL/references/model-explanation/`.** Read its `README.md`, then the four screenshots in order. It is an explanation the student asked for: problem first, every slide element named and explained, every numerical step on its own line. The spec says how to write to that standard.
3. **`SKILL/references/CONTENT_FORMAT.md` is the format**: headings, ids, directives, links, slide markers, Quick Revision, the terms block, math, code, tables, the TikZ part file. Follow it exactly; the checker enforces it.
4. `ROOT/AGENTS.md`: project facts, the writer queue and commands. `ROOT/course-plan.json`: the approved course plan (topics, sources).
5. This brief: who writes what, sources, targets, widgets, commands and the report.

## 2. Who writes what

| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |
| :- | :- | :- | :- | :- | :- | :- |
| `part20` | 1 | 1 | TM1 slides 1 to 19 | the slides only | `tm1-` | `tm1-turing-machine-a-mathematical-model` |
| `part21` | 2 | 1 | TM2 slides 1 to 11 | the slides only | `tm2-` | `tm2-turing-machine-configurations-and-langua` |
| `part22` | 3 | 1 | TM3 slides 1 to 32 | the slides only, plus topic t46 (section 3, "Topics no deck covers") | `tm3-` | `tm3-multi-tape-stack-queue-and-non-determini` |
| `part23` | 1 | 2 | DC1 slides 1 to 14 | the slides only | `dc1-` | `dc1-decidability-properties-of-regular-and-c` |
| `part24` | 2 | 2 | DC2 slides 1 to 13 | the slides only, plus topic t47 (section 3) | `dc2-` | `dc2-closure-of-decidable-and-recognizable-la` |
| `part25` | 3 | 2 | UD1 slides 1 to 15 | the slides only | `ud1-` | `ud1-undecidability-and-the-halting-problem` |
| `part26` | 1 | 3 | UD2 slides 1 to 21 | the slides only | `ud2-` | `ud2-reductions` |
| `part27` | 2 | 3 | UD3 slides 1 to 9 | the slides only | `ud3-` | `ud3-property-of-languages-and-rices-theorem` |
| `part28` | 3 | 3 | CX1 slides 1 to 18 | the slides only | `cx1-` | `cx1-time-and-space-complexity-p-np-and-co-np` |
| `part29` | 1 | 4 | CX2 slides 1 to 15 | the slides only | `cx2-` | `cx2-np-completeness` |

- You own `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` of your current part, and nothing else. Your next part arrives in this thread when its wave starts.
- Your first `#` heading carries your fixed first chapter id. Every explicit id, diagram id and question id in your files starts with your prefix.
- Links into another part use only the registry ids in section 6. Links to figures and questions (`#fig:`, `#q:`, `{{fig:}}`, `{{q:}}`) work across files, but name another part's figure or question only when the orchestrator confirms its id.
- Parts of one wave are written at the same time (part20, part21 and part22 together; then part23, part24 and part25; then part26, part27 and part28; then part29). A part that builds on another part of its own wave cannot read that part while you write: read the slides of that range to know what it teaches, link to the fixed ids of section 6 that it must create, and do not teach its content again.
- Slide keys are `TM1-<n>`, `TM2-<n>`, `TM3-<n>`, `DC1-<n>`, `DC2-<n>`, `UD1-<n>`, `UD2-<n>`, `UD3-<n>`, `CX1-<n>` and `CX2-<n>` (no zero padding). This course has no instructor notes, so there are no notes page keys.

## 3. Sources

| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |
| :- | :- | :- | :- | :- |
| TM1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Turing Machine.pdf` | slides | `TM1-1` to `TM1-19` | `ROOT/src/TM1.txt` |
| TM2 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Turing Machine 2.pdf` | slides | `TM2-1` to `TM2-11` | `ROOT/src/TM2.txt` |
| TM3 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Variants of Turing Machine.pdf` | slides | `TM3-1` to `TM3-32` | `ROOT/src/TM3.txt` |
| DC1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Decidability Turing Machine.pdf` | slides | `DC1-1` to `DC1-14` | `ROOT/src/DC1.txt` |
| DC2 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Closure Properties and Unrestricted Grammar.pdf` | slides | `DC2-1` to `DC2-13` | `ROOT/src/DC2.txt` |
| UD1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Undecidability.pdf` | slides | `UD1-1` to `UD1-15` | `ROOT/src/UD1.txt` |
| UD2 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Reductions.pdf` | slides | `UD2-1` to `UD2-21` | `ROOT/src/UD2.txt` |
| UD3 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Rices Theorem.pdf` | slides | `UD3-1` to `UD3-9` | `ROOT/src/UD3.txt` |
| CX1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Computational Complexity Theoryewrfrr.pdf` | slides | `CX1-1` to `CX1-18` | `ROOT/src/CX1.txt` |
| CX2 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Np Completeness 1.pdf` | slides | `CX2-1` to `CX2-15` | `ROOT/src/CX2.txt` |
| all | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/CS_F351_1314_b012de8a-ae02-4abf-bda2-b556412569fd-786c1838-f5dc-4c43-a085-d004fcd12903.pdf` | course handout (scope and order only) | none | read with `pdftotext -layout` |

**What you cover.** Every point of your slides is present and explained (spec section 6). This course has no instructor notes or past papers in the folder, and no textbook: the slides are the only source of teaching. Its tutorial sheets and practice question banks are question sources (section 8). The handout names the textbook (Lewis and Papadimitriou, Elements of the Theory of Computation, second edition) and the reference books (Sipser; Hopcroft, Motwani and Ullman); the slides acknowledge Sipser. Where the slides lean on a standard fact they do not state (what a lexicographic ordering is, what BFS does, what a bijection is, what O notation hides), teach it from zero in plain words; anything you add from outside the slides is labelled as an addition (spec section 6, rule 10).

**Topics no deck covers (user decision, 2026-12-12).** Two handout topics are taught on this page although no slide teaches them. Each gets one short section marked `{slides:none}` that says in its first sentence that it is not on the slides and is a supplementary explanation (no textbook was available, so never name a chapter or credit a book); teach it from zero at the depth a short exam answer needs (definitions, one worked example, how it relates to what the slides teach). It carries a coverage duty for that topic only.

- t46, in `part22`: random access Turing machines (handout lectures 24 to 26; the handout points to the textbook, which was not available): the model (registers, a program counter, memory addressed by number, the instruction set), and the result that a random access machine can be simulated by a multitape TM, so it adds no power.
- t47, in `part24`: primitive recursive functions and mu-recursive functions (handout lectures 29 and 30, Lewis and Papadimitriou section 4.7): the basic functions (zero, successor, projections), composition and primitive recursion, examples (addition, multiplication, predecessor, monus), why every primitive recursive function is total, the minimalization operator, and that the mu-recursive functions are exactly the functions Turing machines compute.

**When two sources disagree** (a definition, formula, convention or number), state both with their links, say which one these notes follow and why. The rule is the course plan's `precedence`: `slides` (there is only one kind of source here, so a disagreement is between two slides, or between a slide and a standard fact; say which version you follow and why); a slip in either is an erratum corrected in place, and you say so. A difference that would change an exam answer goes into your report's conflicts table; the orchestrator takes it to the student.

**Look at every slide and page in your range, not only the text file.** Pictures, transition diagrams, tables, formulas set as images and handwriting are missing or garbled in the text. Render into your own folder under `/tmp`, never into the deck's folder or anywhere in OneDrive (Writer 1 uses `/tmp/toccnotes-w1`, Writer 2 `/tmp/toccnotes-w2`, Writer 3 `/tmp/toccnotes-w3`; `tmpPrefix` is in `ROOT/notes.config.ts`):

```sh
mkdir -p /tmp/toccnotes-wN
pdftoppm -r 60 -png -f A -l B "<deck pdf>" /tmp/toccnotes-wN/s     # slides A to B
pdftoppm -r 110 -png -f N -l N "<deck pdf>" /tmp/toccnotes-wN/hi   # one dense slide (transition tables, diagrams, small print)
awk 'BEGIN{RS="\f"} {print "=== page " NR " ==="; print}' ROOT/src/<ID>.txt   # the text one page at a time
```

(Do not split the text file with `sed 's/\f//'`: macOS sed reads `\f` as the letter f.)

Slides that are pictures only or nearly so (a title and a figure): TM1-7 to TM1-17 (the $a^nb^n$ machine built step by step, one transition diagram per slide), TM1-18 (transition diagram beside the transition table); TM2-6 and TM2-7 (configuration pictures), TM2-10 and TM2-11 (the equal 0s and 1s machine); TM3-7 to TM3-14 (the two tape palindrome machine step by step), TM3-17 (DTM against NTM computation pictures), TM3-20 (an NTM example), TM3-21 and TM3-22 (configuration graphs), TM3-31 and TM3-32 (the composite numbers NTM); UD1-6 (the diagonalization matrix), UD1-13 (the relationship of the classes as a picture); UD2-7 and UD2-9 (reduction pictures); CX1-5 (text only: the slide states the time n + 1 but draws no machine); CX2-13 (the formula and the proof text of 3SAT to clique; the slide has no graph, the notes draw it), CX2-15 (relationship between complexity classes). Formulas and pictures that are not in `src/<ID>.txt` or are garbled there: the blank symbol (the text shows "t" on TM1-5 and TM1-6; it is the blank glyph); the unions $\bigcup_{k \ge 0}$ on CX1-10; the negation bars on CX2-9, CX2-10, CX2-12 and CX2-13 (the text drops them, so read every literal from the image); the set on UD3-8; the exponents of every $a^n$, $1^n$, $0^n1^n$ (the text flattens them to "anbn").

**What you may assume the reader knows:** part20: everything on pages A and B (alphabets, strings and languages, DFAs, NFAs, regular expressions, the pumping lemma for regular languages, context-free grammars, Chomsky normal form, the CYK algorithm, pushdown automata, the CFL pumping lemma, closure properties). Pages A and B are separate files and links cannot reach them: name them in words ("the Lecture 17 notes on pushdown automata, page B") and restate, where it is used, the fact from them that your section needs. part21: part 20 (the TM model, the transition function, the formal 7 tuple, the $a^nb^n$ machine, Turing recognizable and decidable). part22: parts 20 and 21 (configurations, yields, accepting and rejecting computations). part23: parts 20 to 22 (multitape and nondeterministic TMs and their equivalence with the single tape TM). part24: parts 20 to 23 (encodings $\langle M \rangle$, the universal TM, decidable languages). part25: parts 20 to 24 (closure of decidable and recognizable languages, and the theorem that $L$ is decidable exactly when $L$ and its complement are both Turing recognizable). part26: parts 20 to 25 ($A_{TM}$ undecidable, $\overline{A_{TM}}$ not Turing recognizable, the halting problem). part27: part 26 (mapping reductions and their corollary). part28: parts 20 to 22 (the TM models and nondeterminism); complexity is new. part29: part 28 (running time, TIME and NTIME, P, NP, verifiers and certificates, co NP, the clique certificate). Link to what was taught earlier on this page instead of teaching it again; anything else is taught from zero.

## 4. Hard rules

1. **Read `SKILL/references/EXPLANATION_SPEC.md` in full first**; it is binding (section 1).
2. **Every slide point of your range is present and explained** (spec section 6), picture-only slides included. After any rewrite, check your range again page by page.
3. **Every number is recomputed twice**, the second time by a different route where one exists: every example, trace, table, count and check. In this subject "numbers" also means every machine run and every derivation: run every Turing machine you draw on at least one accepted and one rejected input, configuration by configuration, and run every grammar derivation to its end. Where a source's own number or machine is wrong, give its value, then the correction and why, next to that content (an erratum). The verified facts in section 7 never change.
4. **No em dashes (U+2014), no en dashes (U+2013)**, and no `--` or `---` in prose, captions, tables, figure notes or term cards. Ranges are written "0 to 199". Table separator rows use single hyphens (`| :- |`). `--` is fine inside code and inside TikZ paths.
5. **Never install software** of any kind (brew, pip, npm, npx downloads, LaTeX packages, apps). Use what is there: `pdftoppm`, `pdftotext`, `pdflatex` with the packages `ROOT/tex/preamble.tex` already loads, `node`, `python3`, `rg`. If something seems missing, say so in your report and carry on without it.
6. **Write only your own files** (section 2). Every file you write lives in `ROOT` (under the study-notes repo) or your `/tmp` folder, never in OneDrive or the course folder, which is read only. Never edit `preamble.tex`, `extract_diagrams.py`, `build-part.sh`, `test-part.tex`, `diagrams.json`, `notes.config.ts`, `web-content/slides/notes.json`, `web-content/topics.json`, `practice.json`, `conflicts.json`, anything under `web-app/` or `widgets/`, or another part's files. Anything you need changed there goes into your report.
7. **Write the whole part, then check it.** Write every section of your part into `ROOT/web-content/partN.md` (diagrams in `ROOT/tex/parts/partN.tex`). Hand it in only when `explain-checks.ts --claims` prints 0 errors on it and you have done the eight steps of spec section 12 (section 10).
8. **Every `#` and `##` heading carries a slide marker**, and every slide of your range is mapped by a marker or listed in your report as a skip with a reason (only blank, closing, "Questions?", sources-only, contents, reference list or repeated agenda pages qualify; title slides `<ID>-1` are already handled by the scaffold). A slide that repeats an earlier content slide is mapped to the same section as the original, not skipped. Where a recap slide repeats a slide of another part (TM2-2 to TM2-4 repeat TM1; CX2-2 repeats CX1-18), give it one short recap section that links to the fixed id in that part and adds only what the recap slide says that is new (TM2-3 writes the blank as B and a transition as "X, Y, D"). The orchestrator enters skips and picture-slide titles in `web-content/slides/notes.json`; you never edit it.
9. **Never rename an id once the page is published**: saved grades, pins and reading positions use them.
10. **Fixes are edits in place.** Checker failures and the student's requests for changes come back in this thread. Fix `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` in place, run the checks of section 10 again, and say what you changed. Never keep a copy of a part beside it: a stray `part*.md` in `web-content/` is a checker error (P5).

## 5. Format reminders for this project

All of `SKILL/references/CONTENT_FORMAT.md` applies. Project specifics:

- Every `#`, `##` and `###` heading has an explicit `{#id}` with your prefix.
- Each chapter ends with `## Quick Revision: <topic> {slides:none} {#<prefix>rev-...}` holding `:::recap` cards (CONTENT_FORMAT section 9).
- A figure kept beside the text: where a passage keeps reading one figure (a machine traced configuration by configuration against its transition diagram, the diagonalization matrix read by the proof, the clause graph read by the 3SAT to clique proof), mark the passage with `{pin:<diagram id>}` on its `##` or `###` heading, or on a line of its own above its first block (CONTENT_FORMAT section 8.8; when to pin is spec section 9). The figure stays where it is in the text. Answer every FP5 to FP8 warning in your report. Decide per section.
- Graphs (`:::graph`, CONTENT_FORMAT section 7.10): none is required and there is no target. Draw one only where spec section 9 says a graph is warranted, and never to give a section a picture. Charts on your slides: none in this page's range.
- Your md file ends with one `:::terms` block. Curate 15 to 25 terms; add `hide` rows for bold phrases that are not terms. Words these decks use in two senses, each of which needs its own name in your notes: "accept" for a machine on one string against "recognize" for a machine and its whole language; "halting TM" (a TM that halts on every input, a decider) against "halting state"; "reject" (enters $q_R$) against "does not accept" (rejects or loops); the slides' "recursive" and "recursively enumerable" are the same classes as "decidable" and "Turing recognizable" (TM1-19): say so once where it first happens and then keep one name per class.
- `:::overview` and `:::related` are not used (the checker rejects them).
- Conventions for this subject: the blank symbol is $\sqcup$ in math (the slides draw it as a blank glyph on TM1-5 and TM1-6 and write it B on TM1-18 and TM2-3: say once that both name the same symbol, and keep B only when you quote a slide's table). A transition is written $\delta(p, X) = (q, Y, L)$ in math and "X, Y, L" (read, write, move) on diagram edges, as TM2-3 does. Moves are L, R and, for multitape machines, S (stay). The accept and reject states are $q_A$ and $q_R$ (TM1-6). Encodings are $\langle M \rangle$ and $\langle M, w \rangle$. Complements are written $\overline{L}$ in math (the slides write L`); name the slide's form once. Language names as on the slides with subscripts: $A_{TM}$, $H_{TM}$, $E_{TM}$, $EQ_{TM}$, $A_{DFA}$, $E_{CFG}$, and so on. Reductions $\le_m$ (mapping, many to one) and $\le_p$ (polynomial time). Exponents always as math: $a^nb^n$, $1^n$, $0^n1^n$.

## 6. Registry: ids page C parts may link to

The checker requires each id to exist in the named file. You may add any other ids with your prefix. These links work inside page C only: pages A and B are separate files (section 3, "What you may assume").

| Id | File | What it is |
| :- | :- | :- |
| `tm1-turing-machine-a-mathematical-model` | `part20.md` | first chapter of part 20 |
| `tm2-turing-machine-configurations-and-langua` | `part21.md` | first chapter of part 21 |
| `tm3-multi-tape-stack-queue-and-non-determini` | `part22.md` | first chapter of part 22 |
| `dc1-decidability-properties-of-regular-and-c` | `part23.md` | first chapter of part 23 |
| `dc2-closure-of-decidable-and-recognizable-la` | `part24.md` | first chapter of part 24 |
| `ud1-undecidability-and-the-halting-problem` | `part25.md` | first chapter of part 25 |
| `ud2-reductions` | `part26.md` | first chapter of part 26 |
| `ud3-property-of-languages-and-rices-theorem` | `part27.md` | first chapter of part 27 |
| `cx1-time-and-space-complexity-p-np-and-co-np` | `part28.md` | first chapter of part 28 |
| `cx2-np-completeness` | `part29.md` | first chapter of part 29 |

Fixed section ids each part must create (as the `{#id}` of the `##` or `###` heading that teaches the content named), because a part written in the same or a later wave links to them. The orchestrator adds them to `checks.registry` when the part lands; until then a link to one of them from another part is a cross-file error the checker reports, which is expected.

| Id | File | The heading that teaches |
| :- | :- | :- |
| `tm1-formal-definition` | `part20.md` | the 7 tuple and the transition function (TM1-4 to TM1-6) |
| `tm1-anbn-machine` | `part20.md` | the TM for $\{a^nb^n \mid n \ge 1\}$ (TM1-7 to TM1-18) |
| `tm1-recognizable-decidable` | `part20.md` | halting TMs, Turing recognizable and decidable languages (TM1-19) |
| `tm2-configurations` | `part21.md` | configurations $uqv$, yields, start, accept and reject configurations (TM2-5 to TM2-9) |
| `tm3-multitape` | `part22.md` | the multitape TM and its single tape simulation (TM3-3 to TM3-5) |
| `tm3-ntm` | `part22.md` | the nondeterministic TM, configuration graphs and acceptance (TM3-17 to TM3-26) |
| `tm3-ntm-equivalence` | `part22.md` | every NTM has an equivalent DTM by breadth first search (TM3-27, TM3-28) |
| `dc1-universal-tm` | `part23.md` | encodings and the universal TM (DC1-3 to DC1-6) |
| `dc1-decidable-languages` | `part23.md` | $A_{DFA}$ to $EQ_{CFG}$ (DC1-7 to DC1-14) |
| `dc2-complement-theorem` | `part24.md` | $L$ decidable exactly when $L$ and $\overline{L}$ are Turing recognizable (DC2-8, DC2-9) |
| `dc2-unrestricted-grammars` | `part24.md` | unrestricted grammars and their equivalence with TMs (DC2-10 to DC2-13) |
| `ud1-church-turing` | `part25.md` | the Church Turing thesis (UD1-2) |
| `ud1-diagonalization` | `part25.md` | the non Turing recognizable language $L_d$ by diagonalization (UD1-5 to UD1-7) |
| `ud1-atm-undecidable` | `part25.md` | $A_{TM}$ is undecidable (UD1-8 to UD1-12) |
| `ud1-halting-problem` | `part25.md` | the halting problem $H_{TM}$ (UD1-14, UD1-15) |
| `ud2-mapping-reduction` | `part26.md` | computable functions and $L_1 \le_m L_2$ (UD2-4 to UD2-7) |
| `ud2-reduction-corollary` | `part26.md` | the proposition, the general pattern and the corollary (UD2-8 to UD2-10) |
| `ud3-rices-theorem` | `part27.md` | Rice's theorem and its proof (UD3-3 to UD3-8) |
| `cx1-p-and-np` | `part28.md` | the classes P and NP and the verifier definition (CX1-10, CX1-11) |
| `cx1-clique-certificate` | `part28.md` | the clique problem and its certificate (CX1-16) |
| `cx1-co-np` | `part28.md` | co NP and the open questions (CX1-17, CX1-18) |
| `cx2-np-complete` | `part29.md` | polynomial time reductions, NP hard and NP complete (CX2-3, CX2-4) |
| `cx2-sat-to-clique` | `part29.md` | the reduction $3SAT \le_p Clique$ (CX2-12, CX2-13) |

Other ids a later part needs (a formula box, a figure) are added here by the orchestrator from your report.

## 7. Verified facts and source errata (fill when known)

You verify every number, machine run and derivation yourself, twice. Known so far (orchestrator, read from the slide text; check each against the slide image):

| Part | Slide | What | Erratum or point to watch |
| :- | :- | :- | :- |
| part20 | TM1-18 | the transition table of the $a^nb^n$ machine, states A to E | The text of the table shows "B, a R" with a comma missing and gives "Halt" for every undefined pair. Check every entry against the transition diagram on the same slide and on TM1-17; where they differ, say so next to the table and follow the one that makes the machine correct, after running it on $aabb$ (accept), $aab$ (reject) and $abab$ (reject). Say what "Halt" means in the table (no transition: the machine rejects). |
| part20, part21 | TM1-5, TM1-6, TM1-18, TM2-3 | the blank symbol | Two spellings for one symbol (section 5, conventions). Not an error. |
| part20, part21, part22 | TM1-5 against TM2-3 | two tape models (widget engineer, verified by running the machines) | TM1-5 gives the tape a left end (a move L from the leftmost cell stays put); TM2-3 has blanks on both sides of the input. The TM2-11 machine (state C) and the TM3-14 machine (state q1) move left until they read the blank left of the input, so with a left end they loop forever (TM2 machine on `01`, TM3 machine on `0`). Each machine is correct on its own lecture's tape. Say which model each machine assumes, and where the TM2 and TM3 machines need the two sided tape. The `tm-run` widget runs each preset on its own lecture's tape and has a Tape switch that shows the loop. |
| part20 | TM1-18 | the $a^nb^n$ table | Checked by running: the TM1-18 table matches the TM1-17 diagram and decides the language on every input up to length 8. Start A, accept E, no reject state (an undefined pair rejects). |
| part22 | TM3-14 | the reject arrow | The reject arrow appears to start on the q1 to q2 arrow; it leaves q2 (it compares the two tapes). A drawing slip. |
| part21 | TM2-10, TM2-11 | the machine for equal numbers of 0s and 1s | Read the machine from the images; run it on $0110$ (accept), $001$ (reject) and the empty string (accept, since it has zero of each). |
| part22 | TM3-32 | the composite numbers NTM | The slide carries its own correction note: "In state F, replace B, B, L with Z, Z, L". Draw the corrected machine and say where the slide corrects itself. |
| part22 | TM3-15, TM3-16 | two stack and queue machines | TM3-15 says the two stack machine "is the subset of single tape machine and vice versa": the intended claim is that each can simulate the other, so the two are equivalent. Say it that way and show the simulation (left stack, right stack, head on the top of the right stack). |
| part23 | DC1-12 | $A_{CFG}$ by Chomsky normal form | A CNF derivation of a string of length $n \ge 1$ takes exactly $2n - 1$ steps; the empty string needs the rule $S \to \varepsilon$ and takes 1 step. Derive $2n - 1$ ($n - 1$ variable splitting steps plus $n$ terminal steps). The slide writes "2n-1" in step 2 after defining $n = |w|$ only there. |
| part23 | DC1-14 | $EQ_{CFG}$ | The slide says only "Not Decidable" and asks "Is $EQ_{CFG}$ Turing recognizable?" without an answer. The standard answer: it is not Turing recognizable (its complement is Turing recognizable: enumerate strings and test membership in both grammars with the $A_{CFG}$ decider). Give that answer as an addition and say the proof that $EQ_{CFG}$ is undecidable is not on the slides. |
| part24 | DC2-8, DC2-9 | the complement theorem | DC2-8 states "A language L is decidable if both L and L` are Turing recognizable", but DC2-9 proves both directions: the theorem is "if and only if". DC2-9 also writes "L is Turing recognizable via a TM M and L is Turing recognizable via a TM M`" where the second L must be $\overline{L}$. Errata, corrected in place. |
| part24 | DC2-11 | the unrestricted grammar for $\{a^nb^nc^n \mid n > 0\}$ | Derive $abc$ and $aabbcc$ completely, step by step, with the rule used on every line; also check the grammar can produce no string outside the language (say how the rules $FA \to a$, $aA \to aa$, $aB \to ab$ and the others force the order). Report any rule that does not work. |
| part24 | DC2-12 | the second unrestricted grammar | The language in the text is garbled ("anwnan, w = {a,b}+"). Read it from the image. If the slide's language and grammar do not match, say so in the notes, give the grammar as drawn with its derivation of one short string, and report it as unsure. |
| part25 | UD1-4 | numbering TMs by binary strings | Append a 1 on the left and read the result in binary. Work one example to the end (for example the bit string 0010 becomes 10010, which is 18). |
| part26 | UD2-12, UD2-21 | $\overline{A_{TM}} \le_m E_{TM}$ and $\overline{A_{TM}} \le_m REG_{TM}$ | Both prove "not Turing recognizable" because $\overline{A_{TM}}$ is not Turing recognizable (UD1-12). When $M$ loops on $w$, the machine $M'$ loops on every $x$, and $L(M') = \emptyset$ still: say so, since the slides say only "if M rejects w". |
| part27 | UD3-8 | the set $\overline{L_{\overline{P}}}$ | The text is garbled; read it from the image. It is $\{\langle M \rangle \mid \overline{P}(L(M)) = 0\} = \{\langle M \rangle \mid P(L(M)) = 1\} = L_P$. Explain why $A_{TM} \le_m L_{\overline{P}}$ gives $\overline{A_{TM}} \le_m L_P$ (the same function $f$ works for the complements). |
| part28 | CX1-5 | time complexity $n + 1$ | The slide draws no machine (checked: text boxes only). Part28 adds a labelled machine of its own that fits the claim. |
| part28 | CX1-10 | $P = \bigcup_{k \ge 0} TIME(n^k)$, $NP = \bigcup_{k \ge 0} NTIME(n^k)$ | Garbled in the text; read from the image. |
| part29 | CX2-8 | Cook Levin | The theorem is from 1971 (Cook) and 1973 (Levin); the slide says "In 1970s". Not an error. |
| part29 | CX2-11 | "$SAT \le_p 3SAT$ ... very easy" | The slide leaves the reduction as an exercise. Converting a formula to CNF by distributing can make it exponentially long, so the polynomial reduction gives each gate a fresh variable (the gate encoding): clauses for AND, OR and NOT, the root forced true, short clauses padded to 3 literals, both directions and the size bound, worked end to end on one non-CNF formula. Say this as an addition. Splitting one long clause $(l_1 \lor l_2 \lor l_3 \lor l_4)$ into $(l_1 \lor l_2 \lor z) \land (\overline{z} \lor l_3 \lor l_4)$ is a separate technique for clauses that are already long, not a way to reach clauses from an arbitrary formula. |
| part29 | CX2-12, CX2-13 | $3SAT \le_p Clique$ | The widget engineer read the image: the CX2-13 formula is $(x_1 \lor \overline{x_2} \lor x_3) \land (\overline{x_1} \lor x_3 \lor \overline{x_4}) \land (x_2 \lor \overline{x_3} \lor x_4)$ (9 vertices, 22 edges, $k = 3$, 10 of the 16 assignments satisfy it); check it yourself. The edge rule on CX2-12 is printed "$l_{ij} \ne l_{i'j'}$" with no negation bar in the image either: an erratum (taken literally it would join complementary literals). The edge rule loses its negation bar in the text: an edge joins $v_{ij}$ and $v_{i'j'}$ when $i \ne i'$ and $l_{ij}$ is not the negation of $l_{i'j'}$. Read the example formula's literals from the image of CX2-13, draw its graph, find a satisfying assignment and the clique of size $m$ it gives, and check the converse direction (a clique of size $m$ gives a satisfying assignment), which the slide does not prove. |

Strings the checker requires in each file (`checks.verified`; spaces ignored): none yet.

## 8. Diagrams and questions per part

Targets, not caps. Every diagram is TikZ in your `tex/parts/partN.tex` (CONTENT_FORMAT section 16: colours only from the preamble, hue names in figure notes), with a `:::diagram` and its `:::explain` in the md. Every question has a full solution in a form of spec section 5.

| Part | Diagrams (about) | Questions of your own (about) | Diagrams that must exist | Question kinds that must exist |
| :- | :-: | :-: | :- | :- |
| 20 | 8 | 8 | FA, PDA and TM compared (finite control, input, memory, head movement) (TM1-2, TM1-3); the tape, head and finite control with one transition $\delta(p, X) = (q, Y, L)$ shown before and after (TM1-4); the $a^nb^n$ machine built up as the slides build it (TM1-7 to TM1-17: draw the finished machine and the stages the slides show), and a trace of $aabb$ on the tape; the transition table beside the diagram (TM1-18) | design a TM for a given language and give its transition diagram and table; trace a TM on a string, configuration by configuration, to accept or reject; find an input on which a given TM loops; decidable against recognizable for a given machine; the 7 tuple of a drawn machine |
| 21 | 5 | 6 | the configuration $uqv$ drawn on a tape with the head (TM2-5 to TM2-7); a chain of configurations $C_0 \Rightarrow C_1 \Rightarrow \dots \Rightarrow C_k$ for one run; the equal 0s and 1s machine (TM2-10, TM2-11) | write the configuration sequence of a run; does $C_1$ yield $C_2$ in one step; design a machine that marks and matches symbols (equal counts, $ww^R$, $a^nb^nc^n$) and trace it |
| 22 | 12 | 10 | a k tape machine; the single tape simulation with the tapes side by side, # separators and marked head symbols (TM3-3, TM3-4); the two tape palindrome machine and a trace (TM3-6 to TM3-14); the two stack machine holding the tape left and right of the head (TM3-15); a queue machine (TM3-16); a deterministic computation as a path against a nondeterministic computation as a tree (TM3-17, TM3-21); a configuration graph (TM3-22, TM3-24); the BFS simulation with its queue of configurations (TM3-28); the composite numbers NTM, corrected (TM3-29 to TM3-32); the random access machine (t46) | trace the two tape palindrome machine; simulate a two tape step on the single tape layout; why BFS and not DFS for the NTM simulation (a branch can be infinite); count the configurations of a level of the tree; accept, reject or loop for an NTM from its computation tree; design an NTM by guess and check |
| 23 | 6 | 8 | a universal TM taking $\langle M, w \rangle$ (DC1-4 to DC1-6); one decider flow per language of DC1-7 to DC1-13 (or one table of all eight); the symmetric difference $L(C) = (L(A) \cap \overline{L(B)}) \cup (\overline{L(A)} \cap L(B))$ as a Venn picture (DC1-11); the marking algorithm for $E_{CFG}$ on an example grammar (DC1-13) | decide a given language about DFAs, NFAs, regular expressions or CFGs and write the decider; run the $E_{CFG}$ marking algorithm on a grammar; run the $E_{DFA}$ search on a DFA; why the $A_{CFG}$ decider needs CNF (a bound on derivation length) |
| 24 | 6 | 8 | union of decidable languages run one after the other against dovetailing for recognizable languages (DC2-2 to DC2-4); concatenation by a nondeterministic split (DC2-5); the complement theorem's two machines run in parallel (DC2-9); the class picture decidable inside recognizable and co recognizable; a derivation of $aabbcc$ in the DC2-11 grammar | is a class closed under an operation, with the machine; why the decidable union machine fails for recognizable languages; prove a language decidable from recognizers for it and its complement; derive a string in an unrestricted grammar; primitive recursive definitions of simple functions (t47) |
| 25 | 6 | 8 | the diagonalization matrix $O_{ij}$ with the diagonal flipped (UD1-6); machine $N$ built from $H$ and fed $\langle N \rangle$ (UD1-10, UD1-11); the relationship of decidable, recognizable and co recognizable with $A_{TM}$ and $\overline{A_{TM}}$ placed (UD1-13); $H'$ built from a halting problem decider (UD1-15) | the number of a TM from its bit string (UD1-4); run the diagonal argument on a small matrix; why $\overline{A_{TM}}$ is not recognizable; reduce the halting problem to $A_{TM}$ and back in words; the Church Turing thesis: what it claims and why it is not a theorem |
| 26 | 7 | 10 | a TM with input, work and output tapes (UD2-4, UD2-5); a mapping reduction as a function from $\Sigma^*$ to $\Sigma^*$ that sends $L_1$ into $L_2$ and its complement into the complement (UD2-6, UD2-7); the general pattern of a reduction proof (UD2-9); the machine $M'$ of each reduction ($E_{TM}$, $EQ_{TM}$, $CON_{TM}$, $REG_{TM}$) | give a mapping reduction and prove both directions; which conclusion follows (undecidable, not recognizable) from which known language; why the direction of the reduction matters; reduce $A_{TM}$ or $\overline{A_{TM}}$ to a new language about TMs |
| 27 | 4 | 8 | the property $P$ as a function from languages to $\{0, 1\}$ with trivial and non trivial cases (UD3-2); the machine $M'$ of the Case 1 reduction with $N$ hardcoded (UD3-5); the Case 2 reduction through the complement property (UD3-7, UD3-8) | is a given property non trivial and about the language (not the machine), and so does Rice's theorem apply; apply Rice's theorem to $EPS_{TM}$, $Three_{TM}$, $FIN_{TM}$ and to new languages; spot a property about machines (number of states, steps) where Rice's theorem does not apply |
| 28 | 6 | 8 | the CX1-5 machine and its step count; TIME, SPACE, NTIME and NSPACE (CX1-7, CX1-9) as a table; P inside NP with co NP, the open questions marked (CX1-18); a verifier taking $x$ and certificate $y$ (CX1-11); a graph isomorphism example with its bijection (CX1-12 to CX1-15); a clique certificate on a graph (CX1-16) | running time of a given TM in O notation; show a problem is in NP by giving a certificate and a polynomial verifier; check a given certificate (isomorphism, clique); is a problem in co NP and what its certificate is |
| 29 | 7 | 10 | polynomial time reduction and the chain $L' \le_p L_1 \le_p L_2$ (CX2-6, CX2-7); P, NP, NP complete and NP hard as a picture (CX2-15); a Boolean formula evaluated under an assignment (CX2-9); the 3SAT to clique graph of the CX2-13 formula with the clique from a satisfying assignment marked; the complement graph of clique to independent set (CX2-14) | prove a problem NP complete (in NP plus a reduction from a known NP complete problem); build the clique instance from a 3CNF formula and read the assignment from a clique; evaluate a formula under an assignment; reduce clique to independent set on a small graph; consequences: if an NP complete problem is in P |

No past papers are in the folder, so the question kinds above follow what the slides' own examples ask, at exam depth.

### Practice sheet problems and past paper questions

Added 2026-12-12: the user put the course's tutorial sheets and practice question banks in `TOC/tut-qns`. Every problem below is assigned to your part by the approved plan (`ROOT/course-plan.json`, unit `practice`) and is listed in `web-content/practice.json`.

| Unit (part) | Sheet | Problems | Text |
| :- | :- | :- | :- |
| TM1 (part20) | Tutorial 11 (`T11`) | 1a, 1b, 2, 3 | `ROOT/src/T11.txt`, page images `ROOT/src/sheets/T11-N.png` |
| TM3 (part22) | Tutorial 11 (`T11`) | 4 | `ROOT/src/T11.txt`, page images `ROOT/src/sheets/T11-N.png` |
| TM3 (part22) | Tutorial Sheets #11 (`TS11`) | 1 | `ROOT/src/TS11.txt`, page images `ROOT/src/sheets/TS11-N.png` |
| DC1 (part23) | Tutorial 3 (`T3`) | 2a, 2b, 2c, 2d, 2e, 2f, 2g | `ROOT/src/T3.txt`, page images `ROOT/src/sheets/T3-N.png` |
| DC1 (part23) | Tutorial Sheets #11 (`TS11`) | 2 | `ROOT/src/TS11.txt`, page images `ROOT/src/sheets/TS11-N.png` |
| DC1 (part23) | Practice Questions on Regular Languages (`RQ`) | B3b, B12, B14 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| DC2 (part24) | Tutorial Sheets #11 (`TS11`) | 4, 5 | `ROOT/src/TS11.txt`, page images `ROOT/src/sheets/TS11-N.png` |
| UD2 (part26) | Tutorial Sheets #11 (`TS11`) | 3, 6a | `ROOT/src/TS11.txt`, page images `ROOT/src/sheets/TS11-N.png` |

Read each problem from the page image as well as the text file: the text loses subscripts, superscripts and every drawn automaton. Ids like `2c` are Question 2, part (c); a bare number is the whole question.
- **Practice Questions on Regular Languages (`RQ`).** Its problem ids name the four numbered lists of the file: `A1` to `A20` are the first list "1)" to "20)" (pages 1 and 2); `B1` to `B20` are "Q1)" to "Q20)" (pages 2 to 6; `B1a` and `B1b` are Q1 (a) and (b), `B3a` and `B3b` are Q3 a) and b), `B8a` and `B8b` are Q8 a) and b)); `C1` to `C35` are "Questions from Regular Languages" 1. to 35. (pages 6 to 9); `D1` to `D20` are the last list 1) to 20) (pages 9 to 13). Name them in the question the same way: "From Practice Questions on Regular Languages, first list, Question 5." (A), "second list" (B), "third list" (C), "fourth list" (D). Q4 of the first list (A4): a near copy of this bank notes that the language is regular; use that as the **Check.**
- **Tutorial Sheets #11 (`TS11`).** This is a different sheet from Tutorial 11: name it exactly "Tutorial Sheets #11".

1. **Every problem of your sheets becomes a question**, or gets a drop reason in your report. The only reasons: it needs a tool or a machine, it is outside the scope the user set, or it is word for word another problem already taken (then say which question answers it). "Too easy" and "same path as another" are not reasons.
2. **The problem is kept**: its data, its parts and what it asks for are unchanged. Wording may be tidied; a problem that leans on a figure gets the figure redrawn in TikZ. A long problem with independent parts may become two questions.
3. **Attribution**: the question body starts with one clause naming the source, exactly as the sheet's label: "From Tutorial 4, Question 2c." The checker (CP3) looks for the label.
4. **The solution is written from zero**, at the depth of the worked examples in the notes. No sheet prints an answer; where a slide or a sheet note states one, it is only the known value of a **Check.** A sheet error is an erratum beside the solution and in your report.
5. **Multiple choice and fill in the blank** problems keep their options or blank; the solution gives the answer, the reasoning, and under **Common wrong answer.** the most tempting wrong answer and why it fails.
6. **Placement**: after every method the problem uses has been taught, in the chapter of the topic it exercises (your unit's part file), after the questions already there, in sheet order. A problem that needs a method taught later on this page goes at the end of the part that teaches it; say so in your report.
7. **Ids**: question ids keep your part's prefix, for example `l4-q-t2-1a` for Tutorial 2, Question 1a.

If a step would be clearer with a picture you cannot draw well in TikZ, describe it in your report for the diagram maker.

## 9. Widgets you may place

Interactive widgets built by an engineer while you write. Place one right after the concept it exercises (`:::widget <id> key=value ...`, CONTENT_FORMAT section 7.8), with a body that says what to try and what to watch (spec section 9). Use only the ids and keys below; other keys are errors. **Until a widget's pack lands, the checker reports `unknown widget id "<id>"` for every placement of it, and its key errors too: those errors are expected, they do not count against "0 errors in your file", and you list them in your report under Checks.** Every other error must be fixed.

| Id | Part | Keys and allowed values | With no keys it shows |
| :- | :- | :- | :- |
| `tm-run` | 20, 21, 22 | `preset` (`tm1-anbn` the machine of TM1-7 to TM1-18; `tm2-eq01` the machine of TM2-10 and TM2-11; `tm3-pal` the two tape palindrome machine of TM3-6 to TM3-14); `input` (a string over the preset's input alphabet; `e` for the empty string); `step` (`0`, a step number, `end`) | The $a^nb^n$ machine of TM1 on input `aabb` at step 0: the tape, the head, the current state, the configuration $uqv$ and the transition about to fire, with Step, Back and Run |
| `sat-clique` | 29 | `preset` (`cx2-13` the formula of CX2-13); `formula` (clauses separated by `;`, literals by `,`, a negated literal written with `~`: `x1,x2,x3;~x1,~x3,x4`); `assign` (one bit per variable in the order x1, x2, ...: `0110`) | The CX2-13 formula, its clause graph with $k = m$, and for the current assignment either the clique it gives or the clause it leaves false |

Example placement: `:::widget tm-run preset=tm1-anbn input=aab`. Inline link: `[try aab](#try:tm-run?preset=tm1-anbn&input=aab)`.

Both packs have landed (`widgets/tm`, `widgets/complexity`, listed in `widgetPacks`), so an unknown widget id error is now a real error. `tm-run`: `input` is `e` or 1 to 24 symbols of the preset's alphabet; without `input`, `tm2-eq01` and `tm3-pal` start on `0110`; the widget shows the blank as B in configurations (aabb ends as `XXYYBEB`) and stops at 1000 steps with "still running". `sat-clique`: up to 6 clauses over x1 to x8; missing `assign` bits count as 0; the default `assign=0000` satisfies the CX2-13 formula, and `assign=0100` leaves clause 1 false.

Every widget string a student reads lives in the pack's `strings.ts` as a draft; any rewrite of it is a request in your report, never an edit of `widgets/`.

## 10. Validation

Run from `ROOT`. Errors that name your file are yours to fix. Until every part exists, the checker also reports unwritten parts (CP0), cross-file links, total figure and question counts, topics of other parts and the slides of other ranges; those are expected.

```sh
tex/build-part.sh partN                                   # must print OK and no dash warning (NO PDF, exit 1, means the file has no diagram yet)
pdftoppm -r 70 -png tex/build/partN.pdf /tmp/toccnotes-wN/fig   # look at every diagram: nothing clipped, overlapping or unreadable
python3 -I tex/extract_diagrams.py partN                  # SVGs for the page; safe while other parts extract; removes drawings your part no longer has; report a failure, never edit the script
node web-app/scripts/check-content.ts --strict --slides   # structure, ids, links, KaTeX, slides, dashes, the course plan rules and the writing checks: 0 errors in your file (unknown widget ids excepted, section 9)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # spec section 12 step 1: 0 errors, then its claim, names and long-sentence work lists (also runs the graph rules G1 to G17 on the file)
rg -n '\x{2014}|\x{2013}|---|(^|[^<-])--([^>-]|$)' web-content/partN.md   # hits inside code are allowed; nothing else may print
rg -n '\x{2014}|\x{2013}' tex/parts/partN.tex             # must print nothing
```

Read every warning the checker prints for your file and decide each one against the spec. Optional: `node web-app/scripts/slide-audit.ts` writes a coverage audit (`ratings/slides/AUDIT.md`) and the topic matrix (`ratings/coverage/TOPICS.md`).

## 11. Your report

Reply with these, in this order, when the whole part is written and checked:

1. **Sections**: every `#`, `##` and `###` heading with its id, in order.
2. **Diagrams**: each id with its caption; say which ones you drew without seeing the slide picture clearly, so the note is checked against the drawing.
   Then each `{pin:}` marker: the figure, the heading or block it starts at, and where it ends.
3. **Questions**: each id with its title and the branch it fires that no worked example fired.
4. **Widgets placed**: id, presets and the section it sits in.
5. **Source to section map**: every slide of your range with the section id that explains it, or "skip" with the reason.
6. **Topic to section map**: every topic of your part (`ROOT/web-content/topics.json`, unit column) with the section ids that teach it, or "not taught" with the reason.
7. **Sheet problem ledger**: every problem of your sheets (section 8) with its question id, or "drop" with the reason.
8. **Conflicts**: the thing, source A with its key and wording, source B with its key and wording, the version followed, the reason, and whether an exam answer would change.
9. **Unsure points**: every source point or fact you were not sure about, with the slide.
10. **Errata**: each source error: where, what it shows, the correction and why (the ones of section 7 included, with where you placed them).
11. **The hand-ins of spec section 12, steps 1 to 8, in that order**: (1) the checker's last count line and your line for each warning or read item that stands; (2) the claim table; (3) one line per main idea (home; views; repeats cut); (4) path tables 1 and 2; (5) the names table; (6) the number of sentences you split; (7) the numbers recomputed, any erratum, and one "fails if" line per check; (8) the final count line, the slide-to-heading map, and anything in the spec you found unclear.
12. **Checks**: the final summary line of `check-content.ts`, and any error or warning left in your file with the reason it stays (unknown widget ids of packs not yet built, and links to fixed ids of section 6 that another part has not created yet, are listed here).
13. **Requests**: diagrams for the diagram maker, widget changes, ids you need from other parts, anything outside your files that should change.
