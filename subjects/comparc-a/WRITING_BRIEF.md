# Writing brief: Computer Architecture (CS F342) study notes, Lectures 1 to 20 (page A)

For the 3 Gemini 4 Neon writers. Parts go out in waves (section 2); the number of writers and the number of parts are independent.

```text
ROOT  = /Users/rishit/Coding/study-notes/subjects/comparc-a
SKILL = /Users/rishit/Coding/study-notes/skill
```

This project produces `CompArch_Notes_L1_L20.html` in `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/notes`: one offline HTML page built from `ROOT/web-content/part1.md` to `part10.md` and the diagrams in `ROOT/tex/parts/part1.tex` to `part10.tex` (every part file of the page, in reading order, as `AGENTS.md` lists them). A student who has never seen the subject reads it top to bottom on a laptop, with the current slide in a panel beside the notes.

## 1. What is binding, in this order

1. **`SKILL/references/EXPLANATION_SPEC.md` is binding for everything you write.** Read it in full before you write a single line: every recipe, the model answer in section 11 and the hand-in lists of section 12. Then read the model answer again. Nothing in this brief changes the spec; if something here seems to, the spec wins and you say so in your report.
2. **`SKILL/references/CONTENT_FORMAT.md` is the format**: headings, ids, directives, links, slide markers (including instructor notes page keys, section 8.7), Quick Revision, the terms block, math, code, tables, the TikZ part file. Follow it exactly; the checker enforces it.
3. `ROOT/AGENTS.md`: project facts, the writer queue and commands. `ROOT/course-plan.json` when it exists: the approved course plan (topics, sources, sheets).
4. This brief: who writes what, sources, targets, widgets, commands and the report.

## 2. Who writes what

| Part file (and its `.tex`) | Writer | Wave | Unit and slides | Sources you cover | Id prefix | Fixed first chapter id |
| :- | :- | :- | :- | :- | :- | :- |
| `part1` | 1 | 1 | L1 slides 1 to 46 | the slides only | `l1-` | `l1-introduction-and-cpu-performance-measure` |
| `part2` | 2 | 1 | L4 slides 1 to 41 | the slides only | `l4-` | `l4-mips-instruction-set` |
| `part3` | 3 | 1 | L7 slides 1 to 51 | the slides only | `l7-` | `l7-arithmetic-for-computers` |
| `part4` | 1 | 2 | L10 slides 1 to 14 | the slides only | `l10-` | `l10-alu-design` |
| `part5` | 2 | 2 | L12 slides 1 to 25 | the slides only | `l12-` | `l12-single-cycle-datapath-implementation` |
| `part6` | 3 | 2 | L13 slides 1 to 31 | the slides only | `l13-` | `l13-single-cycle-control-unit` |
| `part7` | 1 | 3 | L14 slides 1 to 35 | the slides only | `l14-` | `l14-multicycle-datapath-implementation` |
| `part8` | 2 | 3 | L16 slides 1 to 34 | the slides only | `l16-` | `l16-multicycle-control` |
| `part9` | 3 | 3 | L18 slides 1 to 32 | the slides only | `l18a-` | `l18a-pipelined-architecture` |
| `part10` | 1 | 4 | L18 slides 33 to 62 | the slides only | `l18b-` | `l18b-pipelined-architecture` |

- You own `ROOT/web-content/partN.md` and `ROOT/tex/parts/partN.tex` of your current part, and nothing else. Your next part arrives in this thread when its wave starts.
- Your first `#` heading carries your fixed first chapter id. Every explicit id, diagram id and question id in your files starts with your prefix.
- Links into another part use only the registry ids in section 6. Links to figures and questions (`#fig:`, `#q:`, `{{fig:}}`, `{{q:}}`) work across files, but name another part's figure or question only when the orchestrator confirms its id.
- Slide keys are `L1-<n>`, `L4-<n>` and so on (no zero padding). This course has no instructor notes, so there are no notes page keys.

## 3. Sources

