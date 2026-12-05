# Scoring rubric for a notes section (v3)

For a judge who scores one section (one `##` heading with its subsections, questions and figures) against `EXPLANATION_SPEC.md` v3. Which sections get the seven criteria and which get a recap line: "Scope" below. Scores are 1 to 10. The judge scores the reader's side: can a first-time student follow and redo it, without reading anything twice. Layout and app features are scored elsewhere.

The seven criteria, their anchors at 4 and 7, the limits, the caps and the pass line are the same as in v1 and v2, so scores stay comparable across rounds. v2 added three judging steps (claim check, repeat scan, path check). v3 changes no score rule. It writes down five details as the round 2 judges and the rulings after round 2 applied them: what a claim check looks for (step 6, with slide hedges), two more things that are not repeats, where a widget line lives, one check per phase, and what a conceptual question must ask for. The anchors at 10 of criteria B, C and G carry one added clause each for this.

**Course plans (v3.2):** a project made from a course plan also covers instructor notes pages, so "slide point" reads "source point" (step 1, criterion D, the missing-point cap), and questions taken from an assigned practice sheet are exempt from the replay rule (step 4). No score rule changes.

**Scope (v3.3, review 2 finding M5).** The seven criteria, the limits, the caps and the steps below are for **teaching sections**: every `##` section except a Quick Revision. Two other kinds of block are judged differently:

- **Quick Revision sections** (`## Quick Revision: ...`, the recap that closes each chapter, `CONTENT_FORMAT.md` section 9) are not scored on A to G and get none of the redo test, the delete test, the path check or the repeat scan. Each gets one **recap line**: *recall* (every cloze or item is a fact the chapter taught, nothing new), *correctness* (every answer and number right), *links* (every link lands on the section that teaches it). Verdict: pass, or not a pass with each failing item quoted. A wrong fact in a recap is a failure of the recap and is listed for repair; it caps no teaching section. A part passes only when every teaching section passes and every recap passes its recap line.
- **Chapter openers and term cards** are read in context: the opener with the first teaching section after it, a term card with the section that defines the term. An error in either counts against that section (a wrong definition is a wrong fact there).

**Length is not scored.** A long section in which every idea is told once scores 10 on criterion F. A short section that skips a step does not. Never ask for a section to be shorter; name the repeats and the sentences that fail the delete test.

## How to judge

1. **List the source points.** Open the section's slides, and the instructor notes pages of its range when the project has them (look at the pictures, not only the extracted text). Write every bullet, label, number and picture element as a list. A source point is a point of either; "slide point" below means the same.
2. **Cold read.** Read the section top to bottom as the student in the standard: third year, first time, slide beside the notes. Mark every place you had to stop: a word not defined, a number with no source, a step whose reason you had to work out, a jump, a figure named before it is shown, a label that changed meaning.
3. **Redo test.** Cover the solution of one worked question and solve it using only the notes above it. Then change the inputs so that a different rule fires (a tie, an idle gap, the other pair of failed disks) and solve again. Note where the notes did not tell you what to do.
4. **Path check.** List the branches and exits of each procedure from its steps card or its code. Mark which ones the worked examples fire and which ones the questions fire. Note every branch that nothing fires, and every question whose solution replays a worked trace (the same rules in the same order, or the same case with the same numbers). For each conceptual question, note whether the text has already made the argument it asks for. A question that names a practice sheet the plan assigns ("From Tutorial 4, Question 3.") is the course's own problem: it is never a replay and triggers no limit for one.
5. **Recompute.** Recompute every final answer in the section, and every line of at least one worked example. For each **Check.**, name a mistake in the working that would make it fail; a check for which no such mistake exists does not count. A two-phase example (a trace, then numbers measured on it) carries one check per phase.
6. **Claim check.** List every sentence with a strong word: all, every, each, any, no, none, never, always, only, whenever, forever, cannot, must, guaranteed, exactly, at most, at least, and every superlative (smallest, largest, minimum, maximum, best, worst, optimal). Add every state word in an Answer, every bullet of an idea box or pitfall box, and every count. Test each one against the section's own tables and traces, extreme rows and the next smaller case first, and against the section's other sentences. Compare each sentence that reports a slide with the slide: a hedge on the slide (may, can, usually, often, some) must still be in the notes. Sort each into: holds, needs a condition, contradicted, not backed by anything on the page.
7. **Repeat scan.** Take the six to ten main ideas of the section (rules, reasons, worked cases, results). For each, find its home and list every other place it appears. Mark each place as a view (plain, shown, formal, mistake, practice), a reference (one clause, by name, no reason, no numbers rerun) or a repeat (a second telling in a form already used). The definitions, and the list of places where repeats hide, are in section 8 of the standard.
8. **Delete test on a sample.** Take ten sentences spread evenly across the section, chosen by position, not by suspicion. For each, ask what the reader loses if it is removed (fact, reason, picture, place, checkpoint, or nothing). Then look for three places where a sentence is missing (a step with no reason, a result not collected, a case not set up, a claim not shown).
9. **Score** each criterion with the anchors, then apply the limits and caps.
10. **Report** as described at the end.

