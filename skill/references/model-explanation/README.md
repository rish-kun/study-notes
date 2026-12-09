# Model of a good explanation (the student's own example)

Four screenshots, read in this order, of an explanation the student said they WANTED: the RAID DP (double parity) topic of an Operating Systems lecture, written by another tool. The student sent them after an exam, next to the notes they had studied from, which restated slide bullets in slide words and gave numericals without working. They are the target style for every subject; the subject itself does not matter.

| File | What it shows | Why it is the target |
| :- | :- | :- |
| `1-why-raid-dp.png` | "First, why do we need RAID DP?": four data disks drawn as cards A to D, then two of them marked failed, "we lose the data", then RAID DP = 4 data disks + P + DP = 6 disks. | Starts from the problem in plain words before any term or formula. The reader sees why the idea exists, with a picture, before being told what it is. |
| `2-six-columns.png` | "Understanding the six columns in the slide": a table of D1 to D4 (actual data), P (normal parity) and DP (diagonal parity); what each parity covers; "Think of it like this". | Every column of the slide is named and explained before it is used. An everyday rephrasing follows the definition, and the section points at the slide page it explains. |
| `3-p-row-by-row.png` | "Calculating P": one equation per row, each with its own boxed result ($P_1 = 3+1+2+3 = 9$ and so on), then the collected column $P = [9, 5, 8, 7]$. | Every step of the numerical is written out, one line per row, with no step skipped and the result of each step visible. The reader can redo it with other numbers. |
| `4-dp-diagonal-by-diagonal.png` | "Calculating DP": one sum per diagonal, named by the slide's colours (grey, blue, yellow, red), then $DP = [7, 12, 12, 11]$, and "Notice something important": the diagonals also include values of the P column. | The method follows the slide's own picture (its colours), works every group in full, and states the non-obvious point that a student would otherwise miss. |

What to take from it (the spec turns each into a rule): problem first, then terms; every slide element named and explained; every numerical step on its own line with its result; follow the slide's own example and notation; plain language with a short everyday rephrasing and friendly turn markers ("Think of it like this:", "Easy, right?" about once per subsection, spec section 7 item 6); point out the surprising detail. The spec's model answer (section 11) is the same topic written to the full standard; this folder is what the student asked for, the spec is how it is written.

Use: writers read this folder before they write (the writing brief, section 1: this README, then the four screenshots in order) and match its style; when the student has a model of their own, given in step 1 of the procedure, the brief names theirs first and keeps this one as a second reference.

Developed on: the Operating Systems notes project (`OS/notes-kit/USER_FEEDBACK.md` holds the student's full feedback).