| Unit | Source | Role | Keys | Extracted text (form feed between pages; page N is slide or page N) |
| :- | :- | :- | :- | :- |
| L1 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 1-3_Introduction and CPU Performance Measurement.pdf` | slides | `L1-1` to `L1-46` | `ROOT/src/L1.txt` |
| L4 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 4-6_MIPS Instruction Set.pdf` | slides | `L4-1` to `L4-41` | `ROOT/src/L4.txt` |
| L7 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 7-8 Arithmetic for Computers.pdf` | slides | `L7-1` to `L7-51` | `ROOT/src/L7.txt` |
| L10 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 10-11 ALU Design.pdf` | slides | `L10-1` to `L10-14` | `ROOT/src/L10.txt` |
| L12 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 12-13 Single Cycle Datapath Implementation.pdf` | slides | `L12-1` to `L12-25` | `ROOT/src/L12.txt` |
| L13 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 13 Single Cycle Control Unit.pdf` | slides | `L13-1` to `L13-31` | `ROOT/src/L13.txt` |
| L14 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 14-15 Multicycle Datapath Implementation.pdf` | slides | `L14-1` to `L14-35` | `ROOT/src/L14.txt` |
| L16 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 16-17 Multicycle Control.pdf` | slides | `L16-1` to `L16-34` | `ROOT/src/L16.txt` |
| L18 | `/Users/rishit/Library/CloudStorage/OneDrive-BIRLAINSTITUTEOFTECHNOLOGYandSCIENCE/Year 3/Comparc/lectures/Lec 18-20 Pipelined Architecture.pdf` | slides | `L18-1` to `L18-62` | `ROOT/src/L18.txt` |

**What you cover.** Every point of your slides is present and explained (spec section 6). This course has no instructor notes, practice sheets or past papers in the folder, and no textbook is extracted: the slides are the only source. Where the slides lean on a standard fact they do not state (for example how a multiplexer or a D flip-flop behaves), teach it from zero in plain words; anything you add from outside the slides is labelled as an addition (spec section 6, rule 10).

**When two sources disagree** (a definition, formula, convention or number), state both with their links, say which one these notes follow and why. The rule is the course plan's `precedence`: `slides` (there is only one kind of source here, so a disagreement is between two slides, or between a slide and a standard fact; say which version you follow and why); a slip in either is an erratum corrected in place, and you say so. A difference that would change an exam answer goes into your report's conflicts table before the part is judged.

**Look at every slide and page in your range, not only the text file.** Pictures, charts, tables, code screenshots, formulas set as images and handwriting are missing or garbled in the text. Render into your own folder under `/tmp`, never into the deck's folder (Writer 1 uses `/tmp/comparcanotes-w1`, Writer 2 `/tmp/comparcanotes-w2`, Writer 3 `/tmp/comparcanotes-w3`; `tmpPrefix` is in `ROOT/notes.config.ts`):

```sh
mkdir -p /tmp/comparcanotes-wN
pdftoppm -r 60 -png -f A -l B "<deck pdf>" /tmp/comparcanotes-wN/s     # slides A to B
pdftoppm -r 110 -png -f N -l N "<deck pdf>" /tmp/comparcanotes-wN/hi   # one dense slide or notes page (tables, code, small print)
awk 'BEGIN{RS="\f"} {print "=== page " NR " ==="; print}' ROOT/src/<ID>.txt   # the text one page at a time
```

(Do not split the text file with `sed 's/\f//'`: macOS sed reads `\f` as the letter f.)

Slides that are pictures only or nearly so: none have under 40 characters of text, but many slides are mostly a figure (datapath drawings, control tables, hardware block diagrams, pipeline diagrams, Moore's law charts): every datapath, control and pipeline slide in L12 to L18 must be read from the image, not the text file. Formulas and pictures that are not in `src/<ID>.txt`: L7-5 and L7-6 contain symbols in the MT-Extra font that the text file garbles (compare with the image); most formulas in L1 (performance equations, Amdahl's law) and the IEEE 754 formulas in L7 are set as pictures or partly lost; the floating point hardware slides L7-28 to L7-33, the multiplier and divider hardware slides, and all the cycle by cycle pipeline slides L18-26 to L18-61 are drawings.