## Criteria

Each criterion has anchors at 4, 7 and 10. Use the numbers between them when a section sits between two anchors.

### A. Idea before formalism (Recipe C)

| Score | What it looks like |
| :-: | :- |
| 4 | Opens with a definition or formula in technical terms. The problem the idea solves is absent or one clause. No small case; the general rule comes first. |
| 7 | The problem and a plain statement of the idea are present, and there is an example, but the order slips: the formula or general rule arrives before the example, a steps card arrives before any case in numbers, a shared rule comes after its variants, or the formal statement is not tied back to the example. |
| 10 | Every concept runs problem, plain idea, small concrete case, mechanism, formal statement, with intuition and common confusion where they help. Every heading opens with a plain sentence about the topic. Every steps card follows its smallest case run in numbers, and its numbered steps are a real sequence with alternatives as branches of one step. Every block sits where the reader first needs it. A student could say the idea to a friend after the first three paragraphs. |

### B. Worked numbers are complete (Recipe N)

| Score | What it looks like |
| :-: | :- |
| 4 | Results appear in tables or lists with no arithmetic. Steps join several operations, or say "similarly" or "continuing". Inputs must be read off the slide. No check. |
| 7 | Working is laid out and most arithmetic is shown, but some hops do two operations at once, some numbers (in steps or in prose) have no visible source, intermediate results are not collected, or the check is missing, restates the answer, or runs a step's own formula backwards. |
| 10 | Given, Find, Method, working, one collected result, Check and Answer are all present. One equation chain per line or per grid cell, one operation per `=`, vector operations in three hops, every number traceable to Given or an earlier step, repeated work written every time. Traces have one row per event, a Why column and a resting end point. Each check could fail if the working were wrong, with one check per phase in a two-phase example. The redo test with new inputs succeeds from the notes alone. |

### C. Reasons at every step, and questions that teach something new (Recipe Q)

| Score | What it looks like |
| :-: | :- |
| 4 | Steps say what is done, not why. Decisions are announced ("$P_2$ runs next") with no candidates shown. Solutions are shorter than the worked example and lean on it. Questions ask for part of the method. |
| 7 | Most steps carry a reason and decisions usually show the candidates, but some steps are bare equations where the reason has changed, or a solution skips its last steps, or a conceptual answer gives the conclusion without the chain of reasons, or a question follows the same path as a worked example with other numbers, or a branch of the procedure is never fired with numbers. |
| 10 | Every step line shows the operation and why it is the right one now. Every decision lists the candidates and why the winner wins. Every solution has one of the forms in full (worked, conceptual, lettered) and can be read without the worked example. Every question changes the path: it fires a branch or an order that no worked example fired, and no solution replays a worked trace. Every branch and exit of each steps card is fired with numbers somewhere. Conceptual questions ask for an argument the text has not made; their solutions use a fresh case and name the common wrong answer. |

### D. Source points are explained, not restated (Recipe S)

| Score | What it looks like |
| :-: | :- |
| 4 | Several slide points are copied as bullets in the slide's own words, with at most a bold phrase added. Picture-only slides are covered by a caption. |
| 7 | Every slide point is present and most add a reason or an instance, but some are still rewordings, or the slide's term appears before its plain meaning, or a picture-only slide is described without saying what changed, or notation was changed from the slide without a word. |
| 10 | Every point on the judge's list is found in the notes inside a recipe part, said in plain words first, with at least one of reason, consequence, instance or contrast added (two for concepts and procedures). Long slide phrases stand in their own sentence. Picture slides are told step by step with a link to each slide. Any change of notation from the slide is mapped once, and the slide's own token can be found in the notes. Slide errors are noted beside the content they correct, with the correction and the reason. |

### E. Language a first-time reader can follow

