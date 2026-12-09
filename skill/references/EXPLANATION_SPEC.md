# Explanation standard for exam study notes (v3)

Binding for every writer of notes content. It is subject-agnostic; the Operating Systems examples are illustrations. Format rules (directives, anchors, hue names in figure notes, verified numbers) are in `CONTENT_FORMAT.md`; this standard says how to write.

**How to use it.** Write with the recipes in sections 2 to 10. Imitate section 11, the model answer. Finish with section 12: eight steps in a fixed order, starting with the checker.

**What it guards against.** Five kinds of fault keep coming back in notes, even after every other fault is fixed: a repeat, a claim that says too much, a long sentence, a letter with two meanings, a question that reruns a worked path. Each one costs the student: time spent reading a thing twice, a false rule learned, a sentence that has to be read again, a symbol misread, practice that teaches nothing new. Each kind has a recipe and a small table that the writer fills in and hands in.

**Never in a brief:** "concise", "compact", "tight", "terse", "succinct", "minimal prose", "drop the narration", "one line is enough", "get to the point", "no repeated numbers", or a word limit. Writers read these as permission to cut steps. To get shorter text, name the repeats and the sentences that fail the delete test.

## 1. The reader, the goal and three tests

The reader is a third-year student who meets the topic for the first time, the night before an exam, with the slide open beside the notes. English may be their second language. They are intelligent and they were not in the lecture. They want every step explained, and they do not want to read anything twice.

The goal of every section: after one read, the student can **say the idea in their own words** and **redo the numerical with different numbers**, without opening anything else.

Three tests decide every writing choice.

- **Cold-read test.** A student who has read only the earlier sections follows every sentence without stopping for a missing step, a missing reason or an undefined word.
- **Delete test (two-sided).** Remove a sentence. If the reader loses a fact, a reason, a picture, their place in the procedure or a checkpoint, the sentence stays. If they lose none of these, it goes.
- **Once test.** Every rule, reason, example and result is told in full in one place. Every other mention shows it in a new form or names it in one clause (section 8).

There is no word target and no word cap. A section gets shorter by telling each thing once, never by dropping a step.

## 2. Classify each slide point first

The class fixes the recipe. The writer's feeling that something is "obvious" is not a class. When unsure between two classes, take the larger one.

| Class | What it is | What the notes give it |
| :- | :- | :- |
| **Fact** | One property, definition, name or number with no mechanism behind it. | The mini recipe: the fact in plain words, then its reason or consequence, then one concrete instance. Two to four sentences. |
| **Concept** | An idea with a mechanism, or with a "why" that the statement alone does not show. | Recipe C (section 3), all parts. |
| **Procedure** | An algorithm, a calculation, a trace, a derivation, a protocol, a piece of code. | Recipe C for the idea behind it, then a worked example on the slide's own numbers (section 4), then at least one question (section 5). |

Mini recipe example:

> RAID 6 needs two more disks than the data alone would need (the slide writes this as **N + 2 disks**). The two extra disks hold the two parity blocks of each row. So 4 disks of data need 6 disks in total.

## 3. Recipe C: explaining a concept

The parts come in this order. C1, C2, C3, C4 and C6 always appear; C5 and C7 when they help. A simple concept may take one sentence per part: the parts shrink, they are not dropped.

| # | Part | What it is |
| :- | :- | :- |
| C1 | **The problem** | What goes wrong without this idea: one to three everyday sentences, no new term, no symbol, on the smallest real case where possible ("Now imagine two disks fail."). A formula never opens a section. |
| C2 | **The idea in plain words** | One or two sentences with no symbols and no code, that a student could repeat to a friend. In a `:::keyidea` when it is the thing to remember. |
| C3 | **A small concrete case** | The idea working on real numbers or a picture: the smallest case that still shows it, with the slide's own numbers when it has them. A Markdown table counts as a picture. |
| C4 | **The mechanism, step by step** | How it works, in order. Each step says what happens and why it can happen now. A procedure goes in one `:::steps` card; code gets the walkthrough below. |
| C5 | **Think of it like this** | One or two lines of analogy that map correctly onto the mechanism. Not C2 in other words. If the analogy breaks somewhere, say where. |
| C6 | **The formal statement** | The definition, formula, general rule or slide wording, placed last, with every symbol tied to the example ("here N = 4"). One place: a sentence in the flow or one closing box, never both. |
| C7 | **Common confusion** | One to three real mistakes in a `:::pitfall`, each told from the mistake's side: the wrong move, why it tempts, and a case in which it changes the result. |

- **Every heading opens with a plain sentence about the topic.** The first block under any `##` or `###` heading is a paragraph in everyday words: the problem this part meets, or what is different here. Never a formula, a table, a list or a directive, and never a sentence about the document ("Now let us trace the example step by step").
- **A small case is not a worked example.** A small case (C1, C3) has one decision and a handful of operations. It is told in running sentences with every operation written, and needs no labels. Anything with a table of inputs, several decisions or repeated steps is a worked example (section 4).

### Where each block sits

Every block sits where the reader first needs it: nothing before its need, nothing after its use.

| Block | Its place |
| :- | :- |
| A definition | Before the first use of the word, wherever that is: a box, a figure note, a steps card, a table header. |
| A rule that several variants share | Before the variants. |
| A helper rule (how to compare two vectors) | Just before the first step that uses it. |
| A slide correction, or a note about the slide's notation | Directly after the block that first shows the thing. Never before the thing is introduced, never saved for a later box. |
| A figure | Where the thing it draws is built or first read (section 9). |
| A pitfall | Right after the example in which the mistake could be made, once the reader has seen the case it speaks of. |
| A question | After every method it uses has been taught. |
| Extra working (a count, an extension) | Before **Check.** Nothing follows **Answer.** |

### Steps cards

A `:::steps` card holds a procedure the student will run by hand in the exam.

1. **The numbers are a real sequence.** A reader who does step 1, then 2, then 3, each once per round, has run the procedure.
2. **Alternatives are branches inside one step**, as sub-bullets with the case named ("*Without preemption:* ...", "*With preemption:* ..."). Two numbered steps of which only one is ever done are a mistake.
3. **A loop says where it goes back to and when it stops.**
4. **Every word and symbol in the card is defined above the card.**
5. **The smallest case, run in numbers, comes before the card.** The card is the general form of something the reader has seen once.
6. **The card covers every case its inputs allow, ties included.** When the slide gives no rule for a case, state a convention and say that it is one ("any process that fits may go next; these notes take the lowest number").
7. **Every branch and exit of the card fires with numbers somewhere in the section** (section 5).

### Code: the line-by-line walkthrough

Code is a procedure. When the slide's content is code, C4 is a walkthrough in these parts.

1. **What the code is for**, in one sentence, and its state: each variable, what it counts, its starting value.
2. **The code, once**, in a fenced block, in the slide's form or with one sentence on what you changed. Each line that matters gets a label, which means that line and nothing else in the section. Comments do not say what the table below says.
3. **Frame lines in one sentence.** Declarations, loop headers and braces get no table row.
4. **One table row for each line that decides something:**

| Line | What it does | Why it is there | What goes wrong without it |
| :- | :- | :- | :- |
| The label and the code. | The effect on the state, with its arithmetic: "subtracts 1 from `e`; the caller blocks below 0". | The need it meets: "there must be a free slot before we write". | The failure, with the state that makes it happen: "the buffer is empty, so `out` equals `in`, and the consumer reads a slot nobody has written". |

   Each cell says something its neighbours do not. A column that would restate another in every row is left out.

5. **A routine that mirrors the first.** Say once which line mirrors which. Its rows then give only what differs.
6. **Run it.** After the table comes a trace (section 4) on the smallest state that makes every branch of the code fire: every loop test both ways, every wrap.
7. **Order claims are traced or dropped.** "Line A must come before line B" is shown by running the swapped order until it fails. If it does not fail, say that.
8. **The fix is shown.** When the notes say "wrap these two lines in a lock", the wrapped lines appear once as code.

## 4. Recipe N: every numerical and worked example

Every worked example, wherever it appears, has these parts in this order. The bold labels are written exactly as shown, because the checker looks for them.

| # | Part | What it is |
| :- | :- | :- |
| N1 | **Given.** | Every input, complete, in a table or list, with names and units. The reader never has to look at the slide to find a number. Rows and columns get names, so every value can be pointed at ("Row 2 of $D_1$"). |
| N2 | **Find.** | What is to be produced, in one clause. It names the result, not the way to it. |
| N3 | **Method.** | The rule in one line of words, then the formula if there is one, with each symbol named. |
| N4 | **Working** | Numbered steps, a grid, a trace table, or a trace followed by steps. |
| N5 | **Collect** | When a group of steps ends, its results are gathered once, in one form: a vector, a column or a table ($P = [9, 5, 8, 7]$). |
| N6 | **Check.** | A test of the result by a route the working did not take. It tests; it adds no new result. |
| N7 | **Answer.** | The final answer in bold with units, in a sentence that answers the question asked. If the example was there to show something, one more line says what. |