**What you may assume the reader knows:** part1: school algebra, binary and hexadecimal numbers, and logic gates, multiplexers, decoders, flip-flops and registers at the level of a first digital design course; nothing about processors. part2: everything in part 1 (execution time, clock cycle, CPI, instruction count, the performance equation, Amdahl's law). part3: parts 1 and 2 (MIPS registers, R and I formats, load and store, branches). part4: parts 1 to 3 (two's complement, overflow, addition and subtraction in binary). part5: parts 1 to 4 (the 32 bit ALU, its control lines, the Zero output). part6: parts 1 to 5 (the single cycle datapath and its multiplexers). part7: parts 1 to 6 (single cycle control, ALUOp, the main control truth table, why single cycle wastes time). part8: parts 1 to 7 (the multicycle datapath, its internal registers and its five steps). part9: parts 1 to 8 (multicycle CPI, FSM control). part10: parts 1 to 9 (pipelining idea, hazards overview, pipeline registers, the pipelined datapath for lw and sw). Link to what was taught earlier instead of teaching it again; anything else is taught from zero.

## 4. Hard rules

1. **Read `SKILL/references/EXPLANATION_SPEC.md` in full first**; it is binding (section 1).
2. **Every slide point and every instructor notes point of your range is present and explained** (spec section 6), picture-only slides included. After any rewrite, check your range again page by page.
3. **Every number is recomputed twice**, the second time by a different route where one exists: every example, table, trace, chart, solution and check. Where a source's own number is wrong, give its value, then the correction and why, next to that content (an erratum). The verified numbers in section 7 never change.
4. **No em dashes (U+2014), no en dashes (U+2013)**, and no `--` or `---` in prose, captions, tables, figure notes or term cards. Ranges are written "0 to 199". Table separator rows use single hyphens (`| :- |`). `--` is fine inside code and inside TikZ paths.
5. **Never install software** of any kind (brew, pip, npm, npx downloads, LaTeX packages, apps). Use what is there: `pdftoppm`, `pdftotext`, `pdflatex` with the packages `ROOT/tex/preamble.tex` already loads, `node`, `python3`, `rg`. If something seems missing, say so in your report and carry on without it.
6. **Write only your own files** (section 2). Never edit `preamble.tex`, `extract_diagrams.py`, `build-part.sh`, `test-part.tex`, `diagrams.json`, `notes.config.ts`, `web-content/slides/notes.json`, `web-content/topics.json`, `practice.json`, `conflicts.json`, anything under `web-app/` or `widgets/`, or another part's files. Anything you need changed there goes into your report.
7. **Pilot first** (section 10): you write one section, stop and report. You write the rest of your part only after the pilot has been judged and accepted.
8. **Every `#` and `##` heading carries a slide marker**, and every slide and notes page of your range is mapped by a marker or listed in your report as a skip with a reason (only blank, closing, "Questions?", sources-only, contents, reference list or repeated agenda pages qualify). A slide that repeats an earlier content slide is mapped to the same section as the original, not skipped. The orchestrator enters skips and picture-slide titles in `web-content/slides/notes.json`; you never edit it.
9. **Never rename an id once the page is published**: saved grades, pins and reading positions use them.
10. **Revisions go outside `web-content/`.** When a judge's findings come back, write the revised part to `ROOT/drafts/partN-r<round>.md` (and `.tex`), never beside the live file: a stray `part*.md` in `web-content/` is a checker error (P5). The orchestrator freezes and promotes the judged version.

## 4a. Lessons from the three pilots (all three judged not a pass)

All three pilots had every number right and every slide point present, and all three lost the pass on the same criteria. These are the findings the judges quoted; check your part for each one before you hand in. The spec sections named are where the rule lives.

