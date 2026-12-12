# Writing brief: Theory of Computation (CS F351) study notes, context-free languages and pushdown automata (page B)

For the 3 Opus writers (Claude Opus 5.5 writer threads). Parts go out in waves (section 2); the number of writers and the number of parts are independent.

```text
ROOT  = /Users/rishit/Coding/study-notes/subjects/toc-b
SKILL = /Users/rishit/Coding/study-notes/skill
```

This project produces `TOC_Notes_B_CFL_PDA.html` in `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes`: one offline HTML page built from `ROOT/web-content/part9.md` to `part19.md` and the diagrams in `ROOT/tex/parts/part9.tex` to `part19.tex` (every part file of the page, in reading order, as `AGENTS.md` lists them). A student who has never seen the subject reads it top to bottom on a laptop, with the current slide in a panel beside the notes. The course is split over three pages: page A (regular languages, Lectures 1 to 11, parts 1 to 8), this page B (context-free languages and pushdown automata, Lectures 12 to 23, parts 9 to 19) and page C (Turing machines, computability and complexity, parts 20 to 29, written first by the same three writer threads). The Comprehensive Examination is on 15 December 2026.

## 1. What is binding, in this order

1. **`SKILL/references/EXPLANATION_SPEC.md` is binding for everything you write.** Read it in full before you write a single line: every recipe, the model answer in section 11 and the hand-in lists of section 12. Then read the model answer again. Nothing in this brief changes the spec; if something here seems to, the spec wins and you say so in your report.
2. **The style to match: `SKILL/references/model-explanation/`.** Read its `README.md`, then the four screenshots in order. It is an explanation the student asked for: problem first, every slide element named and explained, every numerical step on its own line. The spec says how to write to that standard.
3. **`SKILL/references/CONTENT_FORMAT.md` is the format**: headings, ids, directives, links, slide markers, Quick Revision, the terms block, math, code, tables, the TikZ part file. Follow it exactly; the checker enforces it.
4. `ROOT/AGENTS.md`: project facts, the writer queue and commands. `ROOT/course-plan.json`: the approved course plan (topics, sources).
5. This brief: who writes what, sources, targets, widgets, commands and the report.

## 2. Who writes what

| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |
| :- | :- | :- | :- | :- | :- | :- |
| `part9` | 1 | 4 | L12 slides 1 to 22 | the slides only | `l12-` | `l12-context-free-grammars` |
| `part10` | 3 | 4 | L14 slides 1 to 11 | the slides only | `l14-` | `l14-grammars-derivations-parse-trees-and-amb` |
| `part11` | 2 | 5 | L15 slides 1 to 45 | the slides only | `l15-` | `l15-chomsky-normal-form-of-cfg` |
| `part12` | 1 | 5 | L16 slides 1 to 34 | the slides only | `l16-` | `l16-decision-problems-in-cfg` |
| `part13` | 3 | 5 | L17 slides 1 to 20 | the slides only | `l17-` | `l17-pushdown-automaton` |
| `part14` | 2 | 6 | L18 slides 1 to 19 | the slides only | `l18-` | `l18-equivalence-of-cfg-and-pda-cfg-to-pda` |
| `part15` | 1 | 6 | L19 slides 1 to 19 | the slides only | `l19-` | `l19-equivalence-of-cfg-and-pda-pda-to-cfg` |
| `part16` | 3 | 6 | L20 slides 1 to 13 | the slides only | `l20-` | `l20-closure-properties-of-cfls` |
| `part17` | 2 | 7 | L21 slides 1 to 26 | the slides only | `l21-` | `l21-determinism-in-pushdown-automaton` |
| `part18` | 1 | 7 | L22 slides 1 to 25 | the slides only | `l22-` | `l22-non-context-free-languages` |
| `part19` | 3 | 7 | L23 slides 1 to 32 | the slides only | `l23-` | `l23-closure-properties-of-dcfls-determinism` |

- You own `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` of your current part, and nothing else. Your next part arrives in this thread when its wave starts.
- Your first `#` heading carries your fixed first chapter id. Every explicit id, diagram id and question id in your files starts with your prefix.
- Links into another part use only the registry ids in section 6. Links to figures and questions (`#fig:`, `#q:`, `{{fig:}}`, `{{q:}}`) work across files, but name another part's figure or question only when the orchestrator confirms its id.
- Parts with the same wave number are written at about the same time. A part that builds on another part being written at the same time cannot read that part while you write: read the slides of that range to know what it teaches, link to the fixed ids of section 6 that it must create, and do not teach its content again. Page C (parts 20 to 29) is a separate file: links cannot reach it.
- Slide keys are `L12-<n>`, `L14-<n>` to `L23-<n>` (no zero padding). This course has no instructor notes, so there are no notes page keys.

## 3. Sources

| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |
| :- | :- | :- | :- | :- |
| L12 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 12-13.pdf` | slides | `L12-1` to `L12-22` | `ROOT/src/L12.txt` |
| L14 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 14.pdf` | slides | `L14-1` to `L14-11` | `ROOT/src/L14.txt` |
| L15 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 15.pdf` | slides | `L15-1` to `L15-45` | `ROOT/src/L15.txt` |
| L16 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 16.pdf` | slides | `L16-1` to `L16-34` | `ROOT/src/L16.txt` |
| L17 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 17.pdf` | slides | `L17-1` to `L17-20` | `ROOT/src/L17.txt` |
| L18 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 18.pdf` | slides | `L18-1` to `L18-19` | `ROOT/src/L18.txt` |
| L19 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 19.pdf` | slides | `L19-1` to `L19-19` | `ROOT/src/L19.txt` |
| L20 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 20.pdf` | slides | `L20-1` to `L20-13` | `ROOT/src/L20.txt` |
| L21 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 21.pdf` | slides | `L21-1` to `L21-26` | `ROOT/src/L21.txt` |
| L22 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 22.pdf` | slides | `L22-1` to `L22-25` | `ROOT/src/L22.txt` |
| L23 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 23.pdf` | slides | `L23-1` to `L23-32` | `ROOT/src/L23.txt` |
| all | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/CS_F351_1314_b012de8a-ae02-4abf-bda2-b556412569fd-786c1838-f5dc-4c43-a085-d004fcd12903.pdf` | course handout (scope and order only) | none | read with `pdftotext -layout` |

**What you cover.** Every point of your slides is present and explained (spec section 6). This course has no instructor notes or past papers in the folder, and no textbook: the slides are the only source of teaching. Its tutorial sheets and practice question banks are question sources (section 8). The handout names the textbook (Lewis and Papadimitriou, Elements of the Theory of Computation, second edition) and the reference books (Sipser; Hopcroft, Motwani and Ullman); the slides acknowledge Sipser, and L23's parsing slides follow Lewis and Papadimitriou. Where the slides lean on a standard fact they do not state, teach it from zero in plain words; anything you add from outside the slides is labelled as an addition (spec section 6, rule 10). Practice problems printed on the slides (L12-14, L15-45, L19-19, L22-25 and others) are course material: each becomes a question with a full solution, named "From Slide L15-45" in its first clause.

**When two sources disagree** (a definition, formula, convention or number), state both with their links, say which one these notes follow and why. The rule is the course plan's `precedence`: `slides` (there is only one kind of source here, so a disagreement is between two slides, or between a slide and a standard fact; say which version you follow and why); a slip in either is an erratum corrected in place, and you say so. A difference that would change an exam answer goes into your report's conflicts table; the orchestrator takes it to the student.

**Look at every slide and page in your range, not only the text file.** Pictures, transition diagrams, parse trees, tables, formulas set as images and handwriting are missing or garbled in the text. Render into your own folder under `/tmp`, never into the deck's folder or anywhere in OneDrive (Writer 1 uses `/tmp/tocbnotes-w1`, Writer 2 `/tmp/tocbnotes-w2`, Writer 3 `/tmp/tocbnotes-w3`; `tmpPrefix` is in `ROOT/notes.config.ts`):

