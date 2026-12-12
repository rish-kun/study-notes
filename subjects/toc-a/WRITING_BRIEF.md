# Writing brief: Theory of Computation (CS F351) study notes, finite automata and regular languages (page A)

For the 3 Opus writers (Claude Opus 5.5 writer threads). Parts go out in waves (section 2); the number of writers and the number of parts are independent.

```text
ROOT  = /Users/rishit/Coding/study-notes/subjects/toc-a
SKILL = /Users/rishit/Coding/study-notes/skill
```

This project produces `TOC_Notes_A_Regular_Languages.html` in `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/notes`: one offline HTML page built from `ROOT/web-content/part1.md` to `part8.md` and the diagrams in `ROOT/tex/parts/part1.tex` to `part8.tex` (every part file of the page, in reading order, as `AGENTS.md` lists them). A student who has never seen the subject reads it top to bottom on a laptop, with the current slide in a panel beside the notes. The course is split over three pages: this page A (regular languages, Lectures 1 to 11, parts 1 to 8), page B (context-free languages and pushdown automata, Lectures 12 to 23, parts 9 to 19) and page C (Turing machines, computability and complexity, parts 20 to 29); pages C and B were written first by the same three writer threads. The Comprehensive Examination is on 15 December 2026.

## 1. What is binding, in this order

1. **`SKILL/references/EXPLANATION_SPEC.md` is binding for everything you write.** Read it in full before you write a single line: every recipe, the model answer in section 11 and the hand-in lists of section 12. Then read the model answer again. Nothing in this brief changes the spec; if something here seems to, the spec wins and you say so in your report.
2. **The style to match: `SKILL/references/model-explanation/`.** Read its `README.md`, then the four screenshots in order. It is an explanation the student asked for: problem first, every slide element named and explained, every numerical step on its own line. The spec says how to write to that standard.
3. **`SKILL/references/CONTENT_FORMAT.md` is the format**: headings, ids, directives, links, slide markers, Quick Revision, the terms block, math, code, tables, the TikZ part file. Follow it exactly; the checker enforces it.
4. `ROOT/AGENTS.md`: project facts, the writer queue and commands. `ROOT/course-plan.json`: the approved course plan (topics, sources).
5. This brief: who writes what, sources, targets, widgets, commands and the report.

## 2. Who writes what

| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |
| :- | :- | :- | :- | :- | :- | :- |
| `part1` | 1 | 8 | L1 slides 1 to 21 | the slides only, plus topic t45 (section 3, "Topic no deck covers") | `l1-` | `l1-computation-and-finite-automata` |
| `part2` | 3 | 8 | L4 slides 1 to 11 | the slides only | `l4-` | `l4-non-determinism-in-finite-automata` |
| `part3` | 2 | 8 | L5 slides 1 to 6 | the slides only | `l5-` | `l5-equivalence-of-nfa-and-dfa` |
| `part4` | 1 | 9 | L6 slides 1 to 9 | the slides only | `l6-` | `l6-regular-expressions` |
| `part5` | 3 | 9 | L7 slides 1 to 34 | the slides only | `l7-` | `l7-regular-expressions-and-their-equivalenc` |
| `part6` | 2 | 9 | L9 slides 1 to 21 | the slides only | `l9-` | `l9-closure-under-regular-operations` |
| `part7` | 1 | 10 | L10 slides 1 to 23 | the slides only | `l10-` | `l10-minimization-of-dfa` |
| `part8` | 3 | 10 | L11 slides 1 to 13 | the slides only | `l11-` | `l11-non-regular-languages` |

- You own `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` of your current part, and nothing else. Your next part arrives in this thread when its wave starts.
- Your first `#` heading carries your fixed first chapter id. Every explicit id, diagram id and question id in your files starts with your prefix.
- Links into another part use only the registry ids in section 6. Links to figures and questions (`#fig:`, `#q:`, `{{fig:}}`, `{{q:}}`) work across files, but name another part's figure or question only when the orchestrator confirms its id.
- Parts with the same wave number are written at about the same time. A part that builds on another part being written at the same time cannot read that part while you write: read the slides of that range to know what it teaches, link to the fixed ids of section 6 that it must create, and do not teach its content again. Pages B and C are separate files: links cannot reach them.
- Slide keys are `L1-<n>`, `L4-<n>`, `L5-<n>`, `L6-<n>`, `L7-<n>`, `L9-<n>`, `L10-<n>` and `L11-<n>` (no zero padding). This course has no instructor notes, so there are no notes page keys.

## 3. Sources

| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |
| :- | :- | :- | :- | :- |
| L1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 1-3.pdf` | slides | `L1-1` to `L1-21` | `ROOT/src/L1.txt` |
| L4 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 4.pdf` | slides | `L4-1` to `L4-11` | `ROOT/src/L4.txt` |
| L5 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 5.pdf` | slides | `L5-1` to `L5-6` | `ROOT/src/L5.txt` |
| L6 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 6.pdf` | slides | `L6-1` to `L6-9` | `ROOT/src/L6.txt` |
| L7 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 7-8.pdf` | slides | `L7-1` to `L7-34` | `ROOT/src/L7.txt` |
| L9 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 9.pdf` | slides | `L9-1` to `L9-21` | `ROOT/src/L9.txt` |
| L10 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 10.pdf` | slides | `L10-1` to `L10-23` | `ROOT/src/L10.txt` |
| L11 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/Lec 11.pdf` | slides | `L11-1` to `L11-13` | `ROOT/src/L11.txt` |
| all | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/TOC/CS_F351_1314_b012de8a-ae02-4abf-bda2-b556412569fd-786c1838-f5dc-4c43-a085-d004fcd12903.pdf` | course handout (scope and order only) | none | read with `pdftotext -layout` |

**What you cover.** Every point of your slides is present and explained (spec section 6). This course has no instructor notes or past papers in the folder, and no textbook: the slides are the only source of teaching. Its tutorial sheets and practice question banks are question sources (section 8). The handout names the textbook (Lewis and Papadimitriou, Elements of the Theory of Computation, second edition) and the reference books (Sipser; Hopcroft, Motwani and Ullman); Lec 1-3 names Sipser as its reading reference. Where the slides lean on a standard fact they do not state, teach it from zero in plain words; anything you add from outside the slides is labelled as an addition (spec section 6, rule 10).

**Topic no deck covers (user decision, 2026-12-12).** Handout topic t45 is taught on this page although no slide teaches it: infinite sets, proof techniques and closures (handout lectures 2 and 3, Lewis and Papadimitriou sections 1.4 to 1.6). It goes in `part1` as one short section marked `{slides:none}` with the fixed id `l1-infinite-sets-proofs-closures`, whose first sentence says it is not on the slides and comes from the handout's textbook chapter; teach it from zero at the depth a short exam answer needs, with section 7's facts. It carries a coverage duty for that topic only. Practice problems printed on the slides (L5-6, L10-23 and others) are course material: each becomes a question with a full solution, named "From Slide L10-23" in its first clause.

**When two sources disagree** (a definition, formula, convention or number), state both with their links, say which one these notes follow and why. The rule is the course plan's `precedence`: `slides` (there is only one kind of source here, so a disagreement is between two slides, or between a slide and a standard fact; say which version you follow and why); a slip in either is an erratum corrected in place, and you say so. A difference that would change an exam answer goes into your report's conflicts table; the orchestrator takes it to the student.

**Look at every slide and page in your range, not only the text file.** Pictures, transition diagrams, parse trees, tables, formulas set as images and handwriting are missing or garbled in the text. Render into your own folder under `/tmp`, never into the deck's folder or anywhere in OneDrive (Writer 1 uses `/tmp/tocanotes-w1`, Writer 2 `/tmp/tocanotes-w2`, Writer 3 `/tmp/tocanotes-w3`; `tmpPrefix` is in `ROOT/notes.config.ts`):

```sh
mkdir -p /tmp/tocanotes-wN
pdftoppm -r 60 -png -f A -l B "<deck pdf>" /tmp/tocanotes-wN/s     # slides A to B
pdftoppm -r 110 -png -f N -l N "<deck pdf>" /tmp/tocanotes-wN/hi   # one dense slide (transition diagrams, tables, small print)
awk 'BEGIN{RS="\f"} {print "=== page " NR " ==="; print}' ROOT/src/<ID>.txt   # the text one page at a time
```

(Do not split the text file with `sed 's/\f//'`: macOS sed reads `\f` as the letter f.)

Slides that are pictures only or nearly so (a title and a figure): L1-7 (an electric switch and a fan regulator as state machines), L1-8 (the divisible by 4 DFA), L1-16, L1-18, L1-19 and L1-20 (DFA diagrams beside their state meanings); L4-3 (the NFA with states A, B, C), L4-4 (an NFA beside the computation tree of 010110), L4-9 (third last symbol is 1), L4-10 (length divisible by 2 or 5); L5-4 and L5-5 (the NFA with states 1, 2, 3 and its subset DFA), L5-6 (two practice NFAs); L7-4 to L7-7, L7-9, L7-11 and L7-13 (the NFAs of the base and inductive cases), L7-8, L7-10 and L7-12 (Sipser's proofs for union, concatenation and star, pasted as images), L7-14 and L7-15 (the stagewise NFAs for $(ab \cup a)^*$ and $(a \cup b)^*aba$), L7-18 (a two state GNFA), L7-19 (a GNFA in special form), L7-22 (ripping a state), L7-23 (the chain of GNFAs), L7-24 to L7-27 and L7-30 to L7-34 (the two state elimination examples, one stage per slide); L9-5 to L9-7 (union, concatenation and star NFAs), L9-15 (the reversal NFA); L10-5, L10-6 (a DFA and its minimal DFA), L10-10 (a chain A to E), L10-12 to L10-14 (a three state DFA and its minimal DFA), L10-18 to L10-22 (the eight state DFA, its classes $E_0$ to $E_3$ and the minimal transition table), L10-23 (the practice DFA); L11-11 and L11-12 (the path $q_0 \to q_m = q_n \to q_t$ with the loop labelled $y$).

Formulas and pictures that are not in `src/<ID>.txt` or are garbled there: the big unions of L1-10 ($\Sigma^* = \bigcup_{i \ge 0} \Sigma^i$, $\Sigma^+ = \bigcup_{i > 0} \Sigma^i$; the text prints an Arabic letter), of L5-2 ($\delta'(A, a) = \bigcup_{r \in A} \delta(r, a)$) and of L5-3 ($E(R)$ and $\delta'(A, a) = \bigcup_{r \in A} E(\delta(r, a))$); the symbols Σ, δ, ∈, ⊆ on L1-11, L1-13, L1-15, L1-17 and L1-21; the complement bars on L1-21, L9-11 and L9-12 ($L_1 \cap L_2 = \overline{\overline{L_1} \cup \overline{L_2}}$, $A - B = A \cap \overline{B}$); the transition function of an NFA on L4-5 ($\delta: Q \times \Sigma_\varepsilon \to 2^Q$, with $\Sigma_\varepsilon = \Sigma \cup \{\varepsilon\}$); $\emptyset^* = \{\varepsilon\}$ on L6-6 and the ε and ∅ of the identities on L6-8 ($R_1 \varepsilon = \varepsilon R_1 = R_1$, $R_1 + \emptyset = R_1$); the superscript + of $1^*(01^+)^*$ on L6-7; $\mathcal{R}$ on L7-28; every ε on L7-25 to L7-34 (the final expression of L7-34 is $\varepsilon + ((p+q)p^*q)((q + p(p+q))p^*q)^*(p + \varepsilon)$); the ε of L9-20 and L9-21 (the text "ab* + (ab)*" is $ab\varepsilon^* + \varepsilon(ab)^*$); ∉ on L10-7, L10-8 and L10-20 to L10-21; $\equiv_k$ on L10-9 and L10-16; the quantifiers ∀ and ∃ of L11-5, L11-6 and L11-11; "t > 0" on L11-8; the exponents of every $0^n1^n$, $a^pb^pc^{2p}$, $0^p1^p$, $0^r$, $xy^iz$ (the text flattens them to "0n1n", "xyiz").

**What you may assume the reader knows:** part1: school mathematics and basic set notation only (a set, membership, union, intersection, subset; no logic notation beyond "for all" and "there exists", which you explain where first used). The t45 section (infinite sets, proof techniques and closures) is written in part1 and is the reader's first meeting with proofs by induction, by contradiction, the pigeonhole principle and countable sets. part2: part 1 (alphabets, strings, length, ε, $\Sigma^*$, languages, the 5 tuple DFA, acceptance, complement DFA). part3: parts 1 and 2 (the NFA, ε moves, $\Sigma_\varepsilon$, acceptance by some path, $2^Q$). part4: parts 1 to 3 (DFA, NFA, equivalence by the subset construction). part5: parts 2 to 4 (NFAs with ε moves, regular operations, regular expressions and their precedence); the subset construction of part 3. part6: parts 1 to 5 (DFAs, NFAs, regular expressions and their equivalence); part 4's regular operations. part7: parts 1, 3 and 6 (DFAs, the subset construction, closure under complement); part 6 is written in the same wave, so restate what you use. part8: parts 1, 6 and 7 (DFAs, closure under intersection, the pigeonhole principle of the t45 section in part1); part 7 is written in the same wave and is not needed. Link to what was taught earlier on this page instead of teaching it again; anything else is taught from zero.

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
- A figure kept beside the text: where a passage keeps reading one figure (an automaton traced against its diagram, a subset construction or minimization table filled row by row), mark the passage with `{pin:<diagram id>}` on its `##` or `###` heading, or on a line of its own above its first block (CONTENT_FORMAT section 8.8; when to pin is spec section 9). The figure stays where it is in the text. Answer every FP5 to FP8 warning in your report. Decide per section.
- Graphs (`:::graph`, CONTENT_FORMAT section 7.10): none is required and there is no target. Draw one only where spec section 9 says a graph is warranted, and never to give a section a picture. Charts on your slides: none in this page's range.
- Your md file ends with one `:::terms` block. Curate 15 to 25 terms; add `hide` rows for bold phrases that are not terms. Words these decks use in two senses, each of which needs its own name in your notes: "accept" for a grammar (L12-6, L12-7 and L12-11 say a grammar "accepts" a language; a grammar generates, an automaton recognizes or accepts; L12-2 even calls CFGs "a model to recognize languages") against "accept" for a PDA, which itself has two senses, by final state and by empty stack (L17-19, L17-20), that give two machines for one language and must never be mixed in one answer; "deterministic" for a DPDA (L21-3: at most one move in every situation, and ε moves are allowed when they never compete with an input move) against "deterministic" for a DFA (no ε moves at all); "useless" for a non-generating variable against an unreachable one (L15-16: remove non-generating first, then unreachable; the order changes the result on L15-17 and L15-18); "type" in the Chomsky hierarchy (a grammar is Type 0 to 3 by the form of its rules) against the class of the language (a Type 2 grammar such as $S \to AB, A \to a, B \to b$ on L12-22 can generate a regular language); "ID" (instantaneous description, L19-2) and "configuration" are the same thing: say so once and keep "configuration"; "rank" of a variable (L16-9, the longest path in the dependency graph) against the length of the longest string it generates.
- `:::overview` and `:::related` are not used (the checker rejects them).
- Conventions for this subject: the empty string is $\varepsilon$ in math (the slides mix ε and ∈; say once that the ∈ glyph on L4, L5, L7 and L9 means ε, never membership). Union in regular expressions is written $\cup$ as on L6-4 and L7 (L6-7, L6-8 and L7-24 to L7-34 write +; name both once and keep $\cup$, writing $^+$ only for positive closure). A DFA move is $\delta(q, a) = q'$ and its extension to strings $\delta(q, w)$ (L10-7); an NFA move is $\delta(q, a) \subseteq Q$ with $\delta: Q \times \Sigma_\varepsilon \to 2^Q$ (L4-5). States are named as on each slide ($q_0, q_1, \dots$; A, B, C; 1, 2, 3). Subset states are written as sets, $\{1, 3\}$, and the empty set state as $\emptyset$. The complement is $\overline{L}$ in math (the slides write L` and an overline; name L` once). $k$-equivalence is $p \equiv_k q$ and the classes are $E_0, E_1, \dots$ (L10-9 to L10-22). The GNFA has new states $s$ and $t$ on L7-21 but S and D in the drawn examples: say once. The pumping lemma splits $w = xyz$ with constant $p$ (L11-4); L11-13 calls the constant $q$ because $p$ is taken by the prime: say so there. Exponents always as math: $0^n1^n$, $a^pb^pc^{2p}$, $xy^iz$.