1. **Terms used before they are defined (criterion E, all three pilots).** Found: "immediate", "unsigned" and "signed" used before any plain-words definition; "normalized", "Bias", "binary point", "nibble" and "gradual underflow" used before definition; an idea box placed above the small case it summarises, using three terms not yet defined; a figure label ("Immediate Value") read before the text maps it to the slide's "16 bit offset". Every term, symbol and label, in prose, boxes, tables, figure labels and figure notes alike, is defined where the reader first meets it (spec section 7, names table).
2. **One symbol, one meaning (criterion E).** Found: `IC_1` used for a class count and then for a sequence total; `op` used for the Slide 14 field and for an instruction name in `op rd, rs, rt`. When a slide reuses a letter, the notes give the second meaning its own name and say so.
3. **Repeats (criterion F, all three pilots, five each).** Found: a closing box whose three bullets restate the flow just taught; the 32 bit width told three times in one opening; a formula given in both a steps card and a formula box; the Slide 34 answers given a fourth time; pitfall bullets that rerun the worked example's numbers; a "Common wrong answer" that restates the Answer; the -0.75 example pre-run in the introduction before its own worked example; the five rows of the encoding table written out three times. Each idea has one home; other places link to it (spec section 8, the repeats table).
4. **Strong general claims without their condition (cap, two pilots).** Found: "the general procedure handles any non-zero normalized decimal number" when the steps card cannot encode 0.1 (a fraction longer than 23 bits); "wall-clock time" for what Performance Equation II gives, CPU execution time, which slide L1-20 sets apart from elapsed time. Each such sentence is a wrong fact and caps the section at 5. Test every "any", "all", "every" and every definition against the exact reach of your own steps card and against the slides (spec section 10).
5. **Working with joined or missing steps (criteria A, B).** Found: check lines that join two operations in one `=`; a check run backwards; 65536 used without deriving it as $2^{16}$; invert and add 1 used without its reason; $2^{-126}$ turned into a power of 10 with no shown step; no collected result at the end of an example. One operation per `=`, every constant derived where it first appears, every rule given its reason (spec sections 3 and 4).
6. **Result before its working (criteria A, G).** Found: a figure that shows the results before the example computes them, with the result in its lead-in sentence; a section that tells an example's result before the working. A figure that shows results comes after the collected result; a lead-in says what the figure is for, not what it proves (spec section 9).
7. **Figure notes that do not match the drawing (criterion G).** Found: "find the boundary where amber meets blue" when the drawing shows a gap between the bands; one line in each of two notes that describes something the drawing does not show. Write each note while looking at the rendered drawing (`tex/build/partN.pdf`), and change the drawing or the note until they agree.

## 5. Format reminders for this project

All of `SKILL/references/CONTENT_FORMAT.md` applies. Project specifics:

- Every `#`, `##` and `###` heading has an explicit `{#id}` with your prefix.
- Each chapter ends with `## Quick Revision: <topic> {slides:none} {#<prefix>rev-...}` holding `:::recap` cards (CONTENT_FORMAT section 9).
- Your md file ends with one `:::terms` block. Curate 15 to 25 terms; add `hide` rows for bold phrases that are not terms. "MIPS" means two things in this course: the MIPS instruction set (L4 onward) and the MIPS rate, millions of instructions per second (L1): define both and never use the bare word where it could be either.
- `:::overview` and `:::related` are not used (the checker rejects them).
- Conventions for this subject: MIPS register names and instructions always go in code spans (`$t0`, `add $t0, $s1, $s2`), because a bare `$` starts inline math; in math write `\$` if a register must appear. Hexadecimal with `0x` (0x8000 0000), binary grouped in fours, bit fields numbered 31 to 0 from the left. Times in ns or ps, clock rates in GHz or MHz, and every unit carried through every line of a numerical. Follow the slides' names: CPI, IC (instruction count), clock cycle time, ALUOp, RegDst, ALUSrc, MemtoReg, RegWrite, MemRead, MemWrite, Branch, PCWrite and so on, spelt as on the slides.

## 6. Registry: ids other parts may link to

The checker requires each id to exist in the named file. You may add any other ids with your prefix.

| Id | File | What it is |
| :- | :- | :- |
| `l1-introduction-and-cpu-performance-measure` | `part1.md` | first chapter of part 1 |
| `l4-mips-instruction-set` | `part2.md` | first chapter of part 2 |
| `l7-arithmetic-for-computers` | `part3.md` | first chapter of part 3 |
| `l10-alu-design` | `part4.md` | first chapter of part 4 |
| `l12-single-cycle-datapath-implementation` | `part5.md` | first chapter of part 5 |
| `l13-single-cycle-control-unit` | `part6.md` | first chapter of part 6 |
| `l14-multicycle-datapath-implementation` | `part7.md` | first chapter of part 7 |
| `l16-multicycle-control` | `part8.md` | first chapter of part 8 |
| `l18a-pipelined-architecture` | `part9.md` | first chapter of part 9 |
| `l18b-pipelined-architecture` | `part10.md` | first chapter of part 10 |