```sh
mkdir -p /tmp/tocbnotes-wN
pdftoppm -r 60 -png -f A -l B "<deck pdf>" /tmp/tocbnotes-wN/s     # slides A to B
pdftoppm -r 110 -png -f N -l N "<deck pdf>" /tmp/tocbnotes-wN/hi   # one dense slide (transition diagrams, tables, small print)
awk 'BEGIN{RS="\f"} {print "=== page " NR " ==="; print}' ROOT/src/<ID>.txt   # the text one page at a time
```

(Do not split the text file with `sed 's/\f//'`: macOS sed reads `\f` as the letter f.)

Slides that are pictures only or nearly so (a title and a figure): L12-17 (the hierarchy as nested sets, $Type_{i+1} \subset Type_i$), L12-18 to L12-21 (the four grammar forms built up in nested boxes, Type 3 innermost), L14-5 (the parse tree of 000111), L14-6 (two parse trees of 011010); L16-10, L16-11 and L16-13 (variable dependency graphs, ranks written beside the nodes on L16-11), L16-21 to L16-32 (the CYK triangle, one cell filled per slide; the text keeps the cells but not their layout); L17-9 (input tape, finite control and stack), L17-12 to L17-18 (the PDA for $\{0^n c^2 1^n\}$ built one transition at a time beside the tape and the stack), L17-20 (the same PDA accepting by empty stack and by final state, side by side); L18-6 (the intermediate string $01A1A0$ split into consumed input and stack), L18-8 (the sentential form 00122201PQ0QQ12 split into terminals and stack symbols), L18-10 (the expansion loop "ε, P | QRS"), L18-12 (the matching loop "x, x | ε" beside a tape and a stack); L19-7 (the one state PDA with its seven loop labels); L21-4 (two machines, one marked deterministic, one not), L21-7 to L21-12 (the DPDA for $\{0^p1^p\}$ built step by step), L21-16 (the palindrome NPDA), L21-19 to L21-25 (the DPDA for $\{0^n1^m \mid n \ne m\}$ built step by step), L21-26 (regular inside DCFL inside CFL); L22-8 to L22-11 and L22-14 to L22-17 (parse trees with the repeated variable $R$, the subtrees $P_1$ and $P_2$, the cut $uvxyz$ and the pumped trees); L23-5 and L23-6 (the DPDA for $\{a^pb^p\}$), L23-9 to L23-17 (the complement DPDA built step by step, dead state $R$ and $R'$ added in green and red), L23-21 (an empty trace table for $M_1$, to be filled), L23-31 (the deterministic PDA $M_4$: its whole transition list is an image), L23-32 (the 27 row parse trace of id∗(id)$, an image).

Formulas and pictures that are not in `src/<ID>.txt` or are garbled there: every ε (the text drops it or prints a blank: "S→" on L12-6 is $S \to \varepsilon$, "A → aASA | a |" on L15-26 ends in $\varepsilon$; L12 and L15 to L21 print it as ∈, L23 writes it e as Lewis and Papadimitriou do); the symbols Σ, Γ, δ on L17-5, L17-7 and L17-11 (read the transition relation $\delta \subseteq (Q \times (\Sigma \cup \{\varepsilon\}) \times (\Gamma \cup \{\varepsilon\})) \times (Q \times \Gamma^*)$ from the image); ≥ and ≤ in set conditions (L12-6 "n  0" is $n \ge 0$); the star of $\Rightarrow^*$ on L12-9, L12-10 and L19-4 (printed on the line above); the Greek letters of the four grammar forms on L12-18 to L12-21 (read from the image of L12-21: Type 0 $\alpha A \beta \to \gamma$; Type 1 $\alpha A \beta \to \alpha \gamma \beta$ with $\gamma \in (V+T)^+$ and $|LHS| \le |RHS|$; Type 2 $A \to \alpha$, $\alpha \in (V+T)^*$; Type 3 $A \to xB \mid Bx \mid x$, $x \in \Sigma^*$); the exponent $2^r$ on L16-9 (text "2r"); the language of L17-12 (text "0n c21n" is $\{0^n c^2 1^n \mid n \ge 1\}$); the blank state slots of the PDA to CFG pattern on L19-5, L19-13 and L19-15; the complement prime on L20-9 (text "L2`" is $\overline{L_2}$); $d^{|V|+1}$ on L22-6, L22-12 and L22-18; the language $\{0^n 1^{n^2} \mid n \ge 0\}$ on L22-25(b); the missing opening brace in "L = 0p1p | p ≥ 0}" on L21-7 to L21-13 and L23-8; the exponents of every $0^n1^n$, $a^nb^nc^n$, $0^p1^{2p}$, $a^ib^jc^k$ (the text flattens them to "0n1n", "anbncn").

**What you may assume the reader knows:** part9: everything on page A (alphabets, strings and languages, $\Sigma^*$, DFAs, NFAs and ε moves, the subset construction, regular expressions, GNFA state elimination, closure of regular languages, DFA minimization, the pumping lemma for regular languages and that $\{0^n1^n\}$ is not regular). Page A is a separate file and links cannot reach it: name it in words ("the Lecture 11 notes on non-regular languages, page A") and restate, where it is used, the fact from it that your section needs. part10: part 9 (the 4 tuple CFG, yields and derives, $L(G)$, designing CFGs, the Chomsky hierarchy). part11: parts 9 and 10 (derivations, leftmost derivations, parse trees). part12: part 11 (CNF, the $2n - 1$ steps fact, removing ε rules, unit rules and useless symbols). part13: parts 9 and 10 (CFGs, leftmost derivations) and page A's NFA; the stack is new. part14: parts 10 and 13 (leftmost derivations, the PDA, its transition labels and acceptance by empty stack). part15: parts 11 and 13 (useless symbols, the PDA and acceptance by empty stack); part 14 is written in the same wave, so restate the one fact you use from it (every CFG has a PDA) and link `l18-cfg-to-pda` for it. part16: parts 9 and 13 (CFGs, PDAs) and page A's closure of regular languages and product construction. part17: parts 13 and 16 (the PDA, acceptance by final state, non closure of CFLs under complement). part18: parts 10 and 11 (parse trees, CNF) and page A's pumping lemma for regular languages; part 17 is in the same wave and is not needed. part19: parts 14, 16 and 17 (CFG to PDA, closure of CFLs, the DPDA, the end marker, DCFLs and the DPDA for $\{0^n1^m \mid n \ne m\}$; part 17 is written in the same wave, so link `l21-dpda-definition` and `l21-dcfl` and restate the DPDA of L21-25 where you complement it on L23-8 to L23-17). Link to what was taught earlier on this page instead of teaching it again; anything else is taught from zero.

## 4. Hard rules

1. **Read `SKILL/references/EXPLANATION_SPEC.md` in full first**; it is binding (section 1).
2. **Every slide point of your range is present and explained** (spec section 6), picture-only slides included. After any rewrite, check your range again page by page.
3. **Every number is recomputed twice**, the second time by a different route where one exists: every example, trace, table, count and check. In this subject "numbers" also means every machine run and every derivation: run every automaton you draw on at least one accepted and one rejected input, configuration by configuration, run every grammar derivation to its end, and recompute every table (CYK cells, CNF stages) cell by cell. Where a source's own number or machine is wrong, give its value, then the correction and why, next to that content (an erratum). The verified facts in section 7 never change.
4. **No em dashes (U+2014), no en dashes (U+2013)**, and no `--` or `---` in prose, captions, tables, figure notes or term cards. Ranges are written "0 to 199". Table separator rows use single hyphens (`| :- |`). `--` is fine inside code and inside TikZ paths.
5. **Never install software** of any kind (brew, pip, npm, npx downloads, LaTeX packages, apps). Use what is there: `pdftoppm`, `pdftotext`, `pdflatex` with the packages `ROOT/tex/preamble.tex` already loads, `node`, `python3`, `rg`. If something seems missing, say so in your report and carry on without it.
6. **Write only your own files** (section 2). Every file you write lives in `ROOT` (under the study-notes repo) or your `/tmp` folder, never in OneDrive or the course folder, which is read only. Never edit `preamble.tex`, `extract_diagrams.py`, `build-part.sh`, `test-part.tex`, `diagrams.json`, `notes.config.ts`, `web-content/slides/notes.json`, `web-content/topics.json`, `practice.json`, `conflicts.json`, anything under `web-app/` or `widgets/`, or another part's files. Anything you need changed there goes into your report.
7. **Write the whole part, then check it.** Write every section of your part into `ROOT/web-content/partN.md` (diagrams in `ROOT/tex/parts/partN.tex`). Hand it in only when `explain-checks.ts --claims` prints 0 errors on it and you have done the eight steps of spec section 12 (section 10).
8. **Every `#` and `##` heading carries a slide marker**, and every slide of your range is mapped by a marker or listed in your report as a skip with a reason (only blank, closing, "Questions?", sources-only, contents, reference list or repeated agenda pages qualify; title slides `<ID>-1` are already handled by the scaffold). A slide that repeats an earlier content slide is mapped to the same section as the original, not skipped. Where a recap slide repeats a slide of another part, give it one short recap section that links to the fixed id in that part and adds only what the recap slide says that is new. The orchestrator enters skips and picture-slide titles in `web-content/slides/notes.json`; you never edit it.
9. **Never rename an id once the page is published**: saved grades, pins and reading positions use them.
10. **Fixes are edits in place.** Checker failures and the student's requests for changes come back in this thread. Fix `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` in place, run the checks of section 10 again, and say what you changed. Never keep a copy of a part beside it: a stray `part*.md` in `web-content/` is a checker error (P5).

## 5. Format reminders for this project

All of `SKILL/references/CONTENT_FORMAT.md` applies. Project specifics:

- Every `#`, `##` and `###` heading has an explicit `{#id}` with your prefix.
- Each chapter ends with `## Quick Revision: <topic> {slides:none} {#<prefix>rev-...}` holding `:::recap` cards (CONTENT_FORMAT section 9).
- A figure kept beside the text: where a passage keeps reading one figure (a PDA traced move by move against its diagram, a CYK table filled cell by cell, a parse tree cut by the pumping lemma), mark the passage with `{pin:<diagram id>}` on its `##` or `###` heading, or on a line of its own above its first block (CONTENT_FORMAT section 8.8; when to pin is spec section 9). The figure stays where it is in the text. Answer every FP5 to FP8 warning in your report. Decide per section.
- Graphs (`:::graph`, CONTENT_FORMAT section 7.10): none is required and there is no target. Draw one only where spec section 9 says a graph is warranted, and never to give a section a picture. Charts on your slides: none in this page's range.
- Your md file ends with one `:::terms` block. Curate 15 to 25 terms; add `hide` rows for bold phrases that are not terms. Words these decks use in two senses, each of which needs its own name in your notes: "accept" for a grammar (L12-6, L12-7 and L12-11 say a grammar "accepts" a language; a grammar generates, an automaton recognizes or accepts; L12-2 even calls CFGs "a model to recognize languages") against "accept" for a PDA, which itself has two senses, by final state and by empty stack (L17-19, L17-20), that give two machines for one language and must never be mixed in one answer; "deterministic" for a DPDA (L21-3: at most one move in every situation, and ε moves are allowed when they never compete with an input move) against "deterministic" for a DFA (no ε moves at all); "useless" for a non-generating variable against an unreachable one (L15-16: remove non-generating first, then unreachable; the order changes the result on L15-17 and L15-18); "type" in the Chomsky hierarchy (a grammar is Type 0 to 3 by the form of its rules) against the class of the language (a Type 2 grammar such as $S \to AB, A \to a, B \to b$ on L12-22 can generate a regular language); "ID" (instantaneous description, L19-2) and "configuration" are the same thing: say so once and keep "configuration"; "rank" of a variable (L16-9, the longest path in the dependency graph) against the length of the longest string it generates.
- `:::overview` and `:::related` are not used (the checker rejects them).
- Conventions for this subject: ε is $\varepsilon$ in math (the slides write ∈ on L12 to L21 and e on L23, which follows Lewis and Papadimitriou; say once that all three name the empty string, and keep e only when you quote L23-20 to L23-32). Derivation steps are $\Rightarrow$ and $\Rightarrow^*$ (L12-9), never $\to$, which is reserved for rules (L12-6 and L12-7 write derivation steps with $\to$: say so once). Rules with one left side are grouped with $\mid$. A PDA transition is $\delta(p, a, X) = (q, \gamma)$ or the set form $(q, \gamma) \in \delta(p, a, X)$ in math, with $a \in \Sigma \cup \{\varepsilon\}$, $X \in \Gamma \cup \{\varepsilon\}$ and $\gamma \in \Gamma^*$ written with its leftmost symbol on top; on diagram edges it is "a, X | γ" (read, pop, push) as L17 and L21 draw it (L19-7 writes "a, X/γ"; L23-20 writes $((p, a, X), (q, \gamma))$: name both once). The bottom of stack marker is $z_0$ (L17, L19-9; L19-7 writes Z and L19-19 writes ⊥: same role). A configuration is $(q, w, \gamma)$ with $\gamma$ read top first, and one move is $\vdash$, many moves $\vdash^*$ (the slides draw "|---"; L18-19 writes each configuration as "δ(q, w, γ)", which is a configuration, not a value of δ). PDA tuples: the 6 tuple $(Q, \Sigma, \Gamma, \delta, q_0, F)$ of L17-11 and L21-5 (the start move pushes $z_0$) against the 7 tuple with $z_0$ of L19-4 and L19-9; say which one a definition uses. The PDA to CFG variables are $[q A p]$ (L19-4). CYK cells are $X_{i,j}$ for the substring $w_i \dots w_j$ (L16-17). The DPDA end marker is # (L21-6, L21-18); the parsing slides use $ (L23-20 to L23-32). Exponents always as math: $0^n1^n$, $a^nb^nc^n$, $0^p1^{2p}$, $0^n1^{n^2}$.

## 6. Registry: ids page B parts may link to

The checker requires each id to exist in the named file. You may add any other ids with your prefix. These links work inside page B only: pages A and C are separate files (section 3, "What you may assume").

| Id | File | What it is |
| :- | :- | :- |
| `l12-context-free-grammars` | `part9.md` | first chapter of part 9 |
| `l14-grammars-derivations-parse-trees-and-amb` | `part10.md` | first chapter of part 10 |
| `l15-chomsky-normal-form-of-cfg` | `part11.md` | first chapter of part 11 |
| `l16-decision-problems-in-cfg` | `part12.md` | first chapter of part 12 |
| `l17-pushdown-automaton` | `part13.md` | first chapter of part 13 |
| `l18-equivalence-of-cfg-and-pda-cfg-to-pda` | `part14.md` | first chapter of part 14 |
| `l19-equivalence-of-cfg-and-pda-pda-to-cfg` | `part15.md` | first chapter of part 15 |
| `l20-closure-properties-of-cfls` | `part16.md` | first chapter of part 16 |
| `l21-determinism-in-pushdown-automaton` | `part17.md` | first chapter of part 17 |
| `l22-non-context-free-languages` | `part18.md` | first chapter of part 18 |
| `l23-closure-properties-of-dcfls-determinism` | `part19.md` | first chapter of part 19 |

Fixed section ids each part must create (as the `{#id}` of the `##` or `###` heading that teaches the content named), because a part written in the same or a later wave links to them. The orchestrator adds them to `checks.registry` when the part lands; until then a link to one of them from another part is a cross-file error the checker reports, which is expected.

| Id | File | The heading that teaches |
| :- | :- | :- |
| `l12-cfg-formal-definition` | `part9.md` | the 4 tuple $(V, \Sigma, P, S)$, yields, derives and $L(G)$ (L12-8 to L12-10) |
| `l12-designing-cfgs` | `part9.md` | the design examples $a^nb^m$ with $n \le m \le 2n$, equal 0s and 1s, balanced brackets (L12-11 to L12-14) |
| `l12-chomsky-hierarchy` | `part9.md` | Types 0 to 3, their rule forms and machines (L12-15 to L12-22) |
| `l14-leftmost-rightmost` | `part10.md` | leftmost and rightmost derivations (L14-2, L14-3, L14-9) |
| `l14-parse-trees` | `part10.md` | parse trees and their properties (L14-4 to L14-7) |
| `l14-ambiguity` | `part10.md` | ambiguous strings, ambiguous grammars, inherent ambiguity (L14-8 to L14-11) |
| `l15-cnf-definition` | `part11.md` | the CNF rule forms and the $2n - 1$ steps fact (L15-4 to L15-6) |
| `l15-removing-null-unit-useless` | `part11.md` | removing ε rules, unit rules and useless symbols (L15-10 to L15-20) |
| `l15-cnf-conversion` | `part11.md` | the full conversion and the worked example to the final grammar (L15-21 to L15-36) |
| `l16-emptiness-finiteness` | `part12.md` | the emptiness test and the finiteness test with ranks (L16-3 to L16-13) |
| `l16-cyk` | `part12.md` | the CYK algorithm and the baaba table (L16-14 to L16-33) |
| `l17-pda-formal-definition` | `part13.md` | the PDA model, the transition relation and the 6 tuple (L17-2 to L17-11) |
| `l17-acceptance` | `part13.md` | acceptance by empty stack and by final state (L17-19, L17-20) |
| `l18-cfg-to-pda` | `part14.md` | the two state construction: expand on ε, match terminals (L18-13 to L18-17) |
| `l19-configurations` | `part15.md` | the instantaneous description $(q, w, \gamma)$ and $\vdash$ (L19-2) |
| `l19-pda-to-cfg` | `part15.md` | the $[qAp]$ construction (L19-3 to L19-6) |
| `l20-closure-cfl` | `part16.md` | union, concatenation, star and reversal by grammars (L20-3 to L20-6) |
| `l20-intersection-regular` | `part16.md` | the product of a PDA and a DFA, and difference with a regular language (L20-7 to L20-9) |
| `l20-non-closure` | `part16.md` | intersection, complement and difference fail (L20-10, L20-11) |
| `l21-dpda-definition` | `part17.md` | the DPDA conditions and the end marker (L21-3 to L21-6) |
| `l21-dcfl` | `part17.md` | DCFLs, why nondeterminism adds power, palindromes (L21-13 to L21-17) |
| `l22-cfl-pumping-lemma` | `part18.md` | the statement (L22-4, L22-18) |
| `l22-non-cfl-proofs` | `part18.md` | the method and the examples $a^nb^nc^n$, $ww$, $a^ib^jc^k$ (L22-19 to L22-24) |
| `l23-dcfl-closure` | `part19.md` | closure and non closure of DCFLs, complement by the dead state construction (L23-2 to L23-17) |
| `l23-left-factoring-recursion` | `part19.md` | left factoring and removing left recursion (L23-24, L23-28) |

Other ids a later part needs (a formula box, a figure) are added here by the orchestrator from your report.

## 7. Verified facts and source errata (fill when known)

You verify every number, run, table and derivation yourself, twice. Known so far (an auditor read every slide image and recomputed every worked example twice, by program where possible; check each against the slide image):

| Part | Slide | What | Erratum or point to watch |
| :- | :- | :- | :- |
| part9 | L12-7 | $S \to ASB \mid \varepsilon$, $A \to 0$, $B \to 11$ generates $\{0^p1^{2p} \mid p \ge 0\}$ | The derivation line "S → 0ASBB, S → 00BB" applies two rules in one step. Write it $0ASBB \Rightarrow 00SBB \Rightarrow 00BB \Rightarrow 0011B \Rightarrow 001111$, one rule per step, with $\Rightarrow$ (the slide writes $\to$). |
| part9 | L12-11 | $\{a^nb^m \mid n \le m \le 2n\}$: $S \to ASB \mid \varepsilon$, $A \to a$, $B \to bb \mid b$ | Correct: checked against the definition for every string up to length 9; the listed strings ab, aabbb, aaabbbb, aaaabbbbbb are all in the language. Derive aabbb in full. |
| part9 | L12-12, L12-13 | equal 0s and 1s by $S \to 1S0S \mid 0S1S \mid \varepsilon$; balanced brackets by $S \to [S] \mid SS \mid \varepsilon$ | Correct (the first checked for every string up to length 8). |
| part9 | L12-14 | practice (a) "$3n \le m \le 5m$" | Typo for $3n \le m \le 5n$ (as printed it is the condition $m \ge 3n$ only). Say so next to the problem. (c) $\{a^nb^mc^l \mid m = n + l\}$ is $a^nb^n \cdot b^lc^l$: $S \to XY$, $X \to aXb \mid \varepsilon$, $Y \to bYc \mid \varepsilon$. |
| part9 | L12-18 to L12-21 | Type 3 rules "A → xB \| Bx \| x" | Erratum: one grammar that mixes right linear rules ($A \to xB$) and left linear rules ($A \to Bx$) is not regular in general: $S \to aT$, $T \to Sb \mid b$ generates $\{a^nb^n \mid n \ge 1\}$. A regular grammar is all right linear ($A \to xB \mid x$) or all left linear ($A \to Bx \mid x$). Show the counterexample. |
| part9 | L12-20 | "In Type 1 Grammar, Start Variable can derive epsilon" | The condition is missing: $S \to \varepsilon$ is allowed only when $S$ appears on no right hand side. |
| part9 | L12-22 | the three classification answers | Correct, with one remark: $cA \to Bc$ is Type 1 under the length definition $|LHS| \le |RHS|$ that L12-20 prints, though it is not of the form $\alpha A \beta \to \alpha \gamma \beta$; $CAa \to Bc$ shrinks 3 symbols to 2, so the third grammar is Type 0. |
| part10 | L14-6 | two parse trees of 011010 in $S \to 1S0S \mid 0S1S \mid \varepsilon$ | Both read from the image and checked: tree 1 is $S \to 0S1S$, then $S \to 1S0S$ twice down the right; tree 2 is $S \to 0S1S$, right $S \to 1S0S$ whose middle $S \to 0S1S$. Both yield 011010. Write the leftmost derivation of each to show two leftmost derivations. |
| part10 | L14-9 | three derivations of 0101 | Derivations 1 and 3 are leftmost and different, so 0101 is ambiguous. Derivation 2 is neither leftmost nor rightmost (its step 3, 0S10S1S to 0S101S, rewrites the middle S; checked by program; corrected by Writer 3). |
| part10 | L14-11 | are $S \to SS \mid a$ and $S \to aSb \mid SS \mid \varepsilon$ ambiguous | The slide gives no answer. Both are ambiguous: aaa has two trees in the first; ab has $S \Rightarrow aSb \Rightarrow ab$ and $S \Rightarrow SS \Rightarrow aSbS \Rightarrow abS \Rightarrow ab$ in the second. Give these as an addition. |
| part11 | L15-5 | "every derivation of a string of n letters has exactly 2n − 1 steps" | True for $n \ge 1$ in CNF: $n - 1$ steps of the form $A \to BC$ and $n$ steps $A \to a$. The empty string takes 1 step ($S \to \varepsilon$). State the condition. |
| part11 | L15-17, L15-18 | useless symbols | Checked: L15-17 ends with $S \to a$ ($B$ and $C$ non-generating, then $A$ and $D$ unreachable); L15-18 ends with $S \to BaB$, $B \to bBb \mid a$ ($C$ non-generating, then $A$ unreachable). Remove non-generating symbols first: in the other order unreachable symbols can survive. |
| part11 | L15-26 to L15-36 | CNF of $S \to ASB \mid ab$, $A \to aASA \mid a \mid \varepsilon$, $B \to SbS \mid A \mid bb$ | Every intermediate grammar checked by hand, and the final grammar of L15-36 generates exactly the strings of the original up to length 10 (555 strings, checked by program). Point to watch: the worked example labels its stages Step 1 to Step 5 while the method slides number six steps (L15-8 to L15-24) and the summary L15-25 three; give one numbering and map the others. Shortening on L15-31 to L15-34 groups as $P \to AS$, $Q \to PA$ rather than the chain $A \to u_1A_1$ of L15-22; both are valid. |
| part11 | L15-37 to L15-44 | CNF of $S \to ASA \mid aB$, $A \to B \mid S$, $B \to b \mid \varepsilon$ (Sipser example 2.10) | Correct: final $S_0, S \to AC \mid DB \mid a \mid SA \mid AS$, $A \to b \mid AC \mid DB \mid a \mid SA \mid AS$, $B \to b$, $C \to SA$, $D \to a$; equal to the original on every string up to length 10. |
| part11 | L15-45 | practice $S \to aXbX$, $X \to aY \mid bY \mid \varepsilon$, $Y \to X \mid c$ | No answer on the slide. After the new start, ε removal ($X$ and $Y$ nullable) and unit removal: $S_0, S \to aXbX \mid abX \mid aXb \mid ab$, $X \to aY \mid bY \mid a \mid b$, $Y \to aY \mid bY \mid a \mid b \mid c$ (checked equal to the original up to length 10); then terminals and long rules as on L15-31 to L15-35. Use it as a question. |
| part12 | L16-8 to L16-11 | finiteness and ranks of $S \to AB$, $A \to BC \mid a$, $B \to CC \mid b$, $C \to a$ | Ranks from the image of L16-11: $R(S) = 3$, $R(A) = 2$, $R(B) = 1$, $R(C) = 0$; no cycle, so finite. $L = \{ab, aaa, bab, aaab, baaa, aaaaa\}$ (6 strings). Erratum on L16-9: "the maximum length string generated ... is $2^r$" is only an upper bound for a CNF grammar: $S$ has rank 3 and $2^3 = 8$, but its longest string is aaaaa, length 5 ($A$: bound 4, longest 3). Also "generated by that string" should be "by that variable". |
| part12 | L16-12, L16-13 | $A \to BC$, $B \to AC$, $C \to BA$ | $A$, $B$, $C$ never reach a terminal (a cycle among non-generating variables), so they are removed before the cycle test; the modified grammar $S \to XY$, $X \to YY \mid b$, $Y \to a$ is finite: $L = \{aaa, ba\}$. Say why the grammar must be reduced first. |
| part12 | L16-20 to L16-33 | CYK on baaba with $S \to AB \mid BC$, $A \to BA \mid a$, $B \to CC \mid b$, $C \to AB \mid a$ | Recomputed by program and by hand: row 1 $\{B\}, \{A,C\}, \{A,C\}, \{B\}, \{A,C\}$; row 2 $\{S,A\}, \{B\}, \{S,C\}, \{S,A\}$; row 3 $\emptyset, \{B\}, \{B\}$; row 4 $\emptyset, \{S,A,C\}$; row 5 $\{S,A,C\}$; $S \in X_{1,5}$, so baaba is in $L(G)$. Errata in the working: on L16-30 the pair $(X_{1,3}, X_{4,4})$ is $\emptyset \cdot \{B\} = \emptyset$ but the slide adds "B" to the candidate set; on L16-32 the pairs $(X_{1,3}, X_{4,5})$ and $(X_{1,4}, X_{5,5})$ are empty but the slide adds SA and AC. The empty set joined with any set is empty. The cells stay right because no rule has right side B, SA or AC. |
| part12 | L16-17, L16-18 | the table layout | $X_{i,j}$ holds the substring $w_i \dots w_j$, in the row of length $j - i + 1$ from the bottom; the slide's sentence mixes "jth row" and "jth character". A cell compares $j - i$ pairs, not "n pairs". |
| part13 | L17-12 to L17-20 | the PDA for $\{0^n c^2 1^n \mid n \ge 1\}$ | Read from the images: $S \xrightarrow{\varepsilon, \varepsilon \mid z_0} q_0$; $q_0$ loops $0, z_0 \mid 0z_0$ and $0, 0 \mid 00$; $q_0 \xrightarrow{c, 0 \mid 0} q_1 \xrightarrow{c, 0 \mid 0} q_3 \xrightarrow{1, 0 \mid \varepsilon} q_4$; $q_4$ loops $1, 0 \mid \varepsilon$; L17-20 adds $\varepsilon, z_0 \mid \varepsilon$ at $q_4$ (empty stack) or $q_4 \xrightarrow{\varepsilon, z_0 \mid z_0} A$ (final state). There is no $q_2$; keep the slide's names. Runs: 000cc111 accepted both ways; 00cc1 rejected (stuck in $q_4$ with $0z_0$); 0c1 rejected ($q_1$ has no move on 1). L17-19 says "while reading the entire string, if the stack becomes empty": acceptance is checked after the whole input is read. |
| part14 | L18-18, L18-19 | PDA for $S \to aSa \mid bSb \mid c$ and the run on abcba | Recomputed: $(p, abcba, \varepsilon) \vdash (q, abcba, S) \vdash (q, abcba, aSa) \vdash (q, bcba, Sa) \vdash (q, bcba, bSba) \vdash (q, cba, Sba) \vdash (q, cba, cba) \vdash (q, ba, ba) \vdash (q, a, a) \vdash (q, \varepsilon, \varepsilon)$: 9 moves, accepted by empty stack; matches the slide. The slide writes each configuration as "δ(q, w, γ)": they are configurations, not values of δ. Give a rejected run too (abca). |
| part15 | L19-7, L19-8 | grammar of the one state PDA ($0, Z/AZ$ and so on) | Read from the image. The grammar $S \to [qZq]$, $[qZq] \to 0[qAq][qZq] \mid 1[qBq][qZq] \mid \varepsilon$, $[qAq] \to 0[qAq][qAq] \mid 1$, $[qBq] \to 1[qBq][qBq] \mid 0$ generates exactly the strings with equally many 0s and 1s (checked up to length 10). The text prints "0[[qAq]" with a doubled bracket: a typo. |
| part15 | L19-9 to L19-18 | PDA to CFG for the machine with $q_0$, $q_1$, $z_0$, $X$ | The machine accepts $\{0^n1^m \mid 1 \le m \le n\}$ by empty stack. The 8 rules from transitions 1 and 2 (L19-14, L19-16) are right. Useless variables: $[q_0 z_0 q_0]$, $[q_0 X q_0]$, $[q_1 z_0 q_0]$ (listed on L19-17) and also $[q_1 X q_0]$, which has no rule at all. Final grammar (L19-18), renamed $S \to A$, $A \to 0BD$, $B \to 1 \mid 0BC$, $C \to 1 \mid \varepsilon$, $D \to \varepsilon$: generates exactly $\{0^n1^m \mid 1 \le m \le n\}$ (checked up to length 12). Derive 0001 and 0011 in it. |
| part15 | L19-19 | practice PDA with ⊥ | It is the L19-7 machine with Z written ⊥. Answer: $S \to [q\bot q]$, $[q\bot q] \to 0[qAq][q\bot q] \mid 1[qBq][q\bot q] \mid \varepsilon$, $[qAq] \to 0[qAq][qAq] \mid 1$, $[qBq] \to 1[qBq][qBq] \mid 0$; renamed $S \to 0AS \mid 1BS \mid \varepsilon$, $A \to 0AA \mid 1$, $B \to 1BB \mid 0$. |
| part16 | L20-10, L20-11 | non closure | $L_1 \cap L_2 = \{a^nb^nc^n\}$ with the grammar of L20-10 correct. "Similarly ... difference" needs its line: $\Sigma^*$ is context free and $\Sigma^* - L = \overline{L}$, so closure under difference would give closure under complement. |
| part16 | L20-12, L20-13 | homomorphisms | $h(\{00, 101\}) = \{aaaa, bbaabb\}$ correct. For $S \to 0S1 \mid 01$ with $h(0) = ab$, $h(1) = \varepsilon$: $h(L) = \{(ab)^n \mid n \ge 1\}$, grammar $S \to abS \mid ab$, correct. One example is not the proof: the general construction replaces every terminal $a$ in every rule by $h(a)$. The deck title says "CFLs and DCFLs" but DCFLs are in L23. |
| part16 | L20-8 | the product PDA | $F = F_N \times F_M$; on an ε move of the PDA the DFA state stays. Correct. |
| part17 | L21-4 | which machine is deterministic | Read from the image. Left machine (not deterministic): in $S$ with $z_0$ on top it has both $0, z_0 \mid 0z_0$ and $\varepsilon, z_0 \mid \varepsilon$, which breaks the second condition of L21-5. Right machine (deterministic): in $D$ with $z_0$ on top only the ε move exists, with 0 on top only input moves. |
| part17 | L21-7 to L21-12 | DPDA for $\{0^p1^p \mid p \ge 0\}$ with # | $S \xrightarrow{\varepsilon,\varepsilon \mid z_0} q_0$; $q_0$ loops $0, z_0 \mid 0z_0$, $0, 0 \mid 00$; $q_0 \xrightarrow{1, 0 \mid \varepsilon} q_1$, loop $1, 0 \mid \varepsilon$; $q_1 \xrightarrow{\#, z_0 \mid z_0} A$ and $q_0 \xrightarrow{\#, z_0 \mid z_0} A$. Runs: # and 0011# accepted; 001# and 011# rejected (no move). |
| part17 | L21-16 | NPDA for palindromes over $\{a, b\}$ | Correct: push loop in $q_1$, guess the middle by $\varepsilon, \varepsilon \mid \varepsilon$ (even) or $a, \varepsilon \mid \varepsilon$ / $b, \varepsilon \mid \varepsilon$ (odd), pop loop in $q_2$, $q_2 \xrightarrow{\varepsilon, z_0 \mid z_0} q_3$. Trace abbba (accepted) and abab (rejected on every branch). |
| part17 | L21-18 to L21-25 | DPDA for $\{0^n1^m \mid n, m \ge 1, n \ne m\}$ with # | Read from the image of L21-25 and checked state by state for determinism: $q_1$ pushes 0s; $q_2$ pops on 1; $q_2 \xrightarrow{1, z_0 \mid z_0} q_5$ (more 1s), $q_5 \xrightarrow{\#, z_0 \mid \varepsilon} q_6$; $q_2 \xrightarrow{\#, 0 \mid \varepsilon} q_3$, $q_3$ pops 0s on ε, $q_3 \xrightarrow{\varepsilon, z_0 \mid \varepsilon} q_4$. Runs: 0001# and 0111# accepted; 01#, 0# and 1# rejected. |
| part18 | L22-6, L22-12, L22-18 | the pumping constant | $p = d^{|V|+1}$ is one sufficient bound, with $d$ the larger of 2 and the longest right side; in CNF $d = 2$, so $p = 2^{|V|+1}$. Erratum to L22-6 and L22-18: the slides take $d$ as the longest right side, which fails for $S \to a$ ($d = 1$, $p = 1$); keep the correction beside the slide's form. |
| part18 | L22-13 | why $|vy| > 0$ | The slide's reason "R → R is not possible in CNF" is loose. Give the real one: in CNF the upper $R$ uses a rule $R \to BC$ and each of $B$, $C$ derives a non empty string, so $v$ or $y$ is non empty (or: if $vy = \varepsilon$, replacing $P_2$ by $P_1$ gives a smaller parse tree of $w$, against the choice of a smallest tree). |
| part18 | L22-21 | $a^nb^nc^n$ is not context free | Correct with $i = 0$ in every case, because $vxy$, of length at most $p$, cannot touch both a and c. Add the case the slide skips: if $v$ or $y$ holds two different letters, then $i = 2$ also breaks the order $a \dots b \dots c$. |
| part18 | L22-23 | $\{ww\}$ is not context free | Typo: "there are u, v, w, x, y such that z = uvxyz" should read "$u, v, x, y, z$ with $w = uvxyz$". The cases cover $vxy$ in the first half and across the middle; $vxy$ inside the second half is the mirror of cases 1 and 2 and must be said. |
| part18 | L22-24 | $\{a^ib^jc^k \mid i \le j \le k\}$ (Sipser example 2.36) | The five cases and pumping choices are right. Add: $v$ and $y$ cannot hold both a and c because $|vxy| \le p$. The slide title omits "is not a CFL". |
| part19 | L23-3 | DCFLs are not closed under concatenation | $L_{conc} \cap 0a^*b^*c^* = 0L_1 \cup 0L_2$ checked (the 0* part must be empty for the $0L_1$ branch and one 0 for the $L_2$ branch). The slide does not say why $0L_1 \cup 0L_2$ is not a DCFL: if it were, so would be $L_1 \cup L_2 = \{a^ib^jc^k \mid \text{not } i = j = k\}$, and by closure under complement and intersection with $a^*b^*c^*$ the language $\{a^nb^nc^n\}$ would be context free. Give this as an addition. |
| part19 | L23-8 to L23-17 | complement of the DPDA for $\{0^n1^m \mid n \ne m\}$ | Erratum on L23-17: after "interchange accepting and non-accepting states" the slide makes $q_3$ accepting. In the original, 0001# (in $L_1$) reaches $q_3$ with the whole input read and then accepts by ε moves to $q_4$; with $q_3$ accepting, the complement machine also accepts 0001#. The intermediate ε state $q_3$ must stay non accepting: with every input ending in #, the correct accepting set is $\{R, R'\}$. Checked: #, 1#, 0#, 01# and 0010# accepted; 0001# and 0111# rejected. Also the green moves out of $q_5$ on top 0 never fire ($q_5$ always has $z_0$ on top). The red move $\varepsilon, 0 \mid \varepsilon$ is a loop on $R$ (its label sits next to $q_4$), and it does fire (00#), as Writer 3 found. |
| part19 | L23-20, L23-21 | $M_1$ with lookahead states for $S \to aSb \mid e$ | L23-21 shows an empty trace table. Fill it for aabb$: $(p, aabb\$, e)$, $(q, aabb\$, S)$, $(q_a, abb\$, S)$, $(q_a, abb\$, aSb)$, $(q, abb\$, Sb)$, $(q_a, bb\$, Sb)$, $(q_a, bb\$, aSbb)$, $(q, bb\$, Sbb)$, $(q_b, b\$, Sbb)$, $(q_b, b\$, bb)$, $(q, b\$, b)$, $(q_b, \$, b)$, $(q, \$, e)$, $(q_\$, e, e)$: accepted (14 configurations, rules $S \to aSb$ twice and $S \to e$ once). Show one rejected run (aab$). |
| part19 | L23-22 | $S \to aSA \mid e$, $A \to abS \mid c$ | One symbol of lookahead cannot choose: with $S$ on top and a next, both $S \to aSA$ and $S \to e$ (followed by $A \to abS$) fit. Correct. |
| part19 | L23-31 | the deterministic PDA $M_4$ | Read from the image and checked against FIRST and FOLLOW sets: $E' \to e$ on ) or $; $T' \to e$ on +, ) or $; $A \to e$ on +, ∗, ) or $. $E \to TE'$ is listed "for each $a \in \Sigma \cup \{\$\}$"; on $ or + the machine then sticks at $F$, so it rejects correctly, but say so. |
| part19 | L23-32 | the parse of id∗(id)$ by $M_4$ (27 rows) | Recomputed move by move. Errata in the "Rule of G′" column: step 20 cites rule 10 ($A \to (E)$) but the stack $T'E')T'E'$ shows rule 9 ($A \to e$) was used, with lookahead ); step 23 cites rule 6 but it is the move that matches ")" (no rule). The rules used, in order, are 1, 4, 8, 9, 5, 7, 1, 4, 8, 9, 6, 3, 6, 3: exactly the leftmost derivation of id∗(id). |