## 6. Registry: ids page A parts may link to

The checker requires each id to exist in the named file. You may add any other ids with your prefix. These links work inside page A only: pages B and C are separate files (section 3, "What you may assume").

| Id | File | What it is |
| :- | :- | :- |
| `l1-computation-and-finite-automata` | `part1.md` | first chapter of part 1 |
| `l4-non-determinism-in-finite-automata` | `part2.md` | first chapter of part 2 |
| `l5-equivalence-of-nfa-and-dfa` | `part3.md` | first chapter of part 3 |
| `l6-regular-expressions` | `part4.md` | first chapter of part 4 |
| `l7-regular-expressions-and-their-equivalenc` | `part5.md` | first chapter of part 5 |
| `l9-closure-under-regular-operations` | `part6.md` | first chapter of part 6 |
| `l10-minimization-of-dfa` | `part7.md` | first chapter of part 7 |
| `l11-non-regular-languages` | `part8.md` | first chapter of part 8 |

Fixed section ids each part must create (as the `{#id}` of the `##` or `###` heading that teaches the content named), because a part written in the same or a later wave links to them. The orchestrator adds them to `checks.registry` when the part lands; until then a link to one of them from another part is a cross-file error the checker reports, which is expected.

| Id | File | The heading that teaches |
| :- | :- | :- |
| `l1-div4` | `part1.md` | first meaning of string, language and empty string (at their first use, in the divisible by 4 machine) |
| `l1-basic-notation` | `part1.md` | alphabet, length, $\Sigma^i$, $\Sigma^*$, $\Sigma^+$, and the set notation for string, ε and language (L1-9, L1-10) |
| `l1-infinite-sets-proofs-closures` | `part1.md` | the t45 section, not from the slides: countable and uncountable sets, induction, contradiction, the pigeonhole principle, closure of a set under a relation |
| `l1-dfa-formal-definition` | `part1.md` | the 5 tuple, determinism, computation and acceptance (L1-11 to L1-15, L1-17) |
| `l1-complement-dfa` | `part1.md` | complement of a language and the complemented DFA (L1-21) |
| `l4-nfa-formal-definition` | `part2.md` | the NFA 5 tuple, ε moves and acceptance by some path (L4-2 to L4-8) |
| `l5-subset-construction` | `part3.md` | the subset construction (L5-2) |
| `l5-epsilon-closure` | `part3.md` | $E(R)$, the new $\delta'$ and start state, and the worked example (L5-3 to L5-5) |
| `l6-regular-operations` | `part4.md` | union, concatenation, star (L6-2) |
| `l6-re-formal-definition` | `part4.md` | the inductive definition, shorthands and precedence (L6-4 to L6-6) |
| `l6-re-identities` | `part4.md` | the algebraic identities (L6-8) |
| `l7-re-to-nfa` | `part5.md` | the case by case construction and its two examples (L7-3 to L7-15) |
| `l7-gnfa` | `part5.md` | the GNFA, its special form and its formal definition (L7-17 to L7-20, L7-28, L7-29) |
| `l7-state-elimination` | `part5.md` | ripping states and the two worked examples (L7-21 to L7-27, L7-30 to L7-34) |
| `l9-closure-regular-operations` | `part6.md` | union, concatenation and star by NFAs (L9-3 to L9-7) |
| `l9-complement-intersection` | `part6.md` | complement, intersection, difference (L9-8 to L9-12) |
| `l9-reversal-homomorphism` | `part6.md` | reversal and homomorphism (L9-13 to L9-21) |
| `l10-state-equivalence` | `part7.md` | equivalent, distinguishable and $k$-equivalent states (L10-7 to L10-10) |
| `l10-minimization-algorithm` | `part7.md` | the equivalence class algorithm and the eight state example (L10-11 to L10-22) |
| `l11-pumping-lemma` | `part8.md` | the statement and its proof (L11-4, L11-10 to L11-12) |
| `l11-non-regular-proofs` | `part8.md` | the contrapositive game and the examples (L11-5 to L11-9, L11-13) |