| Score | What it looks like |
| :-: | :- |
| 4 | Long sentences with several symbols and brackets. Terms and abbreviations used before they are defined. Rare words where common ones exist. Caveats that matter are inside brackets. |
| 7 | Mostly short, plain sentences, but a few dense ones remain, a few terms, symbols or short forms are not defined at first use (often inside a box, a table cell, a steps card or a figure note, or borrowed from a later chapter), a label is used with two meanings, or the tone is stiff. |
| 10 | Short sentences with one idea each. Every term, abbreviation, symbol and short form is defined at its first use, wherever that is. One name means one thing throughout. Common words throughout. Friendly connective phrases mark each turn. Exact where it matters (conditions, units, numbers). The judge did not stop once on wording during the cold read. |

### F. Prose economy, both ways

| Score | What it looks like |
| :-: | :- |
| 4 | Either padded (praise, announcements, the same point told again and again, remarks about the document) or stripped (setups, reasons, collected results and intuition removed in the name of brevity). |
| 7 | Little useless prose sentence by sentence, but the repeat scan finds three or more repeats (an idea told twice in the same form, a case walked through twice, a box that repeats a box or the flow, a second collection of the same results), or two or three sentences of the sample fail the delete test, or two or three places lack scaffolding the reader needed. |
| 10 | In the sample of ten sentences, every one gives the reader a fact, a reason, a picture, their place or a checkpoint. The repeat scan finds no repeat: each main idea has one home, appears at most once in each view, and is otherwise only referred to. No case is worked twice and no result appears more than three times. The judge found no place where a needed sentence was missing. |

**Not repeats.** Do not mark these down: repeated work written every time (four rows, four equations); the Given table of a block that must stand alone; the one Method line of a solution; a result in its step, in its one collection and in the Answer; the two narrated rows of a trace table, once per table shape in the text and once in every worked solution, because a solution stands alone; one check per phase of a two-phase example; a reference of one clause; a figure note that ties a fact to a place in the picture.

### G. Figures walk with the text

| Score | What it looks like |
| :-: | :- |
| 4 | The figure note lists what is drawn (colours, panels). The text points to the figure for the detail and the note points back. Names differ between text, table and figure. |
| 7 | The note says what the figure shows and how to read it, but gives nothing to find, or the figure comes after the lines that read from it, or rows cite a figure not yet shown, or the steps do not say where each state can be seen, or a long trace has no state table or panels. |
| 10 | Each figure sits where the thing it draws is built or first read, after a sentence that says what it is for. Each note says what it shows, where to start and what to follow, and one thing to find, in words the text has already defined. Text, table, figure and widget use the same names. Each state-changing step points to a badge, a slide or a table row. Grids from slides are also given as tables. Each widget has one line, inside its block, that says what to try; the same line is not said again in the prose above it. |

If the judge cannot open the drawings, criterion G is scored on the notes and placement only, and the report says so.

## Section score, limits and caps

1. **Limits on single criteria.** Apply these before averaging:

| Condition | Limit |
| :- | :- |
| A solution replays a worked trace or reruns a case from the text with the same numbers | C is at most 7 and F is at most 7 |
| A branch or exit of a steps card is never fired with numbers | C is at most 8 |
| The repeat scan finds three or more repeats | F is at most 7 |
| The repeat scan finds one or two repeats | F is at most 8 |
| A figure comes after the lines that read from it, or is cited before it is shown | G is at most 8 |
| A term is used before its definition in three or more places | E is at most 7 |

2. Section score = the average of the seven criteria, to one decimal place.
3. Then apply every cap that fits:

| Condition | The score cannot be above |
| :- | :-: |
| Any wrong number, wrong step order or wrong fact | 5.0 |
| Any source point from the judge's list is missing | 6.0 |
| Any numerical example or solution whose working cannot be followed line by line (criterion B at 4 or below) | 6.0 |
| The redo test failed with the original inputs | 6.0 |
| Any criterion at 6 or below | lowest criterion plus 2.0 |

