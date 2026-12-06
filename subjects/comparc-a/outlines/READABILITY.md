# Readability guide for the writers of the leftover parts

For every writer of page A part9 and page B part11, part13 to part19. The binding rules stay in `SKILL/references/EXPLANATION_SPEC.md` and `CONTENT_FORMAT.md`; this sheet turns the faults the judges kept finding (brief section 4a) into habits you can check line by line. Your outline (`outlines/partN.md`) fixes the structure; this sheet fixes how each sentence reads.

**The reader.** A third-year student, the night before the exam, on a laptop, with the slide open in the panel beside the notes. English may be their second language. They were not in the lecture. They read top to bottom once and want to redo every numerical with new numbers afterwards.

## 1. Paragraphs: one idea, short

- One idea per paragraph. A second idea starts a new paragraph.
- About two to five sentences per paragraph. A paragraph that fills the laptop screen hides its point.
- The first sentence of a paragraph says what the paragraph is about. The reader skims first sentences when they revise.

## 2. Sentences: one claim, plain words

- One claim per sentence. A reason ("because ...") or a condition ("when ...") may share it; a second claim may not.
- Target under about 25 words. Count whenever a sentence has two commas, a semicolon, a bracket or an "and" joining two clauses. Split at the join.
- No stacked clauses ("which ..., so that ..., while ...") and no noun stacks ("load use stall cycle count"). Give each thing a subject and a verb.
- Everyday words first: "uses", "needs", "so", "about", "start", "end". Not "utilizes", "necessitates", "thereby", "approximately", "commence".
- At most one short prose bracket per sentence. A condition never hides in a bracket.

| Bad | Good |
| :- | :- |
| "Because the branch outcome (which the ALU computes in EX, unless the extra comparator of Lecture 21 is added) is only known later, the instructions already fetched behind it, if the branch is taken, must be flushed, costing cycles." | "The pipeline learns whether a branch is taken only after the instruction has gone some way down the pipeline. By then, more instructions have been fetched behind it. If the branch is taken, those instructions are the wrong ones, so they are thrown away (**flushed**). Each one thrown away costs one cycle." |

## 3. Terms and symbols: define before use, once, one name

- Define every term, short form, symbol and figure label **before or at** its first use, in plain words, in the same sentence or the next. This holds in prose, boxes, tables, steps cards, figure labels and figure notes. An idea box above the small case it summarises is a definition placed too late.
- Define each thing **once**, at its home. Later mentions link back or name it in a clause.
- **One name per thing, one meaning per name.** If the slide says "line" and "block" for one thing, pick one and say once that the slide uses both. If a letter means two things on the slides (latency, entries, miss penalty in cycles or ns), give the second meaning its own name and say so where it appears.
- A term taught on the other page (page A for page B, or the reverse) cannot be linked: restate it in one plain sentence where you need it.

| Bad | Good |
| :- | :- |
| "The 2-bit predictor uses hysteresis, so a single anomalous outcome does not flip the BHT entry." (three undefined words) | "A **branch history table** (BHT) is a small table that holds a guess for each branch. ... A 2-bit entry needs two wrong guesses in a row before its guess changes. So one unusual outcome, like the loop exit, does not change the next guess." |

## 4. Order inside a section: why, then how, then the example, then the rule

1. **Motivation first.** One to three sentences on the problem: what goes wrong without this idea, on the smallest real case. No formula opens a section.
2. **The idea in plain words.** One or two sentences a student could repeat to a friend.
3. **A concrete case right after.** The slide's own numbers when it has them. Every abstract rule is followed at once by an instance.
4. **The mechanism, step by step.** Each step says what happens and why it can happen now.
5. **The formal rule last.** The formula or slide wording, with every symbol tied to the example ("here the miss penalty is 40 cycles").
6. **The pitfall** after the example in which the mistake could be made.

| Bad | Good |
| :- | :- |
| "Stall cycles per instruction $= \text{miss rate} \times \text{miss penalty}$. This is because ..." (formula first) | "Every miss makes the processor wait while the block comes from memory. Take the slide's I-cache: 2 of every 100 fetches miss, and each miss waits 40 cycles. So 100 instructions wait $2 \times 40 = 80$ cycles, which is $80 / 100 = 0.8$ cycles per instruction. In general: ..." |

## 5. Workings: one step per line, each with its reason; result after