Strings the checker requires in each file (`checks.verified`; spaces ignored): none yet. Candidates once audited: `part12.md`: `{S,A,C}`; `part15.md`: `B \to 1 \mid 0BC`.

## 8. Diagrams and questions per part

Targets, not caps. Every diagram is TikZ in your `tex/parts/partN.tex` (CONTENT_FORMAT section 16: colours only from the preamble, hue names in figure notes), with a `:::diagram` and its `:::explain` in the md. Every question has a full solution in a form of spec section 5.

| Part | Diagrams (about) | Questions of your own (about) | Diagrams that must exist | Question kinds that must exist |
| :- | :-: | :-: | :- | :- |
| 9 | 5 | 8 | a derivation of 000111 in $S \to 0S1 \mid \varepsilon$ written step by step (L12-5, L12-6); the hierarchy as nested sets with machine names (L12-16, L12-17); the four rule forms in nested boxes, corrected for Type 3 (L12-18 to L12-21) | design a CFG for a language ($a^nb^m$ with bounds, $a^nb^mc^l$ with $m = n + l$, equal counts, balanced strings) and derive one string; give the language of a grammar; classify a grammar by highest type; why a grammar mixing left and right linear rules can be non regular |
| 10 | 6 | 8 | the parse tree of 000111 (L14-5); both parse trees of 011010 (L14-6); the two leftmost derivations of 0101 beside their trees (L14-9); two trees of aaa for $S \to SS \mid a$ (L14-11) | leftmost and rightmost derivations of a string; draw the parse tree; show a grammar ambiguous by two leftmost derivations or two trees; give an unambiguous grammar for the same language; is a string ambiguous |
| 11 | 6 | 10 | the conversion pipeline (new start, ε rules, unit rules, useless symbols, long rules, terminals) (L15-8 to L15-25); the CNF example 1 grammar after each stage (L15-26 to L15-36); a binary parse tree in CNF (L15-6); the dependency of useless symbol removal order (L15-17, L15-18) | convert a CFG to CNF showing every stage (L15-45 kind); remove ε rules, unit rules or useless symbols alone; count derivation steps in CNF ($2n - 1$); find nullable variables |
| 12 | 6 | 8 | the dependency graphs with ranks (L16-10, L16-11, L16-13); the CYK triangle for baaba filled cell by cell (L16-21 to L16-32) | is $L(G)$ empty; is $L(G)$ finite, with ranks and the longest string; run CYK on a string and grammar, filling every cell with its pairs; find a parse tree from the table; which CFG problems are undecidable (L16-34) |
| 13 | 6 | 8 | the PDA schematic (L17-9); the $0^nc^21^n$ PDA by empty stack and by final state (L17-20); a run of 000cc111 with the stack after each move (L17-13 to L17-18) | design a PDA for a language ($0^n1^n$, $ww^R$, $a^nb^{2n}$, equal counts) and trace an accepted and a rejected string; convert final state acceptance to empty stack acceptance and back; write the 6 tuple of a drawn PDA |
| 14 | 4 | 6 | the two state PDA of a grammar with the expand loops and the match loops (L18-10, L18-12, L18-17); the stack during the run on abcba (L18-19); the sentential form split into consumed input and stack (L18-8) | build the PDA of a grammar; trace it on a string, configuration by configuration, against the leftmost derivation; why the PDA simulates leftmost derivations |
| 15 | 4 | 6 | the one state PDA of L19-7; the 8 productions of transitions 1 and 2 as a table of state choices (L19-13 to L19-16); the useless variable check (L19-17) | convert a PDA (empty stack) to a CFG and simplify it; count the variables $[qAp]$; give the language of the PDA and check the grammar on two strings; write configurations and $\vdash$ |
| 16 | 4 | 8 | the union, concatenation and star grammars as diagrams of start rules (L20-3 to L20-5); the product of a PDA and a DFA (L20-7, L20-8) | is a class closed under an operation, with the construction; use closure with a regular language to show a language is not context free; non closure under intersection with a counterexample; apply a homomorphism to a grammar |
| 17 | 6 | 8 | the two machines of L21-4 with the conflicting moves marked; the DPDA for $0^p1^p$ with # (L21-12); the palindrome NPDA (L21-16); the DPDA for $0^n1^m$, $n \ne m$ (L21-25); the hierarchy regular, DCFL, CFL (L21-26) | is a given PDA deterministic (check both conditions); design a DPDA with an end marker and trace it; why palindromes need nondeterminism; give a DCFL that is not regular and a CFL that is not a DCFL |
| 18 | 6 | 10 | a parse tree with a long path and the repeated variable $R$ (L22-8, L22-9); the cut into $u, v, x, y, z$ (L22-10, L22-11); the trees for $i = 0$ and $i = 2$ (L22-15 to L22-17) | prove a language not context free with the pumping lemma, every case of $vxy$ treated ($a^nb^nc^n$, $ww$, $a^ib^jc^k$ with $i \le j \le k$, $a^nb^mc^nd^m$, $0^n1^{n^2}$, $0^n$ prime); compute a sufficient pumping bound for a grammar; spot the flaw in a wrong pumping proof |
| 19 | 6 | 10 | the counterexample for concatenation (L23-3); the complement DPDA with $R$ and $R'$, corrected (L23-9 to L23-17); the trace table of $M_1$ on aabb$ (L23-21); the parse tree of id∗(id) beside the $M_4$ trace (L23-32) | is DCFL closed under an operation, with a counterexample; complement a DPDA and trace both machines; left factor and remove left recursion from a grammar; build the lookahead PDA and trace a parse; why one lookahead symbol is not enough for a given grammar |