**Where the labels go.** In a `:::example` or `:::solution`, all inside the block. In the main flow, N1 to N3 may be the paragraphs just before a `:::steps` card; the collected result and **Check.** follow the card, and **Answer.** is written only when the answer is more than the collected result.

**A result appears at most three times:** where it is computed, in one collection, and in the Answer. No second collection, and no "Result:" line that the Answer then repeats.

### Rules for a step line

1. **One equation chain per line or per grid cell, one result per line.** The result is the only bold number on the line. A grid cell with one substituted equation is one item, so the grid form meets a brief that asks for "one equation per process". The rule holds under **Check.** too: a check with several sums is a list, one sum per line.
2. **Every arithmetic operation is written.** Each `=` does one kind of operation. A sum and a division are two hops: $(0 + 24 + 27)/3 = 51/3 = 17$. So is a subtraction from a total: $12 - (2 + 2 + 7) = 12 - 11 = 1$. A line quoted from the slide follows the same rule.
3. **Numbers are substituted in view**, in the order of the Given table.
4. **Each number has a visible source:** Given, or an earlier step. When the source is not the line just above, name it ("from step 2", "Row 0 of $D_1$"). A number in a prose sentence follows the same rule: "$2 < 7$" needs its $8 - 1 = 7$, and a count such as "16 safe sequences" is derived on the page or left out.
5. **Each line carries a label and, where the reason changes, the reason.** The label says which item this is ("Row 0", "Blue diagonal"). A rule that all lines share is stated once, in the lead sentence. A line that is possible only because of an earlier one says so ("Step 1 filled $D_1$, so Row 0 has one hole left").
6. **Repeated work is written every time.** Four rows mean four equations. Never "similarly", "the rest follow", "splits the same way", or an arrow chain such as $(3,3,2) \to (5,3,2) \to (7,4,3)$ in place of steps.
7. **Decisions show the candidates.** List every candidate with its value, and say why the winner wins and why each loser loses. When the choice is free, say whose choice it is ("following Slide 27", "by our convention").
8. **A vector operation is three hops:** the two vectors, the operation written for each component, the result. The result vector is the one bold result of the line.

Rules 7 and 8 together, on one pass of a safety check (Work is the free pool, Need is what a process may still ask for):

> 1. **Pass 1, Work $= (0, 1, 1)$.** Test every unfinished process:
>    - $P_1$ needs $(2, 2, 2)$: fails, because $2 > 0$ for $R_1$.
>    - $P_2$ needs $(0, 0, 1)$: fits, because $0 \le 0$, $0 \le 1$ and $1 \le 1$.
>    - $P_3$ needs $(1, 0, 3)$: fails, because $1 > 0$ for $R_1$.
>    - $P_4$ needs $(4, 2, 0)$: fails, because $4 > 0$ for $R_1$.
>    - Only $P_2$ fits, so $P_2$ runs and gives back its $(6, 1, 2)$: Work $= (0, 1, 1) + (6, 1, 2) = (0 + 6,\ 1 + 1,\ 1 + 2) = \mathbf{(6, 2, 3)}$.

A candidate that fits shows every component. A candidate that fails names one failing component, because one is enough.

### The grid form

When two or more quantities are computed for every row of Given, each by a one-operation rule whose numbers sit in the same row, put the arithmetic in the cells. The table is then the working and the collection at once, so no vector and no summary table follows it.

> | Process | $AT$ | $BT$ | $CT$ | $TAT = CT - AT$ | $WT = TAT - BT$ |
> | :- | :-: | :-: | :-: | :-: | :-: |
> | $P_1$ | $0$ | $7$ | $7$ | $7 - 0 = 7$ | $7 - 7 = 0$ |
> | $P_2$ | $2$ | $4$ | $12$ | $12 - 2 = 10$ | $10 - 4 = 6$ |
> | $P_3$ | $4$ | $1$ | $8$ | $8 - 4 = 4$ | $4 - 1 = 3$ |
> | $P_4$ | $5$ | $4$ | $16$ | $16 - 5 = 11$ | $11 - 4 = 7$ |
>
> 1. **Average waiting time:** $(0 + 6 + 3 + 7)/4 = 16/4 = \mathbf{4.00}$.

Every computed column states its rule in the header, and every one of its cells shows the operation. Use numbered lines when a chain has two or more hops, when the numbers come from different places, or when the reason changes from line to line. A table of bare results is never working.

### Traces

A **trace** (state changing over time: a ready queue, a semaphore, a buffer) is Recipe N with a table as its working.

- **Given.** The starting state. If the order of events is the example's choice and not a rule, say so.
- **Method.** The rules that can fire, as a short list, each with its arithmetic.
- **Two narrated rows.** The first two rows are told in a sentence each, so the reader learns how to read a row. In the text, do this once for each table shape; a later table of the same shape narrates only a row where a rule fires for the first time. **A worked solution stands alone, so its trace table narrates its own first two rows**, whatever the text did.
- **The table.** One row per event. Columns: the event, every state variable after the event, and **Why** last: the rule that fired, with its arithmetic.
- **It runs to a resting point.** A process that was woken finishes the operation it was blocked in.

**Trace, then numbers.** When a trace produces something that is then measured (a Gantt chart, then waiting times), the two are one worked example with two phases. The second phase reads from the collected result of the first (the timeline) and is numbered steps or a grid.

### Checks

**The fail test.** Before writing a check, name one mistake in the working that would make it fail: a wrong pick, a wrong subtraction, a block put in the wrong place. If you cannot name one, it is not a check.

Checks, strongest first:

1. **Another method** for the same value (each waiting time read off the timeline as start minus arrival, when the steps used turnaround minus burst).
2. **A total or invariant the working did not use**, tested at a row where something blocked or failed.
3. **A known value** (the slide's printed answer, the original grid).
4. **Putting results back into their equations.** It catches only a slip in arithmetic. Use it when nothing above exists.

These fail the test: a step's own formula run backwards (total turnaround minus total burst); the last row read back; a step said again; a total that stays right when the picks are wrong (the bursts add up to the last completion time).

**One check per phase.** A one-phase example has one check; a second one is a repeat. A two-phase example has one check for each phase, each passing the fail test: one for the trace, one for the numbers. They stand under one **Check.** label, one named line per phase ("Timeline: ...", "Waiting times: ...").

## 5. Recipe Q: questions and solutions

A question tests whether the student can now do it alone. Its solution teaches it again from zero, for the student who could not, on new inputs and along a new path.

### The question

- It is self-contained: all data is in the question, or in a figure or table it names.
- It says exactly what to produce, and asks for the whole method. Never "the first four steps".
- Parts are lettered once: "(a)", "(b)". Never "1. (a)", and no "(1), (2), (3)" inside a part. Each part is one or two sentences with its own job; a long set-up goes before the parts.
- It comes after every method it uses.
- Its title, and the text or widget line near it, do not give away the result ("for an unsafe refusal").
- **It takes a new path**, planned in the two tables below.

### The path rule and its two tables

A question that reruns a worked path teaches nothing new: the student practises a route they have already watched, and the branch the exam may ask about stays unpractised. So plan the paths before writing the questions, in two tables that you hand in (section 12). Section 11 ends with both filled in for the model.

**Table 1: branches.** One row for every branch and exit of each procedure: each place in a steps card where something is chosen ("a new arrival ties the running process: no preemption"), each test in a piece of code, each way the procedure can end.

| Id | Branch or exit | Worked example that fires it | Question that fires it |
| :- | :- | :- | :- |

**Table 2: paths.** One row for each worked example, each small case that runs the procedure, and each question, in page order. A path is the list of branch ids in the order they fire ("B2, B3, B3, B5"). A conceptual question has no path; its row names the argument it asks for.

| Block | Path, or the argument asked for | What is new against every row above |
| :- | :- | :- |

The rules the tables enforce:

1. **No branch is left unfired.** No row of table 1 has both cells empty.
2. **Each question fires a branch that no worked example fired**, until table 1 has none left. After that, it fires branches in an order or a combination that no row above has.
3. **No two rows of table 2 have the same path.** New values, new names or a bigger size are not a new path. Going from $n = 2$ to $n = 3$, or from dollars to GPU cards, while the same branches fire in the same order, is the same row twice.
4. **One branch, one drill.** A branch that the text and one question have fired is not the main point of another question.
5. **No working is copied.** No table row or run of steps in a solution matches one in the text (the checker's Q3).
6. **A conceptual question asks for an argument the text has not made**, and its solution uses a case with numbers the notes have not used. An argument from the text with other numbers is the text again.
7. **A table that follows a worked example's order is a rerun only when the question as a whole takes no new path.** When the question does take a new path, the table may stay, but check it against the places where repeats hide (section 8).

Ways to change the path: a tie; an idle gap; the other side of a swap; a refusal at each gate in turn; a stall after some progress; a different pair of failed disks.

**Practice sheet problems.** A problem from a sheet the plan assigns keeps its data and what it asks; its question starts "From <sheet label>, Question k." (checker CP3) and its solution is written from zero, a printed answer serving only as the value of the **Check.** Sheet problems go first in table 2. They are the course's own questions and never count as replays; the path rule applies to the worked examples and to the questions you add around them.

### The solution

Every solution takes one of two forms, or the lettered combination of them. The labels are written exactly as shown.

**A worked solution** is Recipe N in full, at the depth of the worked example in the notes. It stands alone: its Given holds every number its working and its check use, its one Method line states its rule, and its trace table narrates its first two rows. It never refers back for the working ("as in the example above").

**A conceptual solution** ("why", "compare", "what goes wrong") has these parts:

1. **Answer.** The answer in one or two sentences, first.
2. **Why.** The reasoning as a numbered chain. Each link is a claim and its reason. At least one link uses a concrete case with numbers.
3. **Common wrong answer.** The answer a student is likely to give, and exactly why it is wrong. When the question quotes a classmate, that sentence is the wrong answer. It is not a link of the chain said again.
4. A table only when the question asks for a comparison: placed last, every cell backed by the chain above it.

**A lettered solution** covers a question with several parts. Recipe N is the outer frame:

```
**Given.**   the shared inputs, once
**Find.**    (a) ... (b) ... (c) ...
**Method.**  the rule all parts share, in one line
**(a) Name of the part.**  one-line rule of this part, its working, its collected result
**(b) Name of the part.**  the same
**(c) Name of the part.**  for a "why" part: the claim in one sentence,
                           then **Why.** as a numbered chain, then **Common wrong answer.**
**Check.**   one test per worked part, by letter, one line each
**Answer.**  one or two short sentences per letter
```

When the parts have different inputs, each part is a full Recipe N of its own.

**Why, not only what.** Every solution step shows the operation and the reason it is the right operation now. "Row 1: $5 - 4 = 1$" is what. "Row 1 has one hole left, so its row sum gives it: $5 - (1 + 2 + 1) = 5 - 4 = 1$" is why and what.

## 6. Recipe S: how source points are covered

Every point on every slide appears in the notes and is explained. **Source point** is the general word: a point of a slide, or of a page of a document the course plan gives the part with a coverage duty (instructor notes, keys such as `N3-4`). Everything this standard says of slide points holds for every source point.

1. **List the slide points first:** every bullet, label, number, picture element and footnote. Classify each (section 2).
2. **Each point lands in a recipe part.** It never stands alone as a bullet copied into the notes.
3. **The add-one rule.** Wherever a slide point appears, the notes add at least one of these, and for a Concept or Procedure at least two: a **reason** (because), a **consequence** (so), an **instance** with real values (for example), a **contrast** (unlike). A sentence that could be made from the slide bullet by reordering words or swapping synonyms is a restatement and does not count.
4. **Plain words first, slide words after.** Say the point in everyday words, then give the slide's term in bold. This holds inside list items too. A slide phrase of more than about five words gets a sentence of its own: "The slide writes: **Each process must a priori claim maximum use**."
5. **Keep the slide's strength.** When the slide says may, can, might, usually, often, some, typically or about, the notes say it at the same strength. "**May be implemented** as three instructions" never becomes "the compiler turns it into three instructions". A dropped hedge is a wrong fact (section 10).
6. **Slide lists stay lists only with their reasons.** Each item is "claim, because or so, number or instance".
7. **Picture-only slides are told as steps:** what the picture shows, where to look first, what changed since the previous slide. A sequence of picture slides becomes a worked example with one step per slide and a link to each.
8. **Notation that differs from the slide is mapped once**, and the slide's own token appears at least once (section 7, the names table).
9. **Errata.** The slide's version, the correction, and why, directly after the content it corrects.
10. **Additions are labelled.** A point from the textbook or from outside the course's sources (a cost formula, a count, a textbook rule) stays only if it passes the delete test, and one clause says that it is an addition. A point from the unit's instructor notes is a source point, not an addition.

| | Text |
| :- | :- |
| Slide | "Each process must a priori claim maximum use." |
| Standard | "Before it starts, every process tells the system the largest number of each resource it could ever hold at once. The slide writes: **Each process must a priori claim maximum use**. *A priori* means in advance. The system needs this number because it decides each request by asking: if I grant this and everyone later asks for their maximum, can all of them still finish? For example, $P_1$ declares at most 3 printers, so it may never hold 4." |

### Slide markers

A `{slides:...}` marker sits where that slide's content starts. The app's slide panel follows the reader marker by marker, so each marker switches the panel when the reader reaches that slide's content.

- **A heading starts the slide's content:** the marker goes on the heading line, before the id. `### Worked Example {slides:L4-23} {#p4-example}`
- **The content starts in the middle of a part:** the marker stands alone on the line before the paragraph or block that starts it.
- **Never merge the markers of separate slides into one range on a heading.** `{slides:L5-53..55}` on a heading holds one slide beside three slides' worth of text. Give the heading the first slide, and give each later slide its own marker where its content starts.
- **A range is right in one case only:** a single block walks several slides and cannot be split, such as a steps card with one step per slide. A marker works only between top-level blocks, never inside a card or a list. So the range stands alone on the line before that block, and each step links to its slide (`[Slide 51](#slide:L9-51)`).

## 7. Sentences and names

### The sentence guide

It holds for every sentence the student reads: question parts, box bullets, Answer lines, table cells and figure notes included. Long sentences hide there most often.

1. **One idea per sentence.** A reason, a condition or an example may share the sentence with its claim. A second claim starts a new sentence.
2. **About 25 words is the soft target.** Count when a sentence has two commas, a semicolon, a bracket or an "and" that joins two clauses. Over the target, split it at the join. A step line with its equation chain may run longer.
3. **Split noun stacks.** A noun stack is a row of nouns used as one name ("full-buffer blocking"), or a list of things with no verbs. Give each thing a subject and a verb.
4. **Common words before technical ones.** Say what happens in everyday words, then give the term. Write "uses", "needs", "so", "about", "lets", "start", "end", not "utilizes", "necessitates", "thereby", "approximately", "enables", "commence", "terminate". An uncommon word that carries meaning ("stale", "staggered", "bracketing", "invariant") is swapped for a common one or explained in two words at first use. No "ingenious", "elegant", "crucial", "fatal".
5. **A condition gets its own clause or sentence, never a bracket.** At most one short prose bracket per sentence. Math notation, code, a symbol at its definition ("arrival time ($AT$)"), a link and a part letter are not prose brackets.
6. **Talk to the reader:** "you", "we", present tense, active voice. Friendly phrases are welcome where they mark a turn: "Now imagine two disks fail." "Think of it like this:" "So our P column becomes:" "Here is the trick." A light remark such as "Easy, right?" fits about once per subsection, after something that really was easy.
7. **Exact where it matters.** Numbers are exact, conditions are stated in full ("strictly less than"), units are written. Bold is for a term at its definition, a step label and a final result.
8. **Dashes.** No em dash, no en dash, and no double hyphen in prose. Code is exempt (`counter--`). When the slide's own token is a double hyphen, show it once in code so the student can match it.

Two splits, on sentences from real drafts:

| Before | After | The move |
| :- | :- | :- |
| "Even though SRTF minimizes average waiting time (and SPN does so when all jobs arrive together), real operating systems cannot run either algorithm in its pure form for two reasons." | "Real systems do not use SJF or SRTF exactly as described. There are two reasons." | One idea per sentence. The bracket repeated an earlier point, and "cannot" said too much. |
| "The trace runs through full-buffer blocking, Consumer wakeup, and Producer finishing item 3." | "The trace shows three things. The buffer fills, so the producer blocks. The consumer wakes it. The producer then finishes item 3." | A noun stack becomes clauses with verbs. |

### One name, one meaning: the names table

A letter, a label, a short form or a state name means one thing in a section, and one thing has one name. Fill in this table while you write and hand it in (section 12).

| Name | Its one meaning in this section | Defined at | First used at | The slide's token, if different |
| :- | :- | :- | :- | :- |
| $k$ | number of instances of a resource | line 38 | line 38 | |
| Claim | the largest number a process may ever hold | line 128 | line 130 | "Claim Matrix"; Max on Slide 23 |

1. **No name has two rows.** If $k$ is a count, it is not also an index. If `P1` is a line of code, it is not also a process. If $P_1(7)$ means "burst 7", it does not later mean "remaining time 7". Rename one of the two; a full word (Claim, Request) is better than a second single letter.
2. **No thing has two names.** "Gantt chart", "Gantt timeline" and "timeline" are two names too many. So are "OS" and "kernel", or "In CS" and "Holds `s`" for the same state in two tables.
3. **"Defined at" is never after "First used at"**, wherever the first use is: a box, a table cell, a steps card, a figure note, a figure title.
4. **A letter that the slides themselves reuse** gets one sentence that says so, at its second meaning.
5. **Names in a drawing count.** A label in a figure that the text does not use (`R_i` for a request) is mapped once, or the drawing is listed for a fix.

### Definitions at first use

The definition comes in the same sentence or the next, in plain words.

- **Short forms and symbols.** A short form is spelled out once ("Shortest Remaining Time First (SRTF)"). A symbol is named before it appears in an equation ("$q$, the time quantum"). A maths sign the reader may not know is written out: $3 \times 2 \times 1 = 6$, not $3! = 6$.
- **Terms from other chapters.** An earlier term gets a link and a reminder of about five words. A later term gets one sentence that says enough to follow the present point, with a link.

## 8. Economy: every sentence works, and every idea is told once

The student's two complaints are one rule. Explain every step, and say nothing twice.

### Scaffolding stays, useless prose goes

"Reduce the prose" means: remove **useless prose**, keep every sentence of **explanation scaffolding**. The two are told apart by what a sentence does for the reader, never by how it sounds.

A sentence is **scaffolding** when deleting it costs the first-time reader at least one of these: **a fact** they need; **a reason** (why a rule holds, why this step comes now); **a picture** (an example, a number, an analogy that maps correctly); **their place** (which case we are in, what changed); **a checkpoint** (a collected result, a check).

A sentence is **useless prose** when deleting it costs none of the five. In practice it is one of: praise for the idea, a second wording that is no simpler than the first, an announcement of a block that has its own title, a remark about the document, a pointer forward or back, background that no slide or exam needs, a stack of qualifiers.

| Kind | Example | What to do |
| :- | :- | :- |
| Useless | "Here is the exact method to build any schedule by hand." (above a steps card with that title) "We return to that limit later in this section." "(Row 1 of the table below)" | Cut. |
| Scaffolding | "Now imagine two disks fail, $D_0$ and $D_1$. Row 0 reads $? + ? + 2 + 3 = 9$, so the two missing numbers add up to 4. That could be $3 + 1$, or $2 + 2$, or $1 + 3$." | Keep. "Every row misses 2 blocks, so $P$ cannot solve any row" states the conclusion only. |
| Scaffolding | "So the $P$ column, read from top to bottom, is $P = [9, 5, 8, 7]$." | Keep. It is a checkpoint. |

### One home, five views

An **idea** is anything the reader could be asked for: a rule, a reason, a definition, a worked case with its numbers, a result. Its **home** is the one place where it is told in full, with its reason and its numbers.

A **view** is the same idea in a new form. There are five, and an idea gets each at most once.

| View | The form | Where it lives |
| :- | :- | :- |
| **Plain** | Everyday words or a picture, no symbols | C2, C5 |
| **Shown** | Working on one concrete case, with numbers | C3, C4, a worked example |
| **Formal** | The general rule, the formula, or the slide's wording | C6 |
| **Mistake** | From the wrong side: the wrong move, why it tempts, what it costs | C7 |
| **Practice** | The reader applies it to inputs and a path the notes have not used | A question |

A **reference** is every other mention. It is at most one clause, it names the idea, it gives no reason and it reruns no numbers: "By the tie rule, $P_2$ keeps the CPU." References are free.

A **repeat** is a second telling in a form already used. The test: could this passage have been made from an earlier one by swapping synonyms, by reordering, by changing the names, or by changing nothing? Then it is a repeat, whatever box or label it sits under.

### Where repeats hide

Repeats hide most often in these places. Look in each one (section 12, step 3).

- **The closing box.** A bullet that is already a sentence in the flow. Keep only general-form statements the flow has not given in that form. A box with no bullet left is not written.
- **A pitfall box.** A rule stated again, or the idea box turned round. Keep mistakes only.
- **After a table or a list of steps.** A "Result:" or "milestones" line, then the Check, then the Answer. Three appearances at most.
- **A mirror routine.** The consumer's rows are the producer's rows with the names swapped. Say once which mirrors which, then give only what differs.
- **A second table of the same case.** Its first rows are an earlier table again. Print only the rows that differ.
- **The end of a conceptual solution.** A table that says the Answer again.
- **A second small case** that is the first in new clothes: the banker and Bob, then GPU cards with the same request and the same numbers left. Keep one, and run the later rule on it by name.
- **Two questions that drill the same branch.**
- **A count or an aside** shown twice with a number (6 orders, then 16). Once, or not at all.
- **Code comments** that say what the line table says.
- **Around a widget.** The try-line in prose and again in the block (section 9).
- **Method lines** of three sentences that say what the next headings say. One line: the rule, not the plan.
- **A phrase that comes back:** "the exact mirror image", "Notice the symmetry", "their symmetry stands out". Keep the first.

**Not a repeat, so never cut for this reason:** repeated work written every time (four rows, four equations); the Given table of a block that must stand alone; the one Method line of a solution; a result in its step, its one collection and the Answer; the two narrated rows of a table shape in the text, and of each worked solution's trace table; one check per phase of a two-phase example; a reference; a figure note that ties a fact to a place in the picture.

### Thin spots: shown or dropped

The delete test has two sides. Space freed by a cut goes to what is still missing. Two kinds of gap are the most common:

- **A count, or a "can still", "would", "wrongly", with no working.** Show it with one chain of working, or drop the sentence.
- **An exit that is named and never followed** ("the request must wait", "the OS tests it again later"). Say with numbers what happens next.

### Quick Revision, chapter openers and term cards

- **A Quick Revision section** (`CONTENT_FORMAT.md` section 9) is recall, not teaching. Every cloze and item is a fact its chapter taught, with nothing new; every answer and number in it is right; every link lands on the section that teaches the point. A wrong fact in a recap teaches the wrong thing just before the exam: recompute its numbers as you recompute the chapter's.
- **A chapter opener** is read with the first section after it, and **a term card** with the section that defines the term. Their wording follows that section exactly: a definition in a term card that differs from the text, or says more than it, is a wrong fact.

## 9. Figures and widgets

A figure and the text beside it explain together. Neither points at the other for the missing part.

**Placing a figure.** A figure sits where the thing it draws is built or first read from, and before the first line that reads a value off it. A chart that the working builds comes where it is complete, before anything is measured on it. One sentence directly before the figure says what it is for ("{{fig:id}} shows the same grid with each diagonal in its own colour"). No other text names a figure or a table the reader has not reached yet. When the figure belongs inside a worked example, write that example in the flow.

**Keeping a figure beside the text** (`{pin:id}`, `CONTENT_FORMAT.md` section 8.8). The page can hold a figure in the side panel while the reader goes through the passage that reads it, so the reader does not scroll back to find it. Mark a passage this way when the reader has to look at the figure again and again while reading it:

- a numerical, a trace or a walkthrough worked against one figure, where each step reads a path, a state or a value off it;
- several paragraphs, or a question with its solution, that keep naming parts of one figure after it has scrolled away;
- a later section that reads an earlier figure again. Its first paragraph names the figure with `{{fig:id}}` and says what to look at this time.

Do not pin a figure that the text reads once and leaves, a passage that fits on one screen together with its figure, or a figure only because it looks important. The pin replaces nothing: the figure still sits where it is built or first read, with its sentence before it and its note after it, and the passage reads exactly as it would without the pin, because a reader on paper, on a phone or with the feature switched off sees only the inline figure. A passage keeps one figure beside it; when it needs two, pin the one its steps read from and link the other. End the pin where the text stops reading the figure: at the next heading, or with a lone `{pin:none}`.

The test: cover the pinned figure and read the passage. If you never wanted to look across, remove the marker.

**Graphs** (`:::graph`, `CONTENT_FORMAT.md` section 7.10). A graph plots numbers: a curve of a rule, values read from a chart, bars. The reader can read any value off it, move a slider and switch a line off. Draw one only when all of these hold.

1. It shows how one quantity changes as another runs through a range (five or more positions that matter), or how a few series compare across the same positions. A few separate numbers are not a range.
2. The shape has a feature that your text names and reasons from: a ceiling, a lowest point, a crossover, a bend, a gap that widens.
3. Nothing simpler shows that feature. Open the graph's own data table and cover the plot: if the passage teaches the same, write the table or the sentence and drop the graph.
4. The sentence before it says what it is for, and its note gives one value to find or one slider to move and what to watch.

A slider needs one more reason: the effect of that number is the lesson, and your text says what changes when it changes. A slider added because the formula has a letter in it is decoration.

Do not draw a graph for one number, for two or three values (write the sentence or a small table), for numbers that feed a calculation (they go in **Given**), for a straight line (say the proportion), for a structure or a sequence (that is a diagram), for a calculation the reader should try with other inputs (that is a widget), or because a section has no picture. No part needs a graph, there is no target, and a graph of your own (`"from": "own"`) never counts toward the figures of a part.

A chart on a slide is source content and is covered. Redraw it as a graph with `"from"` naming the slide, the values read from the slide, and a caption that says so, whenever it fits the limits (five series, or six steps of one ordered family; 40 points a series). When it has more lines or points, draw it in TikZ.

Write the `why` field first: one sentence saying what the reader sees in the graph that your text cannot show. If the sentence would fit under any graph ("helps to understand the trend"), you do not have a reason yet, and the graph goes. Nobody else reviews your graphs: the `why`, the checker's rules G1 to G17 and your own answer in the hand-in are the whole gate.

| Warranted | Not warranted |
| :- | :- |
| Amdahl's law: speedup against the improvement factor with a slider for the affected fraction. The worked examples give single values; the curve shows the ceiling $1 / (1 - f)$ the text reasons from, and moving $f$ moves it. | Three bars for three execution times (8.00, 8.04 and 2.365 ns): no range, no shape; the table above already holds the values and the ratio. |
| Miss rate against block size for five cache sizes, redrawn from the slide's chart: each line falls and rises again, steeply for a small cache. The note asks for the block size where the 8 KB line is lowest. | An instruction mix as bars (23, 13, 19, 2 and 43 percent): the reader multiplies and adds these, never compares them. They go in **Given**. |
| The share of time spent in stalls against the miss penalty for two base CPIs: the share climbs and flattens, and halving the CPI lands on the same share as doubling the clock. | CPU time against CPI with everything else fixed: a straight line through zero. "Proportional to" says all of it. |

The figure note of a graph has the same three parts. It names each line by its label ("the 1 KB line"), and may add the hue after it. Its thing to find is a value the reader can check with the cursor, and for a graph with a slider, one move to make and what to watch ("raise $f$ to 0.95 and watch the limit leave the frame"; a link `#fig:id?f=0.95` lets the reader do it in one press). The numbers on a graph are computed by the page from your rule; recompute every value your text reads off it, as for any number (`graph-checks.ts --table <id>` prints the table the page shows).

**The figure note** (`:::explain`) has three parts and no word limit.

1. **What it shows**, in one sentence.
2. **How to read it**: where to look first and what to follow, in the names the text uses. Every mark that carries meaning (a bold number in a bar, a corner letter) is explained.
3. **One thing to find yourself**: a value, a step, or a named state or feature from the text that the reader can locate in the picture ("follow the grey cells: 3, 1, 1, 2; their sum, 7, is the grey entry of $DP$"; "find the arrow that leaves Running when the time slice ends"). A figure with numbers gets a value; a drawing of a process, an argument or a classification may have none, and then the named state, step or feature is the thing to find.

A note may repeat a fact from the text when it ties that fact to a place in the picture. It uses only words the text above it has defined. Write it from the drawing itself; if you could not see the drawing, say so in your hand-in.

**Walking a diagram with the steps.**

- **Each step that changes the state says where to see it**: a numbered badge in the figure, a link to the slide that shows that state, or a row of a state table.
- **Long traces show the state as it changes:** with more than about four changes, one panel per phase or a state table with one row per step.
- **A grid on the slide is also a Markdown table in Given**, with row and column names, even when a diagram shows it.
- **Ask for the diagram the explanation needs:** list it for the diagram maker in one line.

**Widgets.** A widget gets one line that says what to try and what to watch ("Replay the eight steps; before each one, name the diagonal or row it will use"). **That line lives inside the `:::widget` block and nowhere else.** No sentence above the block says it again, no generic caption follows it, and it does not give away the result of a question.

## 10. Claims: backed, or given their condition

A section with every number right still teaches something false when three or four short sentences say more than the page shows: the student learns the overclaim as a rule and uses it where it fails. A claim that holds only under a condition the sentence leaves out is a wrong fact, and so is a slide statement whose hedge the notes dropped. Numbers get recomputed. Strong sentences get this check.

**The strong words.** all, every, each, any, no, none, never, always, only, whenever, forever, cannot, must, guaranteed, and every superlative (smallest, largest, shortest, best, worst, minimum, maximum, optimal). Add every count ("two reasons", "three mistakes"), every state word in an Answer (ready, blocked, safe, full), and every bullet of an idea box or a pitfall box.

**The rule.** Every sentence with a strong word leaves the check in one of four ways:

1. **Backed.** You can point at the row, the table or the written chain of working in this section that shows it, and that backing covers every case the sentence speaks about. Keep it.
2. **Given its condition.** It holds only in some cases, so the sentence says which ("when all jobs arrive together", "with one producer and one consumer").
3. **Cut down to what the page shows.** "In this trace", "here", "in the two orders we ran".
4. **Cut.** Nothing on the page backs it, and the section does not need it.

**How to test one sentence.**

- **Go to the extremes first.** For "smallest", try the next smaller case ($n = 1$). For "whenever", look for a case where the condition is true and the result does not follow: let the other process move first. For "never" and "only", go to the row where something blocks, fails, ties or goes below zero.
- **Hold it against the slide.** If the slide hedges (section 6, point 5), the notes hedge at the same strength.
- **Hold it against the section's other sentences**, above all an exception the section itself states later.
- **Hold each Answer against the last row of its table**, word by word, and each figure note against its drawing.
- **Count the counts.** "Two new tie rules" means two rules, both new.
- **"Cannot" is not "does not".** A drawback is not an impossibility.
- **Read it two ways.** A sentence with two natural readings, one true and one false, is rewritten so that only the true reading is left.

The check on sentences from real drafts:

| Claim as written | What the page or the slide says | Repair |
| :- | :- | :- |
| "A 2-slot buffer is the smallest capacity that fills up, blocks a fast producer and wakes it again." | Run the section's own rules with 1 slot: it fills, blocks and wakes too. | Cut down: "A 2-slot buffer fills after two inserts, so the third insert shows the producer blocking." |
| "Swapping the two waits causes deadlock whenever the buffer is full." | Let the consumer move first on a full buffer: no deadlock. | Condition: "whenever the producer takes the lock while the buffer is full". |
| "The compiler turns each update into three register instructions." | The slide: "**may be** implemented in machine language as". | Keep the hedge: "On many machines the compiler turns each update into three instructions. The slide says **may be implemented**." |
| Answer: "Both processes are Ready." | The last row of the trace: one of them is Running. | "Neither process is blocked." |

**The claim table.** Hand in one row for each strong sentence that states a general rule, and for each sentence you changed (section 12):

| Line | The sentence, with its strong word | Backed by (row, table, chain), or the condition now written, or "cut" |
| :- | :- | :- |

## 11. Model answer: the RAID-DP section in this standard

This is the section the student could not follow, rewritten. Slides: L9 slides 49 to 58. Ids of the existing notes are kept. The grid values were checked against slide 49 and slides 51 to 58, and a script recomputed every equation, total and hole count.

````markdown
## RAID-DP: Row Parity Plus Diagonal Parity {slides:L9-49} {#raid-dp}

[RAID 5](#raid-5) stores one extra value for each row, the parity, so it can rebuild one failed disk. Rebuilding a large disk takes hours. If a second disk fails during those hours, the data is lost. [RAID 6](#raid-6) survives two failures by adding a second parity $Q$, but $Q$ needs harder maths. **RAID-DP** (RAID Double Parity) survives two failed disks using only the simple parity you already know.

### Why One Parity Disk Is Not Enough {#p3-raiddp-why}

Imagine four disks that hold data, called $D_0$ to $D_3$, with one number per row on each disk. A fifth disk, $P$, stores the sum of each row. Here is the first row of the lecture's example:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ |
| :- | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | $2$ | $3$ | $9$ |

Now imagine one disk fails, say $D_0$. The row reads $? + 1 + 2 + 3 = 9$. The three numbers we still have add up to $1 + 2 + 3 = 6$, so the missing one is $9 - 6 = 3$. One missing number, one sum: solved.

Now imagine two disks fail, $D_0$ and $D_1$. The row reads $? + ? + 2 + 3 = 9$. The two numbers we still have add up to $2 + 3 = 5$, so the two missing numbers together are $9 - 5 = 4$. That could be $3 + 1$, or $2 + 2$, or $1 + 3$. We cannot tell which.

:::keyidea The idea behind RAID-DP
One sum can find one missing number. To find two missing numbers we need a second sum that groups the same numbers in a different way.
:::

### The Six Columns on the Slide {#p3-raiddp-layout-sec}

[Slide 49](#slide:L9-49) shows six disks side by side: four for data and two for parity.

| Column | What it stores |
| :- | :- |
| $D_0$, $D_1$, $D_2$, $D_3$ | The actual data, one number in each row |
| $P$ | **Row parity**: for each row, the sum of the four data numbers in that row |
| $DP$ | **Diagonal parity**: for each coloured diagonal, the sum of the four numbers on that diagonal |

The slide labels every data disk just "D". Here they are called $D_0$ to $D_3$ from left to right, and the rows are numbered 0 to 3 from the top. One cell of the grid is called a **block**, so every block has a name, such as "Row 2 of $D_1$". This is the full grid on the slide:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | $2$ | $3$ | $9$ | $7$ |
| Row 1 | $1$ | $1$ | $2$ | $1$ | $5$ | $12$ |
| Row 2 | $2$ | $3$ | $1$ | $2$ | $8$ | $12$ |
| Row 3 | $1$ | $1$ | $3$ | $2$ | $7$ | $11$ |

Think of it like this: $P$ checks the grid along rows, and $DP$ checks the same grid again along diagonals. A block that cannot be found from its row may still be found from its diagonal.

One note about the numbers. The slides add ordinary numbers so that you can check every sum in your head. A real disk array stores bits and uses XOR (exclusive OR, from [the XOR primer](#xor-primer)) in place of both adding and subtracting. The layout and the order of the steps are exactly the same. For an exam question with numbers like these, add and subtract as shown here.

### Computing P, Row by Row {#p3-raiddp-p}

The $P$ column is the easy one. Each row gives one number, so there are four small sums.

:::steps Row parity for the four rows {#p3-raiddp-p-steps}
$P$ of a row $= D_0 + D_1 + D_2 + D_3$ in that row.

1. **Row 0:** $P = 3 + 1 + 2 + 3 = \mathbf{9}$.
2. **Row 1:** $P = 1 + 1 + 2 + 1 = \mathbf{5}$.
3. **Row 2:** $P = 2 + 3 + 1 + 2 = \mathbf{8}$.
4. **Row 3:** $P = 1 + 1 + 3 + 2 = \mathbf{7}$.
:::

So the $P$ column, read from top to bottom, is

$$
P = [9, 5, 8, 7]
$$

These are exactly the four numbers in the $P$ column of the slide. Easy, right?

**Check.** All the data numbers together must equal all the $P$ numbers together, because each data number is counted once in both. The steps added along rows, so add the data along columns this time:

- $D_0$: $3 + 1 + 2 + 1 = 7$.
- $D_1$: $1 + 1 + 3 + 1 = 6$.
- $D_2$: $2 + 2 + 1 + 3 = 8$.
- $D_3$: $3 + 1 + 2 + 2 = 8$.
- All the data: $7 + 6 + 8 + 8 = 29$.
- The $P$ column: $9 + 5 + 8 + 7 = 29$.

The two totals match.

### Computing DP, Diagonal by Diagonal {#p3-raiddp-dp}

Now comes the interesting part: do the same thing in a different direction. A **diagonal** starts at a block in Row 0 and moves one row down and one column to the right at each step. Five columns take part: $D_0$, $D_1$, $D_2$, $D_3$ and $P$. The $DP$ column is never part of a diagonal. When a diagonal steps past $P$ on the right, it wraps around and continues at $D_0$.

The slide gives each diagonal its own colour. Take the amber diagonal as an example (it is yellow on the slide). It starts at Row 0 of $D_2$ and goes to Row 1 of $D_3$, then to Row 2 of $P$. Then it wraps around to Row 3 of $D_0$. {{fig:p3-raiddp-layout}} shows the same grid with every block in the colour of its diagonal.

:::diagram p3-raiddp-layout
RAID-DP layout ($4$ data disks + $P$ + $DP$) from the lecture slides, with colour-coded wrapping diagonals and row/diagonal sums.
:::

:::explain
The grid is the one on the slide, with each block coloured by its diagonal and marked with a corner letter (G, B, A, R). Follow amber first, from Row 0 of $D_2$, and watch it wrap from $P$ back to $D_0$ in Row 3. Then start at the grey block in Row 0 of $D_0$ and follow grey down and to the right: $3$, $1$, $1$, $2$. Their sum is $7$, the top entry of the $DP$ column. The blocks with no colour form a fifth diagonal, called unshaded here. The panel on the right lists the row sums and the diagonal sums that the two step lists compute.
:::

There are five starting columns, so there are five diagonals. Each diagonal has four blocks, one in every row. Four blocks cannot touch five columns, so **every diagonal skips exactly one column**, and each diagonal skips a different one.

| Diagonal | Row 0 | Row 1 | Row 2 | Row 3 | Column it skips |
| :- | :-: | :-: | :-: | :-: | :-: |
| Grey | $D_0 = 3$ | $D_1 = 1$ | $D_2 = 1$ | $D_3 = 2$ | $P$ |
| Blue | $D_1 = 1$ | $D_2 = 2$ | $D_3 = 2$ | $P = 7$ | $D_0$ |
| Amber | $D_2 = 2$ | $D_3 = 1$ | $P = 8$ | $D_0 = 1$ | $D_1$ |
| Red | $D_3 = 3$ | $P = 5$ | $D_0 = 2$ | $D_1 = 1$ | $D_2$ |
| Unshaded | $P = 9$ | $D_0 = 1$ | $D_1 = 3$ | $D_2 = 3$ | $D_3$ |

The $DP$ disk has four rows, so it has room for four sums. It stores the sums of the grey, blue, amber and red diagonals. These four are the **stored diagonals**. The unshaded diagonal gets no stored sum.

:::steps Diagonal parity for the four stored diagonals {#p3-raiddp-dp-steps}
The four blocks of each diagonal come from the diagonal table, Row 0 to Row 3.

1. **Grey:** $DP = 3 + 1 + 1 + 2 = \mathbf{7}$.
2. **Blue:** $DP = 1 + 2 + 2 + 7 = \mathbf{12}$.
3. **Amber:** $DP = 2 + 1 + 8 + 1 = \mathbf{12}$.
4. **Red:** $DP = 3 + 5 + 2 + 1 = \mathbf{11}$.
:::

So the $DP$ column, read from top to bottom, is

$$
DP = [7, 12, 12, 11]
$$

Notice that the blue, amber and red sums each include one number from the $P$ column ($7$, $8$ and $5$). Diagonal parity protects the row parity disk as well as the data.

**Check.** Every block in columns $D_0$ to $P$ lies on exactly one of the five diagonals. So the four stored sums plus the unshaded diagonal must equal the total of all those blocks.

- All the blocks, from the data total $29$ and the $P$ total $29$: $29 + 29 = 58$.
- The four stored sums: $7 + 12 + 12 + 11 = 42$.
- The unshaded diagonal, from its row of the diagonal table: $9 + 1 + 3 + 3 = 16$.
- Stored plus unshaded: $42 + 16 = 58$.

The two totals match.

### Recovery from Two Failed Disks {slides:L9-50} {#raid-dp-recovery}

[Slide 50](#slide:L9-50) shows two data disks failing at the same time: $D_0$ and $D_1$. Eight blocks are gone (the solid dots on the slide). This is what is left:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | ? | ? | $2$ | $3$ | $9$ | $7$ |
| Row 1 | ? | ? | $2$ | $1$ | $5$ | $12$ |
| Row 2 | ? | ? | $1$ | $2$ | $8$ | $12$ |
| Row 3 | ? | ? | $3$ | $2$ | $7$ | $11$ |

Remember the rule: one sum can find one missing number. So we look for a sum with exactly one missing block. From here on a missing block is called a **hole**.

The rows do not help yet. Every row has two holes, one in $D_0$ and one in $D_1$.

The diagonals are different. Count the holes on each stored diagonal:

| Diagonal | Blocks it lost | Holes | Usable now? |
| :- | :- | :-: | :-: |
| Grey | Row 0 of $D_0$, Row 1 of $D_1$ | $2$ | No |
| Blue | Row 0 of $D_1$ | $1$ | Yes |
| Amber | Row 3 of $D_0$ | $1$ | Yes |
| Red | Row 2 of $D_0$, Row 3 of $D_1$ | $2$ | No |

Blue has only one hole because blue skips $D_0$. It never had a block on that disk, so losing $D_0$ costs it nothing. In the same way amber skips $D_1$. The last column of the diagonal table shows that this works for any two data disks. Each failed disk is skipped by one diagonal, and that diagonal loses a single block, the one on the other failed disk. Only the unshaded diagonal has no stored sum, so at least one of those two diagonals is stored.

Here is the trick that keeps recovery going. When a diagonal gives us a block, the row of that block has only one hole left. So the row sum gives us the other block of that row. That block lies on another diagonal, which now has only one hole left. So we zigzag: diagonal, row, diagonal, row. One such run of steps is a **chain**. Blue and amber can both start a chain. The slides start with blue, so we do too. {{fig:p3-raiddp-recovery}} shows the order in which the eight blocks come back.

:::diagram p3-raiddp-recovery
RAID-DP dual-failure recovery when $D_0$ and $D_1$ both fail: initial loss (left) and the alternating diagonal-then-row recovery chain, steps (1) through (8) (right).
:::

:::explain
Panel (a) is the grid right after the failure, with a solid dot on each of the eight lost blocks. Panel (b) puts a numbered badge on each lost block: the number is the step that recovers it. Follow the blue-ringed badges 1 to 4, which start on the blue diagonal in Row 0 of $D_1$. Then follow the red-ringed badges 5 to 8, which start on the amber diagonal in Row 3 of $D_0$. Badge 1 sits on a blue block and badge 2 beside it in the same row: that is one zig and one zag.
:::

{slides:L9-51..58}

:::steps Recovering D0 and D1 in eight steps {#p3-raiddp-steps}
Every step uses the same rule: missing block = stored sum minus the blocks we still have. Slides 51 to 58 show the grid after each step.

1. **Blue diagonal** ([Slide 51](#slide:L9-51)). Its one hole is Row 0 of $D_1$: $? + 2 + 2 + 7 = 12$, so $? = 12 - (2 + 2 + 7) = 12 - 11 = \mathbf{1}$.
2. **Row 0** ([Slide 52](#slide:L9-52)). Step 1 filled $D_1$, so Row 0 has one hole left, at $D_0$: $? + 1 + 2 + 3 = 9$, so $? = 9 - (1 + 2 + 3) = 9 - 6 = \mathbf{3}$.
3. **Grey diagonal** ([Slide 53](#slide:L9-53)). Row 0 of $D_0$ is a grey block, so grey now has one hole left, at Row 1 of $D_1$: $3 + ? + 1 + 2 = 7$, so $? = 7 - (3 + 1 + 2) = 7 - 6 = \mathbf{1}$.
4. **Row 1** ([Slide 54](#slide:L9-54)). One hole left, at $D_0$: $? + 1 + 2 + 1 = 5$, so $? = 5 - (1 + 2 + 1) = 5 - 4 = \mathbf{1}$. This block is on the unshaded diagonal, which has no stored sum, so this chain stops here.
5. **Amber diagonal** ([Slide 55](#slide:L9-55)). Start again from the other diagonal that had one hole, at Row 3 of $D_0$: $2 + 1 + 8 + ? = 12$, so $? = 12 - (2 + 1 + 8) = 12 - 11 = \mathbf{1}$.
6. **Row 3** ([Slide 56](#slide:L9-56)). One hole left, at $D_1$: $1 + ? + 3 + 2 = 7$, so $? = 7 - (1 + 3 + 2) = 7 - 6 = \mathbf{1}$.
7. **Red diagonal** ([Slide 57](#slide:L9-57)). Row 3 of $D_1$ is a red block, so red now has one hole left, at Row 2 of $D_0$: $3 + 5 + ? + 1 = 11$, so $? = 11 - (3 + 5 + 1) = 11 - 9 = \mathbf{2}$.
8. **Row 2** ([Slide 58](#slide:L9-58)). One hole left, at $D_1$: $2 + ? + 1 + 2 = 8$, so $? = 8 - (2 + 1 + 2) = 8 - 5 = \mathbf{3}$. This block is on the unshaded diagonal too, and nothing is missing any more.
:::

Put the eight recovered numbers back into their columns, from Row 0 to Row 3:

$$
D_0 = [3, 1, 2, 1] \qquad D_1 = [1, 1, 3, 1]
$$

**Check.** The full grid from Slide 49 still shows the true columns. From Row 0 to Row 3, $D_0$ reads $3, 1, 2, 1$ and $D_1$ reads $1, 1, 3, 1$. The recovered columns are the same in every row. In an exam the true columns are not printed. There, add each of the eight sums again with your values in place, which catches a slip in a subtraction.

:::widget raid-dp step=0
Replay the eight recovery steps and name the diagonal or row each one uses before it lights.
:::

:::pitfall Three mistakes to avoid
- **Starting with a row.** Row parity is the parity you already know, so it is tempting. Right after two data disks fail every row has two holes. Start with a diagonal that has one hole.
- **Leaving the $P$ column out of a diagonal.** It is tempting because $P$ is not data. But then blue would come to $1 + 2 + 2 = 5$, not the stored $12$, and step 1 would give a wrong block.
- **Thinking a stopped chain means recovery failed.** After step 4 no row or diagonal follows on, and four blocks are still missing. That is not a dead end: step 5 starts a second chain from amber.
:::

:::keyidea RAID-DP in exam words
- **Disks:** $N$ data disks, one **row parity** disk $P$ and one **diagonal parity** disk $DP$, so $N + 2$ disks. The lecture example has $N = 4$, so $6$ disks. It survives two disks failing at the same time.
- **Recovery of two data disks:** start from a stored diagonal that has one missing block, then alternate diagonal and row. When a chain reaches the diagonal that is not stored, start again from another stored diagonal with one missing block.
:::

{slides:L9-49}

:::question RAID-DP recovery for a different pair of failed disks {#p3-q-raiddp-recovery}
In the lecture's grid ({{fig:p3-raiddp-layout}}), suppose disks $D_2$ and $D_3$ fail at the same time, in place of $D_0$ and $D_1$.

- **(a)** Which stored diagonal lets recovery start, and why that one?
- **(b)** Recover all eight lost blocks in order, showing every sum.
:::

:::solution
**Given.** The grid with $D_2$ and $D_3$ missing:

| | $D_0$ | $D_1$ | $D_2$ | $D_3$ | $P$ | $DP$ |
| :- | :-: | :-: | :-: | :-: | :-: | :-: |
| Row 0 | $3$ | $1$ | ? | ? | $9$ | $7$ |
| Row 1 | $1$ | $1$ | ? | ? | $5$ | $12$ |
| Row 2 | $2$ | $3$ | ? | ? | $8$ | $12$ |
| Row 3 | $1$ | $1$ | ? | ? | $7$ | $11$ |

**Find.** (a) The diagonal to start from. (b) The eight missing values.

**Method.** A sum with exactly one missing block gives that block: missing block = stored sum minus the blocks we still have. Find a diagonal like that, then alternate diagonal and row.

**(a) Where to start.** Every row has two holes, so no row works yet. Count the holes on each stored diagonal:

| Diagonal | Blocks it lost | Holes |
| :- | :- | :-: |
| Grey | Row 2 of $D_2$, Row 3 of $D_3$ | $2$ |
| Blue | Row 1 of $D_2$, Row 2 of $D_3$ | $2$ |
| Amber | Row 0 of $D_2$, Row 1 of $D_3$ | $2$ |
| Red | Row 0 of $D_3$ | $1$ |

Red is the only stored diagonal with one hole, because red skips $D_2$. The diagonal that skips $D_3$ is the unshaded one, and it has no stored sum. So recovery starts with the **red diagonal**.

**(b) The eight steps.**

1. **Red diagonal.** Its one hole is Row 0 of $D_3$: $? + 5 + 2 + 1 = 11$, so $? = 11 - (5 + 2 + 1) = 11 - 8 = \mathbf{3}$.
2. **Row 0.** One hole left, at $D_2$: $3 + 1 + ? + 3 = 9$, so $? = 9 - (3 + 1 + 3) = 9 - 7 = \mathbf{2}$.
3. **Amber diagonal.** Row 0 of $D_2$ is an amber block, so amber now has one hole left, at Row 1 of $D_3$: $2 + ? + 8 + 1 = 12$, so $? = 12 - (2 + 8 + 1) = 12 - 11 = \mathbf{1}$.
4. **Row 1.** One hole left, at $D_2$: $1 + 1 + ? + 1 = 5$, so $? = 5 - (1 + 1 + 1) = 5 - 3 = \mathbf{2}$.
5. **Blue diagonal.** Row 1 of $D_2$ is a blue block, so blue now has one hole left, at Row 2 of $D_3$: $1 + 2 + ? + 7 = 12$, so $? = 12 - (1 + 2 + 7) = 12 - 10 = \mathbf{2}$.
6. **Row 2.** One hole left, at $D_2$: $2 + 3 + ? + 2 = 8$, so $? = 8 - (2 + 3 + 2) = 8 - 7 = \mathbf{1}$.
7. **Grey diagonal.** Row 2 of $D_2$ is a grey block, so grey now has one hole left, at Row 3 of $D_3$: $3 + 1 + 1 + ? = 7$, so $? = 7 - (3 + 1 + 1) = 7 - 5 = \mathbf{2}$.
8. **Row 3.** One hole left, at $D_2$: $1 + 1 + ? + 2 = 7$, so $? = 7 - (1 + 1 + 2) = 7 - 4 = \mathbf{3}$. This block is on the unshaded diagonal, so the chain ends here, with nothing left to find.

Collected, from Row 0 to Row 3:

$$
D_2 = [2, 2, 1, 3] \qquad D_3 = [3, 1, 2, 2]
$$

**Check.** In the full grid on Slide 49, column $D_2$ reads $2, 2, 1, 3$ and column $D_3$ reads $3, 1, 2, 2$ from Row 0 to Row 3. The recovered columns are the same in every row.

**Answer.** (a) Recovery starts with the **red diagonal**, the only stored diagonal that lost a single block. (b) $D_2 = [2, 2, 1, 3]$ and $D_3 = [3, 1, 2, 2]$. One chain was enough this time, because it did not reach the unshaded diagonal until the last block.
:::

:::question Why the diagonals run through the P column {#p3-q-raiddp-why-diagonal}
A classmate wants a simpler layout: leave $P$ out of the diagonals. Each diagonal then runs over the four data columns only and wraps from $D_3$ back to $D_0$. With the lecture's data, the classmate's four diagonals are:

| Diagonal | Row 0 | Row 1 | Row 2 | Row 3 |
| :- | :-: | :-: | :-: | :-: |
| First | $D_0 = 3$ | $D_1 = 1$ | $D_2 = 1$ | $D_3 = 2$ |
| Second | $D_1 = 1$ | $D_2 = 2$ | $D_3 = 2$ | $D_0 = 1$ |
| Third | $D_2 = 2$ | $D_3 = 1$ | $D_0 = 2$ | $D_1 = 1$ |
| Fourth | $D_3 = 3$ | $D_0 = 1$ | $D_1 = 3$ | $D_2 = 3$ |

Suppose $D_0$ and $D_1$ fail. Explain why recovery cannot start in this layout, and what the $P$ column does for the real diagonals.
:::

:::solution
**Answer.** Recovery cannot start, because each of the classmate's diagonals has one block on each failed disk and so has two holes, like every row. The $P$ column gives each real diagonal a column to skip, and a diagonal that skips a failed disk has only one hole.

**Why.**

1. Each of the classmate's diagonals has four blocks and only four columns to put them in, so it has one block on every data disk. The table in the question shows it: each row names $D_0$, $D_1$, $D_2$ and $D_3$ once.
2. So when $D_0$ and $D_1$ fail, each diagonal loses two blocks. Take the second diagonal. Its stored sum would be $1 + 2 + 2 + 1 = 6$. It loses Row 0 of $D_1$ and Row 3 of $D_0$, so it reads $? + 2 + 2 + ? = 6$.
3. That is one sum with two holes, and one sum can find only one missing number. The first, third and fourth diagonals have two holes each as well, and so do the four rows. No sum is left to start from.
4. In the real layout the fifth column, $P$, is what lets a diagonal miss a disk. Blue skips $D_0$. After the same failure blue has lost only Row 0 of $D_1$, and that is where the worked recovery starts.

**Common wrong answer.** "$DP$ gives every block a second sum, and two sums per block are enough." A second sum helps only when it has a single hole. Here the row and the diagonal of every lost block have two holes each.
:::
````

### Notes on the model (not part of the notes text)

**The recipes.** C1: the opening paragraph and "Why One Parity Disk Is Not Enough" (a small case, so no labels). C2: the idea box. C3: the grid and the $P$ and $DP$ calculations, each a Recipe N example in the flow. C4: the recovery section. C5: "Think of it like this". C6: "RAID-DP in exam words". C7: the pitfall box. Then a worked question in the lettered form and a conceptual question.

**The names table** (some rows; the line columns are left out here).

| Name | Its one meaning | Defined in | The slide's token |
| :- | :- | :- | :- |
| $D_0$ to $D_3$ | The four data disks, left to right | The Six Columns | "D" on every data disk |
| $P$ | The row parity disk; in a row, its number | Why One Parity Disk Is Not Enough | P |
| grey, blue, amber, red, unshaded | The five diagonals | Computing DP | Amber is yellow |
| stored diagonal | A diagonal whose sum is on $DP$ | Computing DP | |
| hole | A block that is missing at this point of the recovery; $?$ in an equation | Recovery | A solid dot |
| chain | One run of diagonal and row steps | Recovery | |

The table found a fault in the v2 model: "zigzag" and "chain" were two names for one thing, and "chain" was never defined. Now the zigzag is the way of moving, and a chain is one run of it, defined where it first appears.

**Table 1: branches.**

| Id | Branch or exit | Worked example | Question |
| :- | :- | :- | :- |
| B1 | At the start, two stored diagonals have one hole | $D_0$, $D_1$ fail: blue and amber | |
| B2 | At the start, only one stored diagonal has one hole | | Question 1: red |
| B3 | A row step fills a block on a stored diagonal: the chain goes on | Steps 2 and 6 | Question 1, steps 2, 4 and 6 |
| B4 | A row step fills a block on the unshaded diagonal while blocks are missing: start a second chain | Step 4 | |
| B5 | A row step fills a block on the unshaded diagonal and nothing is missing: stop | Step 8 | Question 1, step 8 |

**Table 2: paths.**

| Block | Path, or the argument asked for | What is new |
| :- | :- | :- |
| Worked example ($D_0$, $D_1$ fail) | B1, B3, B4, B3, B5 | First row |
| Question 1 ($D_2$, $D_3$ fail) | B2, B3, B3, B3, B5 | B2, and one chain of eight steps with no restart |
| Question 2 (conceptual) | Why the diagonals must run through $P$: over four columns no diagonal skips a failed disk | The text says that each diagonal skips a column and uses that fact. It never shows what happens without the skip. |

Not fired: a failure that includes $P$ or $DP$. The slides trace data disks only, and the closing box limits its rule to two data disks. The v2 model's second question asked back the "one sum, two missing numbers" argument on another failure. Under rule 6 of section 5 that is the text again, so it was replaced.

**The claim table.**

| Sentence | Strong word | Verdict |
| :- | :- | :- |
| "every diagonal skips exactly one column, and each diagonal skips a different one" | every, each | Backed: the last column of the diagonal table names five different columns. |
| "The last column of the diagonal table shows that this works for any two data disks." | any | Backed by that column and the two sentences after it, which cover all six pairs. The condition "data disks" is written. |
| "The $DP$ column is never part of a diagonal." | never | Backed: no cell of the diagonal table is a $DP$ block. |
| "Right after two data disks fail every row has two holes." (pitfall) | every | Given its condition. v2 said "two disks", which is false when $DP$ is one of them. |
| "each of the classmate's diagonals has one block on each failed disk" (Question 2) | each | Backed: each row of the question's table names $D_0$ and $D_1$ once. |

**The checks, by the fail test.** The $P$ check adds the data by columns, so it fails if a row sum is wrong. The $DP$ check fails if a diagonal sum is wrong or a block was counted on two diagonals. Recovery uses each of the eight stored sums once, so no spare sum is left to test against; its check compares with the known grid and fails if any recovered block is wrong.

**Slide markers.** Slide 49 on the section heading. Slide 50 on the recovery heading, which starts that slide's content. The range 51 to 58 alone on the line before the steps card: one block walks eight slides, and each step links to its own. Slide 49 again on the line before the first question.

**Not verified here.** The two figure notes describe the existing drawings as the earlier notes did. Read them once against the drawings.

## 12. The final pass: eight steps, in this order

Do the steps in order. Each one ends with something you hand in with your reply. Nothing below is printed in the notes.

1. **Run the checker** from the project folder (the one holding `web-app/` and `web-content/`):
   `node web-app/scripts/explain-checks.ts <file> --claims`
   Add `--abbrev CPU,OS` for short forms on the project's known list. Fix every `ERROR`. Fix every `warn`, or write one line that says why it stands. Go through every `read` line (R1 and R2 are repeat candidates, F4 a figure note with nothing named to find): resolve each by reading, then cut the repeat or fix the note, or note which view it is. Run it again until it prints 0 errors. *Hand in: the last count line, and your line for each warning or read item that stands.*
2. **Claims** (section 10). Go down the `claim` list the checker printed. It already lists every sentence, box bullet and Answer line with one of these words: always, never, only, every, any, all, none, both, cannot, must, exactly, at most, at least, the same, still, each, no, whenever, forever, guaranteed, smallest, largest, shortest, longest, minimum, maximum, best, worst, optimal. Do not search for those words again. Search yourself only for what the checker cannot see: a hedge on the slide (may, can, usually, often, some) whose sentence in the notes dropped it; a state change said without a listed word ("the request waits", "it is now safe"); every count; the state words in Answers. *Hand in: the claim table.*
3. **Repeats** (section 8). Write down the six to ten main ideas of the section. Search for each one's key word or number, and mark every place as home, view, reference or repeat. Then look in every place of the list "Where repeats hide". *Hand in: one line per idea (home; views; repeats cut).*
4. **Paths** (section 5). Fill in table 1 and table 2. Fix any branch that nothing fires, any two rows with the same path, and any conceptual question whose argument the text already makes. *Hand in: both tables.*
5. **Names** (section 7). Fill in the names table. Fix any name with two rows, any thing with two names, and any "Defined at" that comes after "First used at". *Hand in: the table.*
6. **Sentences** (section 7). Read every question part, box bullet, Answer line, table cell and figure note, then the prose. Split each sentence that is over the target or that stacks nouns. *Hand in: the number of sentences you split.*
7. **Numbers and checks** (section 4). Recompute every number twice, the second time by another route where one exists. Point at the source of every number in a prose sentence. For each check, write the mistake it would catch. *Hand in: the numbers recomputed, any erratum, and one "fails if" line per check.*
8. **Cold read, then the checker again.** Read the section top to bottom as the student in section 1, with the slides beside you. At each heading ask: does it open with a plain sentence, do C1, C2, C3, C4 and C6 come in that order, and does each block sit where the reader first needs it (section 3)? Fix every place where you stop. Then cover one worked solution and redo it from the notes above it, once with its own inputs and once with inputs that make a different rule fire (a tie, an idle gap, the other pair of failed disks); fix whatever you had to guess. Then run step 1 again, because the fixes of steps 2 to 7 can break a rule. *Hand in: the final count line, the slide-to-heading map, and anything in this standard you found unclear.*
   For each `{pin:}` marker, do the cover test of section 9 and check that the pin ends where the text stops reading the figure.
   For every graph: read its `why`, and do the data table test of section 9 (cover the plot, read the table). *Hand in: per graph, its `from` and what the reader sees that the text cannot show.*

**Done.** A part is done when every section in it, each Quick Revision included, meets this standard on its own: the checker prints 0 errors, every hand-in of steps 1 to 8 is ready, and the cold read and the redo found no stop. A good average over the part does not make up for one section that falls short. Nothing in this standard is relaxed for a later fix, a short section or a deadline. A fix of one sentence or one number is followed by steps 1 and 8 again on that section.

## About this document

Version 3. Developed on an Operating Systems notes project, where it replaced the style rules of the earlier project briefs; the reasons (`DIAGNOSIS.md`) and the change logs (`CHANGES-v2.md`, `CHANGES-v3.md`) stay in that project's `notes-kit/specs/` and are not needed to apply it. Writers need only this file, `CONTENT_FORMAT.md` and their brief.