Other ids a later part needs (a formula box, a datapath figure) are added here by the orchestrator from your report.

## 7. Verified facts and source errata (fill when known)

You verify every number yourself, twice. Known so far (orchestrator, recomputed twice):

| Part | Slide | Data | Result | Erratum |
| :- | :- | :- | :- | :- |
| part6 | L13-28, L13-29 | memory 2 ns, ALU and adders 2 ns, register file 1 ns, FP add 8 ns, FP multiply 16 ns; mix: loads 31%, stores 21%, R-format 27%, branches 5%, jumps 2%, FP add 7%, FP multiply 7% | class times 8, 7, 6, 5, 2, 12 (FP add), 20 (FP multiply) ns; fixed clock 20 ns; variable clock average 2.48 + 1.47 + 1.62 + 0.25 + 0.04 + 1.40 + 0.84 = 8.10 ns; ratio 20 / 8.1 = 2.47 | The slide prints 7.0 ns and 20 / 7 = 2.9. The mix adds to 100%, so there is no other reading: give the slide's value, then the correction and why, as an erratum beside the example. |

Strings the checker requires in each file (`checks.verified`; spaces ignored): none yet.

## 8. Diagrams and questions per part

Targets, not caps. Every diagram is TikZ in your `tex/parts/partN.tex` (CONTENT_FORMAT section 16: colours only from the preamble, hue names in figure notes), with a `:::diagram` and its `:::explain` in the md. Every question has a full solution in a form of spec section 5.

| Part | Diagrams (about) | Questions of your own (about) | Diagrams that must exist | Question kinds that must exist (from the past papers when there are any) |
| :- | :-: | :-: | :- | :- |
| 1 | 10 | 10 | Moore's law and uniprocessor performance trend (redrawn as charts from the slide data), the five components of a computer, the layers around the instruction set interface, a clock signal with cycle time and rate marked, a breakdown of execution time into IC x CPI x cycle time | performance equation numericals (execution time, relative performance, clock rate needed), CPI from an instruction mix, MIPS rate and why it misleads, Amdahl's law (speedup and the limit), compare two machines or two compilers |
| 2 | 12 | 12 | register file versus memory, byte addressed memory with word alignment (and big versus little endian if the slides mention it), the R type, I type and J type field layouts with bit numbers, branch target and jump target address calculation, procedure call with `jal` and `jr` | encode an instruction to binary and hex, decode a hex word to assembly, translate C statements to MIPS, compute a branch or jump target, use `lui` and `ori` for a 32 bit constant, trace a short program |
| 3 | 14 | 12 | two's complement number wheel or table, the shift add multiplier hardware and its step table, the division hardware and its step table, the IEEE 754 single and double formats, the floating point addition hardware, the FP multiply steps, guard round sticky bits | two's complement and overflow detection, multiplication and division traces step by step, decimal to IEEE 754 and back (single and double), FP addition and multiplication with normalisation and rounding, rounding mode questions |
| 4 | 8 | 6 | 1 bit logic unit with a multiplexer, full adder truth table and gates, 1 bit ALU with Binvert, the 32 bit ripple carry ALU, slt support with the Less and Set lines, zero detection, the ALU control line table | set the ALU control lines for an operation, trace a 4 bit example through the ripple ALU including overflow and slt, why slt needs the Set line from the MSB |
| 5 | 12 | 6 | combinational versus state elements and the clocking methodology, the register file read and write ports, the instruction fetch datapath, the R type, load and store, and branch datapaths, the complete single cycle datapath, the active paths for add, lw, sw and beq | which units and paths an instruction uses, compute values on datapath wires for a given instruction and register contents, critical path delay of each instruction class |
| 6 | 10 | 8 | the ALU control unit (ALUOp and funct to operation), the datapath with all control signals, the datapath with the jump extension, the main control truth table, fixed versus variable clock period timeline | fill the control signal table for an instruction, derive ALU control bits, explain a signal's don't care, single cycle versus variable clock performance numerical |
| 7 | 12 | 8 | the multicycle datapath with IR, MDR, A, B and ALUOut, the five steps as a table per instruction class, the datapath with control signals, the active path in each step | list the register transfers of each step for an instruction, count cycles per instruction class, set control signals in a given step |
| 8 | 12 | 8 | the complete multicycle FSM (states 0 to 9), the FSM fragments per instruction class, the control unit as logic plus state register, ROM and PLA implementations, the microprogram table and microsequencer with address select logic, the FSM with exception states | multicycle CPI from an instruction mix and comparison with single cycle, trace the FSM states of an instruction, write next state or control logic equations, microinstruction fields, exception handling steps |
| 9 | 12 | 8 | the laundry or overlap analogy as the slides draw it, single cycle versus pipelined timing diagram, the five stage pipelined datapath with IF/ID, ID/EX, EX/MEM and MEM/WB registers, lw and sw stage by stage, the write register bug and the corrected datapath, structural, control and data hazard examples | pipeline speedup and throughput numericals, identify hazards in a code sequence, reorder code to avoid a stall, what each pipeline register holds |
| 10 | 10 | 8 | single clock cycle diagrams for the slide's five instruction example, the multiple clock cycle diagram, the pipelined datapath with control, control signals grouped by stage in the pipeline registers, the pipelined execution and control trace | draw a multiple clock cycle diagram, say which instruction is in each stage in a given cycle, which control signals are carried to which stage, values in pipeline registers at a cycle |