No past papers are in the folder, so the question kinds above follow what the slides' own examples ask, at exam depth.

### Practice sheet problems and past paper questions

Added 2026-12-12: the user put the course's tutorial sheets and practice question banks in `TOC/tut-qns`. Every problem below is assigned to your part by the approved plan (`ROOT/course-plan.json`, unit `practice`) and is listed in `web-content/practice.json`.

| Unit (part) | Sheet | Problems | Text |
| :- | :- | :- | :- |
| L12 (part9) | Tutorial 5 (`T5`) | 1a, 1b, 1c, 1d, 1e, 1f, 1g, 1h, 2a, 2b, 2c, 2d, 2e, 2f, 2g, 2h | `ROOT/src/T5.txt`, page images `ROOT/src/sheets/T5-N.png` |
| L12 (part9) | Practice Questions on CFG/PDA (`CP`) | 1, 2, 4, 5a, 7, 18, 20, 27, 28, 30 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L12 (part9) | Practice Questions on Regular Languages (`RQ`) | A13, A20 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L14 (part10) | Practice Questions on CFG/PDA (`CP`) | 3, 5b, 9, 26 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L15 (part11) | Tutorial 6 (`T6`) | 1a, 1b, 1c, 1d, 2 | `ROOT/src/T6.txt`, page images `ROOT/src/sheets/T6-N.png` |
| L15 (part11) | Practice Questions on CFG/PDA (`CP`) | 8 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L16 (part12) | Tutorial 6 (`T6`) | 3a, 3b, 4a, 4b | `ROOT/src/T6.txt`, page images `ROOT/src/sheets/T6-N.png` |
| L16 (part12) | Tutorial 7 (`T7`) | 1a, 1b, 1c | `ROOT/src/T7.txt`, page images `ROOT/src/sheets/T7-N.png` |
| L17 (part13) | Tutorial 8 (`T8`) | 1a, 1b, 1c, 2a, 2b, 3, 4a, 4b, 4c, 4d | `ROOT/src/T8.txt`, page images `ROOT/src/sheets/T8-N.png` |
| L17 (part13) | Practice Questions on CFG/PDA (`CP`) | 11, 13a, 13b, 14 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L18 (part14) | Practice Questions on CFG/PDA (`CP`) | 15 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L20 (part16) | Tutorial 7 (`T7`) | 2a, 2b, 3a, 3b, 4 | `ROOT/src/T7.txt`, page images `ROOT/src/sheets/T7-N.png` |
| L20 (part16) | Practice Questions on CFG/PDA (`CP`) | 6, 10, 16, 19, 21, 24, 25, 29 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L21 (part17) | Tutorial 9 (`T9`) | 1a, 1b, 1c, 2a, 2b, 2c | `ROOT/src/T9.txt`, page images `ROOT/src/sheets/T9-N.png` |
| L21 (part17) | Practice Questions on CFG/PDA (`CP`) | 23 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L22 (part18) | Tutorial 10 (`T10`) | 1a, 1b, 1c, 1d, 1e, 2a, 2b, 2c | `ROOT/src/T10.txt`, page images `ROOT/src/sheets/T10-N.png` |
| L22 (part18) | Practice Questions on CFG/PDA (`CP`) | 12, 17, 22 | `ROOT/src/CP.txt`, page images `ROOT/src/sheets/CP-N.png` |
| L23 (part19) | Tutorial 9 (`T9`) | 3 | `ROOT/src/T9.txt`, page images `ROOT/src/sheets/T9-N.png` |
| L23 (part19) | Tutorial 10 (`T10`) | 3a, 3b | `ROOT/src/T10.txt`, page images `ROOT/src/sheets/T10-N.png` |