4. **What counts as a wrong fact.** A sentence that is false when read as written: against the slides, or against the section's own tables, traces or other sentences. The judge quotes both sides. A general claim that holds only under a condition the sentence leaves out counts as wrong, and so does a slide statement whose hedge the notes dropped. A sentence that has two natural readings, one true and one false, is a wording stop under criterion E; it is listed for repair and triggers no cap. A claim that nothing on the page backs, but that is true, is a thin spot under criterion F. **Scope of the cap (ruling after round 3):** the wrong-fact cap applies to claims about the section's own slide range and its own content. A dropped hedge or loose wording in a pointer to slides outside the range ("later slides predict the next burst with exponential averaging") is a wording stop under D or E, listed for repair, with no cap. **Practice tables:** a question table that follows a worked example's instruction order counts as a replay only when the question as a whole takes no new path; otherwise it is a repeat candidate under F.
5. **Pass:** 9.0 or more, with no criterion below 8, and no cap applied (every cap is below 9.0, so the last clause only says what the first two imply).
6. A criterion that does not apply (a section with no figure, or no numerical) is left out of the average and the judge says so.
7. **The pass line never moves.** Steps 1 to 5 apply unchanged to a pilot, to every section of a whole part, and to a candidate in its third or any later round. A number of rounds, a deadline or a good average never lowers the line or lifts a cap. A whole part passes only when every one of its sections passes on its own; a part average is not a verdict.
8. **A cap repair is verified by a fresh judge.** When a cap was applied, the fix (often one sentence or one number) goes back to the writer, and a NEW judge scores the section again with this rubric. Until that score is in, the section is reported as capped, not as passing.
9. **After three rounds.** If a part still fails after three judge rounds, the orchestrator brings the user the scores and the unresolved problems and asks whether to accept the part as an exception or to run another round. An accepted exception is recorded as an exception with its scores, never as a pass.

## Report format

For each criterion: the score, one quoted passage as evidence, and the smallest change that would raise it. Then:

- the list of source points with "explained", "restated" or "missing" against each;
- every number that failed recomputation;
- the claim list with a verdict for each claim, and both quoted sides of every contradiction;
- the repeat scan: each main idea, its home, its views, and each repeat quoted with what to keep;
- the branch table: each branch, where a worked example fires it, where a question fires it;
- the places where the cold read stopped;
- the result of the redo test;
- the sample of ten sentences with verdicts, and the thin spots;
- the section score before and after limits and caps, and the verdict: pass, or not a pass with the criteria and caps that block it;
- for a whole part, this report for every teaching `##` section and the recap line for every Quick Revision section, then a table with one row per section (score after caps or recap verdict, lowest criterion, caps, pass or not a pass).

## Short checklist

Answer yes or no. Any "no" is reported with its location.

1. Does every heading open with a plain sentence about the problem or the topic, not about the document?
2. For each concept: is the problem stated before the definition?
3. Is there a small concrete case with real numbers or a picture before the general rule, and before every steps card?
4. Is the slide's own wording or the formal statement given last, in one place, tied to the example?
5. Are the numbered steps of every steps card a real sequence, with alternatives inside one step?
6. Does every worked example and worked solution have **Given.**, **Find.**, **Method.**, the working, a collected result, **Check.** and **Answer.**?
7. Is there one equation chain per step line or grid cell, and does each `=` do one kind of operation?
8. Can every number on the page, in steps and in prose, be traced to Given or to an earlier step?
9. Is repeated work written out every time (no "similarly", no arrow chains, no "first four steps")?
10. Does each step say why it is possible or needed now, wherever the reason differs from the step before?
11. Does every decision list the candidates and why the winner wins?
12. Could every check fail if the working were wrong?
13. Does every question fire a branch or an order that no worked example fired, with no table or run of steps copied from the text, and does every conceptual question ask for an argument the text has not made?
14. Is every branch and exit of every steps card fired with numbers somewhere?
15. Are question parts lettered once, and does every question come after the methods it uses?
16. Does every slide point add a reason, a consequence, an instance or a contrast?
17. Is every change of notation from the slide mapped once?
18. Is every term, abbreviation, symbol and short form defined at its first use, including inside boxes, table cells, steps cards and figure notes?
19. Does every label and letter mean one thing in the section, and does every thing have one name?
20. Does every sentence carry one idea, at about 25 words or fewer (question parts, box bullets and Answer lines included), with no noun stack and at most one short prose bracket?
21. Does every sampled sentence pass the delete test, and is no needed sentence missing?
22. Does every main idea have one home, with each view at most once and only references elsewhere?
23. Is every case worked once, and does every result appear at most three times?
24. Does every sentence with a strong word hold against the section's own tables, traces and other sentences, and is every slide hedge kept?
25. Is every figure placed before the first line that reads from it, with an introducing sentence and a three-part note, and does every widget carry its one line inside its block?
26. Do text, tables, figures and widgets use the same names for rows, columns, colours and steps?
27. Was every number recomputed and found correct?