- One operation per `=`. A sum and a division are two hops: $(4 + 3) \times 2 = 7 \times 2 = 14$.
- Every step on its own line, with a label ("Cycle 4", "Row 2", "Reservation station Add1") and, where the reason changes, the reason.
- Every number has a visible source: the Given table or a named earlier step. Derive every constant where it first appears ($2^{15} = 32768$, $512 / 2 = 256$ sets).
- Repeated work is written every time. Never "similarly" or "the rest follow".
- **State the result after the working, never before.** Not in the lead sentence, not in a figure caption above the working, not in the section opening.
- Collect the results once, then one **Check.** by a different route, then **Answer.** if the answer is more than the collected result.

| Bad | Good |
| :- | :- |
| "The tag is 8 bits, as we now show: the offset is 3 bits and the line 5 bits, so 16 minus 8 is 8." | "1. **Offset.** A block has 8 bytes and $2^3 = 8$, so the offset needs **3** bits. 2. **Line.** The cache has 32 lines and $2^5 = 32$, so the line field needs **5** bits. 3. **Tag.** The rest of the 16 address bits: $16 - 5 - 3 = \mathbf{8}$ bits." |

## 6. Signposts and takeaways

- **Top of every `##` and `###`:** a plain sentence on what this part answers and why the reader needs it now. Then, if it helps, one sentence on what to keep in mind ("Watch which stage holds the branch when the decision is made.").
- **End of every `##` section:** one line that the reader can carry away (a takeaway sentence in the flow, or a short `:::keyidea` when it is the thing to remember). It states the general form; it does not rerun numbers.
- No sentences about the document ("Now let us trace the example"), no pointers forward or back ("as we will see"), no announcement of a block that has its own title.

## 7. Tables for comparisons and signal lists

- A comparison of two or more designs, policies or cases is a table, not a paragraph: rows are the things compared, columns the properties.
- A list of signals, fields, register contents or pipeline register widths is a table with one row per item and a column for what it does or holds.
- Every computed column states its rule in the header, and each cell shows its operation.
- A grid that the slide shows (a trace, a Tomasulo table, a predictor table) is also a Markdown table in **Given**, with named rows and columns.

## 8. No filler, no repeats

- Delete test: if removing a sentence costs the reader no fact, reason, picture, place or checkpoint, remove it.
- Each idea has one home. A closing box only states general forms the flow has not given in that form. A pitfall gives mistakes only. A "Common wrong answer" is a wrong answer, never the Answer restated.
- Do not pre-run an example in the introduction before its own worked example.
- No praise ("elegant", "crucial", "ingenious") and no stacks of qualifiers.

## 9. Slide errata and slide warnings

Put the correction directly after the content it corrects, in sentences a student can follow without the brief. Three parts, in this order: what the slide shows, what is right, and why.

| Bad | Good |
| :- | :- |
| "Note: the slide has an error here (see erratum)." | "Slide 34 writes the stall cycles as $(I \times 2\% \times 80) + (I \times 36\% \times 4\% \times 80) = 2.752$. With the factor $I$ in front, that is the stall cycles of the whole program, not per instruction. Per instruction, drop $I$: $0.02 \times 80 + 0.36 \times 0.04 \times 80 = 1.6 + 1.152 = 2.752$." |

- When the slides show something no stated rule explains (the tournament tables of L25, the cycle 10 load of L37-71), say what the stated rule would give, say that the slide shows something else, and do not invent a reason.
- When the slides give no numbers (the L42 reorder buffer snapshots), describe them in order ("the third snapshot"); any number you add is labelled as an addition with its assumptions.
- A slide's hedge ("may", "can", "usually") stays at the same strength in the notes.

## 10. Before you hand in: a ten-line self-check

1. Every heading opens with a plain sentence about the topic.
2. No term, symbol or label is used before its definition (check figure labels too).
3. No name has two meanings; no thing has two names.
4. Every abstract rule has a concrete instance right after it.
5. Every working: one operation per `=`, one step per line, a reason where it changes, the result after.
6. Every comparison or signal list is a table.
7. No sentence over about 25 words outside step lines.
8. Each `##` ends with its takeaway; nothing is told twice.
9. Every erratum sits right after the content it corrects, in the three parts above.
10. Every strong word (all, every, only, never, always, cannot) is backed on the page or given its condition.