No past papers are in the folder, so the question kinds above follow what the slides' own examples ask, at exam depth.

### Practice sheet problems and past paper questions

None: the course folder has no practice sheets or past papers, and the user chose to leave the lab sheets out. Every question is your own, under spec section 5.

If a step would be clearer with a picture you cannot draw well in TikZ, describe it in your report for the diagram maker.

## 9. Widgets you may place

Interactive widgets built by an engineer while you write. Place one right after the concept it exercises (`:::widget <id> key=value ...`, CONTENT_FORMAT section 7.8), with a body that says what to try and what to watch (spec section 9). Use only the ids and keys below; other keys are errors. **Until a widget's pack lands, the checker reports `unknown widget id "<id>"` for every placement of it, and its key errors too: those errors are expected, they do not count against "0 errors in your file", and you list them in your report under Checks.** Every other error must be fixed.

| Id | Part | Keys and allowed values | With no keys it shows |
| :- | :- | :- | :- |
| `cpu-time` | 1 | `preset` (`l1-21`, `l1-24`, `l1-29`, `l1-33`); `a`, `b` (a machine as `IC:CPI:CLOCK` or `CPI:CLOCK`, clock with unit `ps`, `ns`, `MHz` or `GHz`: `10e9:1.0:4GHz`, `2.0:10ns`); `times` (two times in seconds: `10,15`); `target` (`RATE:TIMEA:TIMEB:FACTOR`: `2GHz:10:6:1.2`) | CPI Example-1 of L1-29: A with CPI 2.0 and 10 ns, B with CPI 1.2 and 20 ns |
| `weighted-cpi` | 1, 8 | `preset` (`l1-31`, `l16-12`); `cpi` (cycles per class, comma list: `1,2,3`); `mix` (count or percent per class, same length: `2,1,2`); `mix2` (a second sequence, same length); `names` (class names, lower case letters, same length: `load,store,rtype,branch,jump`); `cycle` (clock cycle in ns) | CPI Example-2 of L1-31: classes with CPI 1, 2, 3 and the two code sequences |
| `amdahl` | 1 | `preset` (`l1-44`, `l1-45-4x`, `l1-45-5x`); `f` (fraction of time affected, 0 to 1) or `total` and `part` (seconds); `p` (improvement factor); `goal` (wanted overall speedup, the widget solves for the factor) | Example-1 of L1-44: f = 0.1, factor 2 |
| `mips-encoder` | 2 | `preset` (`l4-14`, `l4-15`, `l4-16`, `l4-17`, `l4-18`, `l4-19`, `l4-22`, `l4-23`, `l4-27`, `l4-37-jalr`, `l4-37-jr`); `asm` (mnemonic and operands joined by commas in written order, registers without the dollar sign as name or number, memory operands as rt, offset, base: `add,4,3,2`, `lw,5,3000,2`, `beq,0,9,10`, `j,25`; branch and jump operands are the field value in words); `hex` (a word to decode: `0x00622020`); `pc` (address of the instruction, decimal or hex, to show targets) | `add $4, $3, $2` of L4-15, encoded |
| `ieee754` | 3 | `preset` (`l7-23`, `l7-20-min`, `l7-20-max`, `l7-35`); `value` (a decimal number: `-0.75`, `0.1`, `1.5e-3`); `hex` (a 32-bit pattern to decode: `0xBF400000`); `mul` (two patterns to multiply: `0x83C00000,0x70400000`) | -0.75 of L7-23, encoded in single and double precision |
| `twos-adder` | 3, 4 | `preset` (`l7-9a`, `l7-9b`, `l7-9c`, `l7-9d`, `l7-9e`, `l10-9a`, `l10-9b`); `a`, `b` (bit strings of equal length, 2 to 16 bits: `0110`); `op` (`add`, `sub`) | 0110 + 0101 of L7-9, the 4-bit sum that overflows |
| `mul-div-stepper` | 3 | `preset` (`l7-11`, `l7-14`); `op` (`mul`, `div`); `a`, `b` (decimal: multiplicand and multiplier, or dividend and divisor); `bits` (operand width, 2 to 8); `step` (`0`, a repetition number, `end`) | 1000 x 1001 of L7-11 on the multiplier of L7-12, at its starting state |
| `datapath-timing` | 6, 9 | `preset` (`l13-28`, `l18-4`); `mem`, `alu`, `reg` (unit delays in ns); `fpadd`, `fpmul` (FP unit delays in ns, optional); `mix` (percent per class in the order load, store, R-format, branch, jump, then FP add and FP multiply when those keys are given: `31,21,27,5,2,7,7`) | The example of L13-28: memory 2 ns, ALU 2 ns, register file 1 ns, FP add 8 ns, FP multiply 16 ns and its instruction mix |
| `multicycle-stepper` | 7, 8 | `preset` (`l16-11`); `seq` (comma list from `lw`, `sw`, `add`, `sub`, `and`, `or`, `slt`, `beq`, `j`: `lw,lw,beq,add,sw`); `step` (`0`, a cycle number, `end`) | One `lw`, before its first cycle |
| `pipeline-diagram` | 9, 10 | `preset` (`l18-10`, `l18-12`, `l18-13`, `l18-15a`, `l18-15b`, `l18-42`); `forward` (`1` on, `0` off; default on); `branch` (stage that decides a branch: `id`, `mem`; default `id`); `taken` (`1`, `0`; default `0`); `cc` (a clock cycle whose stage contents are listed). The listing itself is edited inside the widget | The four instructions of L18-42 (`lw`, `sw`, `add`, `sub`), 8 clock cycles, no hazard |