Read each problem from the page image as well as the text file: the text loses subscripts, superscripts and every drawn automaton. Ids like `2c` are Question 2, part (c); a bare number is the whole question.
- **Practice Questions on Regular Languages (`RQ`).** Its problem ids name the four numbered lists of the file: `A1` to `A20` are the first list "1)" to "20)" (pages 1 and 2); `B1` to `B20` are "Q1)" to "Q20)" (pages 2 to 6; `B1a` and `B1b` are Q1 (a) and (b), `B3a` and `B3b` are Q3 a) and b), `B8a` and `B8b` are Q8 a) and b)); `C1` to `C35` are "Questions from Regular Languages" 1. to 35. (pages 6 to 9); `D1` to `D20` are the last list 1) to 20) (pages 9 to 13). Name them in the question the same way: "From Practice Questions on Regular Languages, first list, Question 5." (A), "second list" (B), "third list" (C), "fourth list" (D). Q4 of the first list (A4): a near copy of this bank notes that the language is regular; use that as the **Check.**
- **Practice Questions on CFG/PDA (`CP`).** Q9 and Q29 print part of their statement as an image: read it from the page image. Q2 and Q13 draw their automaton: read it from the page image and redraw it in TikZ.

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
| `pda-run` | 13, 14, 17, 19 | `preset` (`l17-0nc21n-stack` the PDA of L17-20 accepting by empty stack; `l17-0nc21n-final` the same accepting by final state; `l18-wcwr` the two state PDA of $S \to aSa \mid bSb \mid c$ of L18-18; `l21-0p1p` the DPDA of L21-12; `l21-pal` the palindrome NPDA of L21-16; `l21-neq` the DPDA of L21-25); `input` (a string over the preset's input alphabet, # or $ included where the preset uses one; `e` for the empty string); `step` (`0`, a step number, `end`) | The L17 PDA (empty stack) on 000cc111 at step 0: the tape and head, the stack drawn top up, the state, the configuration $(q, w, \gamma)$ and the moves that can fire (one for a DPDA, several branches listed for an NPDA), with Step, Back and Run |
| `cyk-table` | 12 | `preset` (`l16-baaba` the grammar and string of L16-20); `grammar` (CNF rules separated by `;`, alternatives by `\|`, for example `S>AB\|BC;A>BA\|a`); `input` (a string over the grammar's terminals); `step` (`0`, a cell number in filling order, `end`) | The baaba table of L16-20 empty, with the cell being filled, the pairs $(X_{i,k}, X_{k+1,j})$ it compares, the candidate set and the rules that match, then the verdict |
| `cnf-steps` | 11 | `preset` (`l15-ex1` the grammar of L15-26; `l15-ex2` the grammar of L15-37; `l15-prac` the grammar of L15-45); `stage` (`start`, `null`, `unit`, `useless`, `long`, `terminals`, `end`) | Example 1 of L15-26 at `start`, the rules added and removed at each stage highlighted, and a check box that tests a string in both grammars |

Example placement: `:::widget pda-run preset=l21-neq input=0111#`. Inline link: `[try abab](#try:pda-run?preset=l21-pal&input=abab)`. 

All three packs have landed (`widgets/pda`, `widgets/cyk`, `widgets/cnf`), so an unknown widget id error is now a real error. `pda-run`: `input` is `e` or up to 24 symbols from 0, 1, a, b, c, # and $; the `l21-0p1p` and `l21-neq` inputs must end in `#` (the empty word of $0^p1^p$ is `#`); `step` counts moves (abcba accepts at step 9, 000cc111 at step 10); empty stack acceptance needs at least one move. In a `#try:` link write # as `%23` and $ as `%24` (`[try 0111#](#try:pda-run?preset=l21-neq&input=0111%23)`); in a `:::widget` line write them as they are. `cyk-table`: `grammar` has no spaces; cells are numbered row by row from the bottom, left to right (baaba: row 1 is cells 1 to 5, $X_{1,4}$ is cell 13, $X_{1,5}$ is cell 15 = `end`); a `|` inside a markdown table cell breaks the table, so put grammars in prose. The widget does not add the L16-30 and L16-32 erratum candidates. `cnf-steps`: the widget numbers six stages; for the slides' worked examples, which skip the useless symbol step, the `useless` stage shows "Nothing changes at this stage"; it also has an "edit the grammar" box.

Every widget string a student reads lives in the pack's `strings.ts` as a draft; any rewrite of it is a request in your report, never an edit of `widgets/`.

## 10. Validation

Run from `ROOT`. Errors that name your file are yours to fix. Until every part exists, the checker also reports unwritten parts (CP0), cross-file links, total figure and question counts, topics of other parts and the slides of other ranges; those are expected.

```sh
tex/build-part.sh partN                                   # must print OK and no dash warning (NO PDF, exit 1, means the file has no diagram yet)
pdftoppm -r 70 -png tex/build/partN.pdf /tmp/tocbnotes-wN/fig   # look at every diagram: nothing clipped, overlapping or unreadable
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