Other ids a later part needs (a formula box, a figure) are added here by the orchestrator from your report.

## 7. Verified facts and source errata (fill when known)

You verify every number, run, table and derivation yourself, twice. Known so far (an auditor read every slide image and recomputed every worked example twice, by program where possible; check each against the slide image):

| Part | Slide | What | Erratum or point to watch |
| :- | :- | :- | :- |
| part1 | L1-8 | the DFA for binary numbers divisible by 4 | Read from the image: states 00, 01, 10, 11 hold the last two bits; 00 is start and accept. Correct (each move: new state = last two bits after appending the symbol). The empty string is accepted (it is read as the number 0): say so. Trace 1100 (12, accepted) and 110 (6, rejected). |
| part1 | L1-15 | the acceptance conditions | Erratum: "3) $r_n = F$" must be $r_n \in F$ ($F$ is a set of states). |
| part1 | L1-16 | begins and ends with the same symbol | Read from the image: $q_0 \xrightarrow{0} q_1$, $q_0 \xrightarrow{1} q_2$, $q_1$ loops 0 and $q_1 \xrightarrow{1} q_3$, $q_3$ loops 1 and $q_3 \xrightarrow{0} q_1$, mirror for $q_2, q_4$; accepting $q_0$, $q_1$, $q_2$: the slide draws $q_0$ with a double circle (checked at 130 dpi by the orchestrator, correcting an earlier reading), so $\varepsilon$ is accepted. Say that whether $\varepsilon$ "begins and ends with the same symbol" is a convention, and that the slide includes it. |
| part1 | L1-18 | binary numbers divisible by 3 | Erratum: the image labels the edge $q_1 \to q_0$ with 0, so $q_1$ has two moves on 0 and none on 1 (not a DFA). It must be 1: from remainder 1, appending 1 gives $2 \cdot 1 + 1 = 3 \equiv 0$. Correct machine: $q_0$: 0 to $q_0$, 1 to $q_1$; $q_1$: 0 to $q_2$, 1 to $q_0$; $q_2$: 0 to $q_1$, 1 to $q_2$. The third state line reads "q0: ... ≡ 2": it is $q_2$. Trace 110 (6, accepted) and 111 (7, rejected). |
| part1 | L1-19, L1-20 | starts with 0 and ends with 1; no 11 | Read from the images and checked: L1-19 has states A, B, C (accepting) and a dump state on a leading 1; L1-20 has accepting $q_0$, $q_1$ and dead $q_2$. Correct. |
| part1 | L1-21 | complement by swapping accept states | Holds only for a complete DFA (a move on every symbol from every state). Swapping accept states of an NFA does not complement its language: give a two state example. |
| part2 | L4-3 | the NFA with states A, B, C | Read from the image: A loops 0,1; $A \xrightarrow{1} B$; $B \xrightarrow{\varepsilon} C$; $C \xrightarrow{0} B$; $C \xrightarrow{1} A$; C loops 0,1; C accepting. The slide's sentence "$\delta(B, \varepsilon) \to \{B, C\}$" counts the state itself; Sipser's $\delta(B, \varepsilon) = \{C\}$ and the ε-closure $E(\{B\}) = \{B, C\}$ are what it means. The language is strings containing a 1 (subset DFA: $\{A\}$, $\{A,B,C\}$). |
| part2 | L4-4 | the computation tree of 010110 | Recomputed: after each symbol the set of live states is $\{q_1\}$, $\{q_1, q_2, q_3\}$, $\{q_1, q_3\}$, $\{q_1, q_2, q_3, q_4\}$, $\{q_1, q_2, q_3, q_4\}$, $\{q_1, q_3, q_4\}$; $q_4$ is live at the end, so 010110 is accepted. Matches the tree. The language is strings containing 101 or 11. |
| part2 | L4-9, L4-10 | third last symbol 1; length divisible by 2 or 5 | Both correct. The first needs $2^3 = 8$ states as a DFA (say so as an addition); the second accepts ε (0 is divisible by 2). |
| part3 | L5-4, L5-5 | subset construction for the NFA 1, 2, 3 (Sipser example 1.41) | Read from the image: $1 \xrightarrow{b} 2$, $1 \xrightarrow{\varepsilon} 3$, 2 loops a, $2 \xrightarrow{a, b} 3$, $3 \xrightarrow{a} 1$; start and accept 1. Recomputed: start $E(\{1\}) = \{1, 3\}$; $\{1,3\}$: a to $\{1,3\}$, b to $\{2\}$; $\{2\}$: a to $\{2,3\}$, b to $\{3\}$; $\{2,3\}$: a to $\{1,2,3\}$, b to $\{3\}$; $\{3\}$: a to $\{1,3\}$, b to $\emptyset$; $\{1,2,3\}$: a to $\{1,2,3\}$, b to $\{2,3\}$; $\emptyset$ loops. Accepting $\{1,3\}$, $\{1,2,3\}$. Matches the slide's diagram; the four entries on L5-5 are right. L5-4 lists all 8 subsets and four accepting ones: $\{1\}$ and $\{1,2\}$ are unreachable from $\{1,3\}$ and are dropped in the diagram. Say why. |
| part3 | L5-6 | the two practice NFAs | No answer on the slide. Left NFA ($0 \xrightarrow{a} 1$, 1 loops a, $1 \xrightarrow{b} 2$, 2 loops b, $2 \xrightarrow{\varepsilon} 0$, accept 2): $\{0\}$: a to $\{1\}$, b to $\emptyset$; $\{1\}$: a to $\{1\}$, b to $\{0,2\}$; $\{0,2\}$ (accepting): a to $\{1\}$, b to $\{0,2\}$; 4 states with $\emptyset$. Right NFA (accept 3 and 4): $\{0\}$: a to $\{1,3\}$, b to $\{2,4\}$; $\{1,3\}$: a to $\{1,3\}$, b to $\{3\}$; $\{2,4\}$: a to $\{4\}$, b to $\{2,4\}$; $\{3\}$: b to $\{3\}$; $\{4\}$: a to $\{4\}$; all but $\{0\}$ and $\emptyset$ accepting; language $a^+b^* \cup b^+a^*$. Use them as questions. |
| part4 | L6-2 | the star example | $\{10, 001\}^*$ lists 00110 = 001 then 10: correct. The concatenation example $B = \{1, 2, 3, \dots\}$ is an infinite set of symbols; an alphabet is finite (L1-9): read it as an illustration of the operation only. |
| part4 | L6-7 | six regular expressions | All six checked against their languages on every string up to length 9: $0^*10^*$, $0^*(1 \cup \varepsilon)0^*$, $(\Sigma\Sigma\Sigma)^*$, $1((0 \cup 1)1)^*$, $1^*(01^+)^*$, $(\Sigma\Sigma)^*$. Correct. |
| part4 | L6-9 | the e-mail expression | The dot is a symbol of the alphabet $\{a, ., @\}$ and also the concatenation operator of L6-2: say so, and write the expression with the concatenation dots dropped. |
| part5 | L7-23 | "we know that k > 2" | Typo: a GNFA has at least its start and accept states, so $k \ge 2$; the next sentence uses $k > 2$ and $k = 2$ correctly. |
| part5 | L7-24 to L7-27 | DFA with A, B (odd number of 1s) to a regular expression | Recomputed: ripping A gives $S \xrightarrow{0^*1} B$ and the loop $0 \cup 10^*1$ on B; ripping B gives $0^*1(0 \cup 10^*1)^*$. Checked against the DFA on every string up to length 8. Correct. |
| part5 | L7-30 to L7-34 | DFA with A, B, C over $\{p, q\}$ to a regular expression | Read from the images: $A \xrightarrow{p, q} B$, B loops p, $B \xrightarrow{q} C$, $C \xrightarrow{q} B$, $C \xrightarrow{p} A$; start A, accepting A and C. Recomputed: after A, $S \to B$ is $p \cup q$, $S \to D$ is ε, $C \to B$ is $q \cup p(p \cup q)$, $C \to D$ is $p \cup \varepsilon$; after B, $S \to C$ is $(p \cup q)p^*q$ and C loops $(q \cup p(p \cup q))p^*q$; after C the answer is $\varepsilon \cup (p \cup q)p^*q\,((q \cup p(p \cup q))p^*q)^*(p \cup \varepsilon)$. Checked against the DFA on every string up to length 8. Correct. |
| part5 | L7-18 | the two state GNFA | $(bb)^*a^*b(a \cup bb)^*$: correct. |
| part6 | L9-20, L9-21 | $h(0) = ab$, $h(1) = \varepsilon$ on $01^* \cup 10^*$ | Correct: $ab\varepsilon^* \cup \varepsilon(ab)^* = ab \cup (ab)^* = (ab)^*$. The text drops every ε, so "ab* + (ab)*" reads wrongly as $ab^*$: read the slide image. $h(01010) = ababab$ on L9-18: correct. |
| part6 | L9-15 | the reversal NFA | Correct: new start state with ε moves to the old accept states, every edge reversed, old start the only accept state. The new start state is named $q_1$ on the slide: it is a new state, not a state of $D$. |
| part6 | L9-16 | "not closed under subset" | Not a closure property in the sense of L9-2 (no operation produces the subset): explain it as "a subset of a regular language need not be regular", with $\{a^nb^n\} \subseteq (a \cup b)^*$. |
| part7 | L10-5, L10-6 | four state DFA and its minimal DFA | Read from the image: $q_0$: 0 to $q_1$, 1 to $q_3$; $q_1$: 0 to $q_2$, 1 to $q_1$; $q_2$: 0 to $q_1$, 1 to $q_3$; $q_3$: 0 to $q_3$, 1 to $q_1$; accepting $q_3$. Recomputed: $E_0 = \{q_3\}, \{q_0, q_1, q_2\}$; $E_1 = E_2 = \{q_3\}, \{q_0, q_2\}, \{q_1\}$; three states as on L10-6. $q_2$ and $q_3$ are already separated by ε ($q_3$ accepts); the slide's string 1 also separates them. |
| part7 | L10-10 | the chain A to E | $\delta(A, 000) = D \notin F$, $\delta(B, 000) = E \in F$: correct, and no string of length 0, 1 or 2 separates A and B. The chain has no moves out of E and only the symbol 0: it is a partial DFA (missing moves go to a dead state). |
| part7 | L10-12 to L10-14 | three state DFA | $q_0$ (start, accepting): 0 to $q_1$, 1 to $q_2$; $q_1$, $q_2$: 0 and 1 to $q_0$. $E_0 = E_1 = \{q_0\}, \{q_1, q_2\}$: two states; the language is the strings of even length. |
| part7 | L10-18 to L10-22 | the eight state DFA (Hopcroft, Motwani and Ullman's example) | Read from the image: $q_0$: 0 to $q_1$, 1 to $q_5$; $q_1$: 0 to $q_6$, 1 to $q_2$; $q_2$: 0 to $q_0$, 1 to $q_2$; $q_3$: 0 to $q_2$, 1 to $q_6$; $q_4$: 0 to $q_7$, 1 to $q_5$; $q_5$: 0 to $q_2$, 1 to $q_6$; $q_6$: 0 to $q_6$, 1 to $q_4$; $q_7$: 0 to $q_6$, 1 to $q_2$; accepting $q_2$. $E_0$ to $E_3$ recomputed by program and by hand: same as the slides; all 10 entries of the table on L10-22 checked. Points: $q_3$ is unreachable from $q_0$ (no edge enters it), so a minimal DFA drops it; the class $[q_3 q_5]$ survives through $q_5$. On L10-20 one string (00, 01) is shown per class; the argument that holds is per symbol: two states stay together when, on each symbol, their successors lie in the same class of $E_k$. |
| part7 | L10-23 | the practice DFA | No answer on the slide. Read from the image: $q_0$ (start, accepting): a to $q_1$, b to $q_3$; $q_1$: a to $q_2$, b to $q_4$; $q_2$ (accepting): a to $q_1$, b to $q_3$; $q_3$: a to $q_4$, b to $q_0$; $q_4$ loops a, b. $E_0 = \{q_0, q_2\}, \{q_1, q_3, q_4\}$; $E_1 = E_2 = \{q_0, q_2\}, \{q_1\}, \{q_3\}, \{q_4\}$: 4 states. Use it as a question. |
| part8 | L11-7, L11-8 | $\{0^n1^n\}$ and $\{a^lb^mc^n \mid l + m \le n\}$ | Both correct: $i = 0$ gives $0^{p - |y|}1^p$; $w = a^pb^pc^{2p}$ with $y = a^t$, $t > 0$, and $i = 2$ gives $a^{p+t}b^pc^{2p}$ with $p + t + p > 2p$. |
| part8 | L11-9 | equal 0s and 1s | Correct by closure: $L(0^*1^*) \cap L_3 = \{0^n1^n\}$; uses closure under intersection (part 6). |
| part8 | L11-11 | the proof of the pumping lemma | Erratum (a condition missing): the slide takes $0 \le m < n \le t$ with $t = |w|$, which does not give $|xy| \le p$. Apply the pigeonhole principle to the first $p + 1$ states $q_0, \dots, q_p$ only, so $n \le p$ and $|xy| = n \le p$. "$xy_iz$" is a typo for $xy^iz$. |
| part8 | L11-13 | $\{0^r \mid r \text{ prime}\}$ | Correct: with $i = r + 1$ the length is $r + (i - 1)t = r + rt = r(1 + t)$, composite since $r \ge 2$ and $1 + t \ge 2$. The pumping constant is called $q$ here because $p$ names the prime in the language: say so. |
| part1 (t45) | none | infinite sets, proofs, closures | Not on any slide (handout lectures 2 and 3, Lewis and Papadimitriou sections 1.4 to 1.6). Facts the later parts need: the pigeonhole principle (used on L11-11 and in page B's CFL pumping proof), countability of $\Sigma^*$ by listing strings in length then dictionary order, Cantor's diagonal argument that $2^{\mathbb{N}}$ is uncountable, induction on string length, and the reflexive transitive closure of a relation (the $\Rightarrow^*$ and $\vdash^*$ of later pages). |

Strings the checker requires in each file (`checks.verified`; spaces ignored): none yet. Candidates once audited: `part1.md`: the corrected move $\delta(q_1, 1) = q_0$; `part7.md`: `{q0,q4}` and `{q3,q5}`.

## 8. Diagrams and questions per part

Targets, not caps. Every diagram is TikZ in your `tex/parts/partN.tex` (CONTENT_FORMAT section 16: colours only from the preamble, hue names in figure notes), with a `:::diagram` and its `:::explain` in the md. Every question has a full solution in a form of spec section 5.

| Part | Diagrams (about) | Questions of your own (about) | Diagrams that must exist | Question kinds that must exist |
| :- | :-: | :-: | :- | :- |
| 1 | 10 | 12 | the switch and the fan regulator (L1-7); the divisible by 4 DFA (L1-8); the P, Q DFA (L1-11); begins and ends with the same symbol (L1-16); divisible by 3, corrected (L1-18); starts with 0, ends with 1 (L1-19); no 11 (L1-20); a DFA and its complement (L1-21); the pigeonhole picture for the t45 section | design a DFA for a language and say what each state remembers; trace a DFA on a string; give the language of a drawn DFA; complement a DFA (and why it must be complete); write the 5 tuple and the transition table; t45: an induction proof, a pigeonhole argument, show a set countable |
| 2 | 6 | 8 | the A, B, C NFA (L4-3); the NFA of L4-4 beside its computation tree for 010110; third last symbol 1 (L4-9); divisible by 2 or 5 (L4-10) | design an NFA (the four board problems of L4-11 kind); trace all branches on a string; is a string accepted; write $\delta$ as a table with $\Sigma_\varepsilon$; compare NFA and DFA size for the same language |
| 3 | 6 | 8 | the NFA 1, 2, 3 and its subset DFA (L5-4, L5-5); the subset table built row by row; both practice NFAs and their DFAs (L5-6) | convert an NFA with ε moves to a DFA by the subset construction, with every $E(\cdot)$ shown; find unreachable subsets; prove the constructed DFA accepts the same language on two strings |
| 4 | 3 | 8 | the expression tree of one regular expression with precedence marked (L6-6); the $\{10, 001\}^*$ strings built from pieces (L6-2) | design a regular expression for a language (L6-7 kind); give the language of an expression; simplify with the identities (L6-8); is a string in $L(R)$ |
| 5 | 12 | 10 | the base cases and the union, concatenation and star constructions (L7-4 to L7-13); $(ab \cup a)^*$ and $(a \cup b)^*aba$ built in stages (L7-14, L7-15); the GNFA special form (L7-19); ripping one state (L7-22); both elimination examples stage by stage (L7-24 to L7-27, L7-30 to L7-34) | convert a regular expression to an NFA in stages; convert a DFA to a regular expression by state elimination, every rip shown; check a result on accepted and rejected strings; does the elimination order change the expression |
| 6 | 6 | 8 | union, concatenation and star NFAs (L9-5 to L9-7); complement of a DFA (L9-9); a product DFA for intersection (an addition: the slides prove it by De Morgan); the reversal NFA (L9-15) | is a class closed under an operation, with the construction; build the product or reversed automaton of given DFAs; apply a homomorphism to a regular expression; use closure to show a language non regular (L11-9 kind) |
| 7 | 6 | 8 | the L10-5 DFA and its minimal DFA; the chain A to E (L10-10); the L10-12 DFA and its minimal DFA; the eight state DFA with $E_0$ to $E_3$ and the minimal DFA drawn from the table (L10-18 to L10-22) | minimize a DFA by the equivalence classes, every $E_k$ shown with its reason; find a separating string for two states; remove unreachable states first; are two DFAs equivalent (minimize both) |
| 8 | 4 | 10 | the path with the loop $q_m = q_n$ and the split $x, y, z$ (L11-11, L11-12); the game of moves (opponent, you) of L11-6 as a diagram | prove a language non regular with the pumping lemma ($0^n1^n$, $a^lb^mc^n$ with $l + m \le n$, primes, $ww$, $0^{n^2}$); by closure from a known non regular language; find the pumping length of a DFA; spot the flaw in a wrong pumping proof (a wrong choice of $w$, a fixed split) |

No past papers are in the folder, so the question kinds above follow what the slides' own examples ask, at exam depth.

### Practice sheet problems and past paper questions

Added 2026-12-12: the user put the course's tutorial sheets and practice question banks in `TOC/tut-qns`. Every problem below is assigned to your part by the approved plan (`ROOT/course-plan.json`, unit `practice`) and is listed in `web-content/practice.json`.

| Unit (part) | Sheet | Problems | Text |
| :- | :- | :- | :- |
| L1 (part1) | Tutorial 1 (`T1`) | 1a, 1b, 1c, 1d, 1e, 1f, 1g, 1h, 1i, 1j, 1k, 1l, 1m, 1n | `ROOT/src/T1.txt`, page images `ROOT/src/sheets/T1-N.png` |
| L1 (part1) | Practice Problems (`PP`) | 1, 2, 3, 4 | `ROOT/src/PP.txt`, page images `ROOT/src/sheets/PP-N.png` |
| L1 (part1) | Practice Questions on Regular Languages (`RQ`) | A5, A17, A19, B7, B8a, B8b, B9, B20, C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C14, C15, C16, C17, C18, C19, C20, C21, D9 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L4 (part2) | Tutorial 2 (`T2`) | 1a, 1b, 1c | `ROOT/src/T2.txt`, page images `ROOT/src/sheets/T2-N.png` |
| L4 (part2) | Practice Problems (`PP`) | 5a, 5b, 6, 7a, 7b, 7c, 7d | `ROOT/src/PP.txt`, page images `ROOT/src/sheets/PP-N.png` |
| L4 (part2) | Practice Questions on Regular Languages (`RQ`) | A15, A16 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L5 (part3) | Tutorial 2 (`T2`) | 2 | `ROOT/src/T2.txt`, page images `ROOT/src/sheets/T2-N.png` |
| L5 (part3) | Tutorial 3 (`T3`) | 1 | `ROOT/src/T3.txt`, page images `ROOT/src/sheets/T3-N.png` |
| L5 (part3) | Practice Questions on Regular Languages (`RQ`) | A2, A12, C12, C13 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L6 (part4) | Tutorial 2 (`T2`) | 3a, 3b | `ROOT/src/T2.txt`, page images `ROOT/src/sheets/T2-N.png` |
| L6 (part4) | Practice Questions on Regular Languages (`RQ`) | A3, A7, A8, A9, A14, B4, D1, D4, D7, D10, D12, D14, D18 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L7 (part5) | Tutorial 3 (`T3`) | 3a, 3b | `ROOT/src/T3.txt`, page images `ROOT/src/sheets/T3-N.png` |
| L7 (part5) | Practice Questions on Regular Languages (`RQ`) | A1, A10, B2, B10, B16, B17, B18, C22, C23, C24, C25, C26, C27, C28, C29, C30, C31, C32, C33, C34, C35, D2, D3, D6, D17 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L9 (part6) | Tutorial 4 (`T4`) | 3 | `ROOT/src/T4.txt`, page images `ROOT/src/sheets/T4-N.png` |
| L9 (part6) | Practice Questions on Regular Languages (`RQ`) | A11, B1a, B1b, B3a, B13, B15, B19, D11, D13 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L10 (part7) | Tutorial 4 (`T4`) | 1a, 1b | `ROOT/src/T4.txt`, page images `ROOT/src/sheets/T4-N.png` |
| L10 (part7) | Practice Questions on Regular Languages (`RQ`) | A6, A18, B5, B11, D8, D16, D19 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |
| L11 (part8) | Tutorial 3 (`T3`) | 4a, 4b | `ROOT/src/T3.txt`, page images `ROOT/src/sheets/T3-N.png` |
| L11 (part8) | Tutorial 4 (`T4`) | 2a, 2b, 2c, 2d, 2e, 2f, 2g, 2h | `ROOT/src/T4.txt`, page images `ROOT/src/sheets/T4-N.png` |
| L11 (part8) | Practice Questions on Regular Languages (`RQ`) | A4, B6, D5, D15, D20 | `ROOT/src/RQ.txt`, page images `ROOT/src/sheets/RQ-N.png` |

Read each problem from the page image as well as the text file: the text loses subscripts, superscripts and every drawn automaton. Ids like `2c` are Question 2, part (c); a bare number is the whole question.
- **Practice Questions on Regular Languages (`RQ`).** Its problem ids name the four numbered lists of the file: `A1` to `A20` are the first list "1)" to "20)" (pages 1 and 2); `B1` to `B20` are "Q1)" to "Q20)" (pages 2 to 6; `B1a` and `B1b` are Q1 (a) and (b), `B3a` and `B3b` are Q3 a) and b), `B8a` and `B8b` are Q8 a) and b)); `C1` to `C35` are "Questions from Regular Languages" 1. to 35. (pages 6 to 9); `D1` to `D20` are the last list 1) to 20) (pages 9 to 13). Name them in the question the same way: "From Practice Questions on Regular Languages, first list, Question 5." (A), "second list" (B), "third list" (C), "fourth list" (D). Q4 of the first list (A4): a near copy of this bank notes that the language is regular; use that as the **Check.**
- **Practice Problems (`PP`).** Its four lettered items after Q6 have no number on the sheet; the plan calls them `7a` to `7d`. Name them "From Practice Problems, the unnumbered item (a) after Question 6."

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
| `fa-run` | 1, 2, 3 | `preset` (`l1-div4` the DFA of L1-8; `l1-mod3` the DFA of L1-18, corrected; `l1-same-ends` L1-16; `l1-no11` L1-20; `l4-abc` the NFA of L4-3; `l4-tree` the NFA of L4-4; `l4-third-last` L4-9; `l5-sipser` the NFA of L5-4); `input` (a string over the preset's alphabet; `e` for the empty string); `step` (`0`, a step number, `end`) | The L4-4 NFA on 010110 at step 0: the diagram with every live state lit (ε-closure included), the set of live states after each symbol, and the verdict at the end, with Step, Back and Run; a DFA preset lights one state |
| `subset-step` | 3 | `preset` (`l5-sipser` the NFA of L5-4; `l5-prac1` the left NFA of L5-6; `l5-prac2` the right NFA of L5-6; `l4-tree` the NFA of L4-4); `step` (`0`, a row number, `end`) | The L5-4 NFA beside an empty subset table: each step adds one move $\delta'(A, a) = E(\bigcup_{r \in A} \delta(r, a))$ with its working, and the DFA grows beside it |
| `dfa-min` | 7 | `preset` (`l10-5` the DFA of L10-5; `l10-12` the DFA of L10-12; `l10-18` the eight state DFA; `l10-23` the practice DFA); `k` (`0`, a number, `end`) | The eight state DFA of L10-18 at $E_0$: states coloured by class, and for each pair the classes of their successors on 0 and 1, so the reader sees why a class splits; at `end` the minimal DFA |

Example placement: `:::widget fa-run preset=l1-mod3 input=110`. Inline link: `[try 111](#try:fa-run?preset=l1-mod3&input=111)`.

The pack has landed (`widgets/fa`, all three widgets), so an unknown widget id error is now a real error. `fa-run`: `input` is `e` or 1 to 24 symbols of the preset's alphabet; `step` is the number of symbols read, or `end`; with no keys it shows `l4-tree` on `010110`; the default inputs per preset, in the order of the table, are `1100`, `110`, `0110`, `0101`, `010`, `010110`, `0100`, `baa`; `l1-mod3` is the corrected machine (q1 on 1 goes to q0) and the widget says so. `subset-step`: `step` counts moves, one move $\delta'(A, a)$ per step, not rows (on a two symbol alphabet row r is complete at step 2r); `0` shows the start state only; total moves 12 (`l5-sipser`), 8 (`l5-prac1`), 12 (`l5-prac2`), 12 (`l4-tree`); the L5-5 entries are steps 1, 3, 5 and 8 for `l5-sipser`. It builds only reachable subsets and names the unreachable ones at the end. `dfa-min`: `k` runs from `0` to the last level (2 for `l10-5`, 1 for `l10-12`, 3 for `l10-18`, 2 for `l10-23`); `end` shows the minimal DFA; for `l10-18` it says q3 is unreachable.

Every widget string a student reads lives in the pack's `strings.ts` as a draft; any rewrite of it is a request in your report, never an edit of `widgets/`.

## 10. Validation

Run from `ROOT`. Errors that name your file are yours to fix. Until every part exists, the checker also reports unwritten parts (CP0), cross-file links, total figure and question counts, topics of other parts and the slides of other ranges; those are expected.

```sh
tex/build-part.sh partN                                   # must print OK and no dash warning (NO PDF, exit 1, means the file has no diagram yet)
pdftoppm -r 70 -png tex/build/partN.pdf /tmp/tocanotes-wN/fig   # look at every diagram: nothing clipped, overlapping or unreadable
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