Example placement: `:::widget cpu-time preset=l1-29`. Inline link: `[try a faster clock for B](#try:cpu-time?a=2.0:10ns&b=1.2:15ns)`.

Notes for placing them: `datapath-timing` shows the corrected values for L13-29 (section 7), never the slide's 7.0 ns. Assembly listings are never passed through keys (a `$` or a parenthesis breaks `#try:` links): a preset loads a listing and the student edits it inside the widget. `twos-adder` and `mul-div-stepper` are lower priority and may land later than the others. Part 5 has no widget on purpose.

## 10. Pilot section

Each writer writes one pilot, in its first part, before anything else: only this section, completely, as it would appear in the final file (heading with marker and id, text, worked example, figure with note, at least one question with solution, its Quick Revision card and its terms rows):

| Writer | Part | Pilot section | Slides and pages |
| :- | :- | :- | :- |
| Writer 1 | part1 | CPI, the second performance equation and the MIPS rate, with the slides' worked examples | L1-28 to L1-34 |
| Writer 2 | part2 | R type and I type instruction encoding (fields, encoding an instruction to binary and hex, decoding) | L4-14 to L4-18 |
| Writer 3 | part3 | IEEE 754 representation: format, single and double precision range, precision, the worked example, denormalised numbers and the encoding table | L7-19 to L7-25 |

Run the checks of section 11 on it, then stop and send the pilot report (section 12, items 1 to 12, for this one section). A blind judge scores it against `SKILL/references/RUBRIC.md`; it passes at 9.0 with no criterion below 8 and no cap. The verdict and findings come back in this thread. Write the rest of your part only after the pilot passes.

## 11. Validation

Run from `ROOT`. Errors that name your file are yours to fix. Until every part exists, the checker also reports unwritten parts (CP0), cross-file links, total figure and question counts, topics and sheet problems of other parts and the slides of other ranges; those are expected.

```sh
tex/build-part.sh partN                                   # must print OK and no dash warning (NO PDF, exit 1, means the file has no diagram yet)
pdftoppm -r 70 -png tex/build/partN.pdf /tmp/comparcanotes-wN/fig   # look at every diagram: nothing clipped, overlapping or unreadable
python3 -I tex/extract_diagrams.py partN                  # SVGs for the page; safe while other parts extract; removes drawings your part no longer has; report a failure, never edit the script
node web-app/scripts/check-content.ts --strict --slides   # structure, ids, links, KaTeX, slides, dashes, the course plan rules and the writing checks: 0 errors in your file (unknown widget ids excepted, section 9)
node web-app/scripts/explain-checks.ts web-content/partN.md --claims   # spec section 12 step 1: 0 errors, then its claim, names and long-sentence work lists
rg -n '\x{2014}|\x{2013}|---|(^|[^<-])--([^>-]|$)' web-content/partN.md   # hits inside code are allowed; nothing else may print
rg -n '\x{2014}|\x{2013}' tex/parts/partN.tex             # must print nothing
```

Read every warning the checker prints for your file and decide each one against the spec. Optional: `node web-app/scripts/slide-audit.ts` writes a coverage audit (`ratings/slides/AUDIT.md`, with a block by block table for notes pages) and the topic matrix (`ratings/coverage/TOPICS.md`).

## 12. Your report

Reply with these, in this order (the pilot report covers the pilot section only):

1. **Sections**: every `#`, `##` and `###` heading with its id, in order.
2. **Diagrams**: each id with its caption; say which ones you drew without seeing the slide picture clearly, so the note is checked against the drawing.
3. **Questions**: each id with its title and the branch it fires that no worked example fired; sheet problems marked with their sheet and number.
4. **Widgets placed**: id, presets and the section it sits in.
5. **Source to section map**: every slide and notes page of your range with the section id that explains it, or "skip" with the reason.
6. **Topic to section map**: every topic of your part (`ROOT/web-content/topics.json`, unit column) with the section ids that teach it, or "not taught" with the reason.
7. **Sheet problem ledger**: every problem of your sheets with its question id, or "drop" with the reason.
8. **Conflicts**: the thing, source A with its key and wording, source B with its key and wording, the version followed, the reason, and whether an exam answer would change.
9. **Unsure points**: every source point or fact you were not sure about, with the slide or page.
10. **Errata**: each source error: where, what it shows, the correction and why.
11. **The hand-ins of spec section 12, steps 1 to 8, in that order**: (1) the checker's last count line and your line for each warning or judge item that stands; (2) the claim table; (3) one line per main idea (home; views; repeats cut); (4) path tables 1 and 2; (5) the names table; (6) the number of sentences you split; (7) the numbers recomputed, any erratum, and one "fails if" line per check; (8) the final count line, the slide-to-heading map, and anything in the spec you found unclear.
12. **Checks**: the final summary line of `check-content.ts`, and any error or warning left in your file with the reason it stays (unknown widget ids of packs not yet built are listed here).
13. **Requests**: diagrams for the diagram maker, widget changes, ids you need from other parts, anything outside your files that should change.
