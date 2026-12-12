# Multi-tape, Two Stack and Queue Machines {slides:TM3-1} {#tm3-multi-tape-stack-queue-and-non-determini}

The Turing machine (TM) of [part 20](#tm1-turing-machine-a-mathematical-model) has one tape and one head that moves one cell at a time. A natural question is whether a richer machine could do more. It might have several tapes, two stacks in place of a tape, a queue, or the power to guess. This chapter and the next one take these models one at a time. For each model of this lecture the answer is the same: it recognizes exactly the languages that a one tape machine recognizes. The extra equipment makes machines shorter, easier to design and often faster, but it never lets them recognize a language that a one tape machine cannot.

{slides:TM3-2}

The deck covers four models in this order: the multi-tape TM, the two stack machine, the queue machine and the nondeterministic TM. The course handout adds a fifth model that no slide teaches, the random access machine, and this chapter gives it a short section of its own.

## Multi-tape Turing Machines {slides:TM3-3} {#tm3-multitape}

Think about checking whether $0110$ is a palindrome, a string that reads the same forwards and backwards, with one tape. The head must walk to the right end to read the last symbol, then walk back to the left end to read the first one. It makes one such round trip for every pair of end symbols it compares. With a second tape, the machine could copy the string once and then read the copy backwards while it reads the original forwards.

A **multi-tape Turing machine** has $k$ tapes, for a fixed number $k \ge 1$, and a separate head on each tape. The slide writes: **The TM is allowed to have k tapes**. One step of the machine goes like this:

1. It reads the $k$ symbols under its $k$ heads, all at once.
2. From its state and these $k$ symbols, it picks a new state.
3. It writes one symbol on each tape, in the cell under that tape's head.
4. It moves each head on its own: left (L), right (R) or **stay** (S), which means the head does not move.

The slide calls the third move "static", and says each tape "replaces the bit under its respective head". Here "bit" means the tape symbol in that cell, which need not be $0$ or $1$. Unlike the one tape machine, a head may stay put. So one tape can keep its place while another walks along.

The slides do not say where the input starts. These notes use the usual convention, an addition from Sipser. The input is on tape 1, every other tape is blank, and every head starts on the first cell of its tape. The palindrome machine of [Slide 7](#slide:TM3-7) assumes exactly this. {{fig:tm3-ktape}} shows a machine with $k = 3$.

:::diagram tm3-ktape
A three tape Turing machine: one finite control, three tapes and one head on each tape.
:::

:::explain
The box on the left is the finite control, which holds the current state $q$. Follow each of the three arrows from it to the right: each one is a head, and each head sits on a cell of its own tape. The blue cells are the cells under the three heads, so the machine reads three symbols in one step. Find the head on tape 1: it is on the first symbol of the input $0110$, while tapes 2 and 3 hold only blanks.
:::

:::keyidea More tapes, same power
More tapes make a machine easier to design, but not more powerful. One tape can hold the contents of all $k$ tapes side by side. A one tape machine can then do each step of the $k$ tape machine by walking over that tape.
:::

In every figure of this part, blue marks a head cell or the item in focus, green an accepting state or configuration, and red a rejecting one. Amber marks a choice the machine makes, or a cell or rule that has just changed.

### The Transition Function with k Tapes {slides:TM3-5} {#tm3-multitape-delta}

A rule of a one tape machine names one state, one symbol read, one symbol to write and one move. In [part 20](#tm1-formal-definition) it is written $\delta(p, X) = (q, Y, L)$: in state $p$ reading $X$, the machine goes to state $q$, writes $Y$ and moves left. With $k$ tapes the machine reads $k$ symbols at once, so the rule needs the state and a list of $k$ symbols. It gives back a new state, $k$ symbols to write and $k$ moves.

Take the two tape palindrome machine of [Slide 9](#slide:TM3-9), with $k = 2$. In state $q_0$, when both heads read a blank, it goes to $q_1$, writes a blank on both tapes, moves head 1 left and keeps head 2 where it is:

$$
\delta(q_0, (\sqcup, \sqcup)) = (q_1, (\sqcup, \sqcup), (L, S))
$$

Here $\sqcup$ is the blank symbol of [part 20](#tm1-formal-definition), which the slides write as B. In general the transition function of a $k$ tape machine is

$$
\delta : Q \times \Gamma^k \to Q \times \Gamma^k \times \{L, R, S\}^k
$$

where $Q$ is the set of states, $\Gamma$ the tape alphabet, $\Gamma^k$ the set of lists of $k$ tape symbols, and $\{L, R, S\}^k$ the set of lists of $k$ moves. In the example $k = 2$, the list read is $(\sqcup, \sqcup)$ and the list of moves is $(L, S)$.

[Slide 5](#slide:TM3-5) gives two forms. The first writes a separate alphabet for each tape, $\Gamma_1, \Gamma_2, \dots, \Gamma_K$, and one $(L, R, S)$ per tape, "K times". That form allows the tapes to use different alphabets, and it says the same thing. The second form, "In general $Q \times \Gamma_K \to (Q \times \Gamma_K \times (L, R, S)^K$", has two slips. $\Gamma_K$ should be the power $\Gamma^K$, a list of $K$ symbols, and the bracket opened before $Q$ is never closed. These notes write the corrected form above, with a small $k$ for the slide's $K$.

### Simulating k Tapes on One Tape {slides:TM3-3} {#tm3-single-tape-sim}

A one tape machine has one head, so it cannot sit on $k$ cells at once. The slide's idea is to write the contents of the $k$ tapes side by side on the one tape, separated by a marker symbol, here #. The slide writes: **We can simulate all the k tapes using a single tape**. Every cell that holds a head of the $k$ tape machine is marked, so the one tape machine always knows where each head is.

{slides:TM3-4}

[Slide 4](#slide:TM3-4) answers the two questions this layout raises.

- **How are the head positions kept?** For each tape symbol $a$ the one tape machine has a second symbol, a **marked symbol** $\dot{a}$ (the slide writes a\`). A marked symbol means "a head is here". Each section between two # marks holds exactly one marked symbol. For example, $\dot{0}$ means a head is reading $0$.
- **What if a tape's contents grow?** When a head moves onto a cell its tape has never used, the section of that tape needs one more cell. The machine shifts everything to the right of that point one cell further right. The freed cell gets a marked blank $\dot{\sqcup}$.

Here is the smallest case. A two tape machine starts on input $0110$: tape 1 holds $0110$ with its head on the first $0$, and tape 2 is blank. The one tape copy is

$$
\#\,\dot{0}\,1\,1\,0\,\#\,\dot{\sqcup}\,\#
$$

Suppose the first rule says: reading $0$ on tape 1 and $\sqcup$ on tape 2, write $0$ on both tapes and move both heads right. On the one tape, the first section writes $0$ and moves the mark one cell right, onto the $1$. The second section writes $0$ in place of $\dot{\sqcup}$ and must move right, but the next cell is its closing #. So that # moves one cell right, and the freed cell gets $\dot{\sqcup}$:

$$
\#\,0\,\dot{1}\,1\,0\,\#\,0\,\dot{\sqcup}\,\#
$$

The tape has grown from 8 cells to 9, because tape 2 now holds one symbol and its head sits on the blank after it. {{fig:tm3-single-tape}} shows the same layout with the two tapes beside it.

:::diagram tm3-single-tape
Two tapes on one tape: the sections of tape 1 and tape 2 side by side between # marks, with a dot over each cell that holds a head.
:::

:::explain
The top half shows the two tapes of the machine at the start of a run on $0110$, with a blue head cell on each. The bottom row is the single tape that holds both. Read it from the left. The first # opens the section of tape 1, the second # closes it and opens the section of tape 2, and the third # closes that. Find the two dotted cells, $\dot{0}$ and $\dot{\sqcup}$: they are the cells under the two heads.
:::

The one tape machine repeats the same routine for every step of the $k$ tape machine.

:::steps Simulating one step of a k tape machine on one tape {#tm3-single-tape-steps}
The one tape machine keeps the state of the $k$ tape machine in its own finite control.

1. **Read.** Walk from the first # to the last #. Remember the $k$ marked symbols in the finite control. This is possible because $k$ and the tape alphabet are both finite, so there are only finitely many lists to remember.
2. **Decide.** Apply $\delta$ to the state and the $k$ symbols. If the new state is the accept state $q_A$ or the reject state $q_R$ of [part 20](#tm1-formal-definition), accept or reject and stop.
3. **Write and move.** Walk over the tape again. In each section, replace the marked symbol by the new symbol, unmarked. Then mark the neighbour cell in the direction of that tape's move, or mark the same cell again for S.
   - *The cell to mark is the closing # of the section:* shift that # and everything to its right one cell right, and write $\dot{\sqcup}$ in the freed cell.
   - *The cell to mark is the opening # of the section:* shift the whole section and everything to its right one cell right, and write $\dot{\sqcup}$ just after the opening #. This branch is an addition, since the slides only shift at the right end of a section. The machines of this lecture need it, because their heads move left of the input.
4. **Repeat.** Walk back to the first # and go to step 1 for the next step.
:::

So the one tape machine accepts exactly the strings the $k$ tape machine accepts, and loops exactly when it loops. Every language a multi-tape machine recognizes is therefore [Turing recognizable](#tm1-recognizable-decidable) in the one tape sense. The simulation pays in time, because every step costs two walks over the whole tape, but it never needs anything a one tape machine lacks.

## Example: A Two-Tape Palindrome Checker {slides:TM3-6} {#tm3-palindrome}

[Slide 6](#slide:TM3-6) asks for a multi-tape machine that checks whether a binary string is a **palindrome**. A palindrome reads the same from both ends: $0110$, $010$ and the empty string are palindromes, and $0100$ is not. With two tapes the plan is short. Copy the input onto tape 2. Move head 1 back to the start of the input while head 2 stays at the end of the copy. Then walk head 1 forwards and head 2 backwards, comparing one pair of symbols per step.

**Given.** Binary input on tape 1, tape 2 blank, both heads on the first cell. The tape has blanks on both sides of the input.

**Find.** A two tape machine that accepts exactly the palindromes over $\{0, 1\}$.

**Method.** Three phases, one state each: $q_0$ copies, $q_1$ rewinds tape 1, $q_2$ compares and erases the copy.

The slides label each edge with two lines, one per tape, such as "T1: 0/0, R" and "T2: B/0, R". The first line means: on tape 1, read $0$, write $0$, move right. These notes write the same label as "T1: 0, 0, R", the read, write, move form of [part 21](#tm2-turing-machine-configurations-and-langua). The slides write the stay move as "-" and the blank as B, so "T2: B/B, -" here is "T2: ⊔, ⊔, S".

{slides:TM3-7..14}

:::steps Building the palindrome machine, slide by slide {#tm3-pal-build}
Each step adds the edges that one slide adds, and the finished machine carries the step numbers as badges.

1. **Copy a 0** ([Slide 7](#slide:TM3-7)). A loop on $q_0$: T1: 0, 0, R and T2: ⊔, 0, R. Tape 1 keeps its $0$, tape 2 gets a $0$, and both heads move on.
2. **Copy a 1** ([Slide 8](#slide:TM3-8)). A second loop on $q_0$: T1: 1, 1, R and T2: ⊔, 1, R.
3. **End of the input** ([Slide 9](#slide:TM3-9)). An edge $q_0 \to q_1$: T1: ⊔, ⊔, L and T2: ⊔, ⊔, S. Head 1 has run off the input, so it steps back onto the last symbol. Head 2 stays on the blank after the copy.
4. **Rewind tape 1** ([Slide 10](#slide:TM3-10)). Two loops on $q_1$: T1: 0, 0, L or T1: 1, 1, L, each with T2: ⊔, ⊔, S. Head 1 walks left over the input and head 2 waits.
5. **Start comparing** ([Slide 11](#slide:TM3-11)). An edge $q_1 \to q_2$: T1: ⊔, ⊔, R and T2: ⊔, ⊔, L. Head 1 has reached the blank left of the input and steps onto the first symbol. Head 2 steps back onto the last symbol of the copy.
6. **Compare a pair** ([Slide 12](#slide:TM3-12)). Two loops on $q_2$: T1: 0, 0, R with T2: 0, ⊔, L, and T1: 1, 1, R with T2: 1, ⊔, L. When the two symbols agree, head 1 moves forwards, and head 2 erases the copy's symbol and moves backwards.
7. **Accept** ([Slide 13](#slide:TM3-13)). An edge $q_2 \to q_A$: T1: ⊔, ⊔, R and T2: ⊔, ⊔, R. Both heads reach a blank in the same step, so every pair agreed.
8. **Reject** ([Slide 14](#slide:TM3-14)). An edge $q_2 \to q_R$ with two labels: T1: 0, 0, S with T2: 1, 1, S, and T1: 1, 1, S with T2: 0, 0, S. The two symbols differ, so the input is not a palindrome.
:::

{{fig:tm3-pal-machine}} collects all eight steps into the finished machine of [Slide 14](#slide:TM3-14).

:::diagram tm3-pal-machine
The two tape palindrome machine of TM3-14, with a numbered badge on each edge for the step that adds it.
:::

:::explain
Start at $q_0$, where the arrow from nowhere enters, and follow the states left to right: $q_0$ copies, $q_1$ rewinds tape 1, $q_2$ compares. Each label has a T1 line and a T2 line, each in the read, write, move form. The green edge into the double circle $q_A$ accepts, and the red edge down to $q_R$ rejects. Find the edge with badge 8: its rules are the only ones in which neither head moves.
:::

On [Slide 14](#slide:TM3-14) the edge to $q_R$ seems to start on the line between $q_1$ and $q_2$. That is a drawing slip: its labels compare a tape 1 symbol with a different tape 2 symbol, which only state $q_2$ does, so the edge leaves $q_2$.

**Check.** A deterministic machine has at most one rule for each state and each pair of symbols read. In $q_0$ the pairs are $(0, \sqcup)$, $(1, \sqcup)$, $(\sqcup, \sqcup)$. In $q_1$ they are $(0, \sqcup)$, $(1, \sqcup)$, $(\sqcup, \sqcup)$. In $q_2$ they are $(0, 0)$, $(1, 1)$, $(\sqcup, \sqcup)$, $(0, 1)$, $(1, 0)$. No pair appears twice in one state, so each step has exactly one rule or none.

Every pair that has no rule makes the machine halt and reject, as the "Halt" entries of [part 20](#tm1-anbn-machine) do. For example $q_2$ reading $(\sqcup, 0)$ would have no rule. It cannot happen, because tape 2 holds a copy of exactly the same length as the input.

### Tracing the Machine on 0110 {slides:TM3-14} {pin:tm3-pal-machine} {#tm3-pal-trace}

A machine you have only read is a machine you have not tested, so run it. The rules come from {{fig:tm3-pal-machine}}; keep it in view while you follow the rows.

{{fig:tm3-pal-phases}} first shows where the two heads stand at the end of each phase on the input $0110$.

:::diagram tm3-pal-phases
The two tapes of the palindrome machine on input 0110 at the end of each phase: after the copy (step 5), after the rewind (step 10) and at acceptance (step 15).
:::

:::explain
Each panel shows tape 1 above tape 2, with the cell under each head in blue. Compare the first two panels: head 2 has not moved, while head 1 has walked back to the start. In the last panel tape 2 is all blank, because $q_2$ erased the copy one symbol at a time. Find the panel in which head 1 stands on the blank left of the input: none does, because that happens at step 9, between the panels.
:::

**Given.** Input $0110$ on tape 1, tape 2 blank, state $q_0$, both heads on the first cell.

**Find.** The run of the machine until it halts, and whether it accepts.

**Method.** In each step, read the pair of symbols under the two heads and apply the one rule of the current state for that pair.

In the table, the tape cell under a head is in square brackets, and $\sqcup$ shows a blank that the run has used. Read the first two rows like this. In step 1 the machine is in $q_0$ and reads $0$ on tape 1 and $\sqcup$ on tape 2. The copy rule writes $0$ on tape 2 and moves both heads right, so head 1 is now on the first $1$. In step 2 it reads $1$ and $\sqcup$, writes $1$ on tape 2 and again moves both heads right.

| Step | State after | Tape 1 after | Tape 2 after | Why |
| :- | :- | :- | :- | :- |
| 1 | $q_0$ | `0[1]10` | `0[⊔]` | $q_0$ reads $(0, \sqcup)$: write $(0, 0)$, move $(R, R)$ |
| 2 | $q_0$ | `01[1]0` | `01[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 3 | $q_0$ | `011[0]` | `011[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 4 | $q_0$ | `0110[⊔]` | `0110[⊔]` | $q_0$ reads $(0, \sqcup)$: write $(0, 0)$, move $(R, R)$ |
| 5 | $q_1$ | `011[0]` | `0110[⊔]` | $q_0$ reads $(\sqcup, \sqcup)$: go to $q_1$, move $(L, S)$ |
| 6 | $q_1$ | `01[1]0` | `0110[⊔]` | $q_1$ reads $(0, \sqcup)$: move $(L, S)$ |
| 7 | $q_1$ | `0[1]10` | `0110[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 8 | $q_1$ | `[0]110` | `0110[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 9 | $q_1$ | `[⊔]0110` | `0110[⊔]` | $q_1$ reads $(0, \sqcup)$: move $(L, S)$ |
| 10 | $q_2$ | `[0]110` | `011[0]` | $q_1$ reads $(\sqcup, \sqcup)$: go to $q_2$, move $(R, L)$ |
| 11 | $q_2$ | `0[1]10` | `01[1]⊔` | $q_2$ reads $(0, 0)$: erase on tape 2, move $(R, L)$ |
| 12 | $q_2$ | `01[1]0` | `0[1]⊔⊔` | $q_2$ reads $(1, 1)$: erase on tape 2, move $(R, L)$ |
| 13 | $q_2$ | `011[0]` | `[0]⊔⊔⊔` | $q_2$ reads $(1, 1)$: erase on tape 2, move $(R, L)$ |
| 14 | $q_2$ | `0110[⊔]` | `[⊔]⊔⊔⊔⊔` | $q_2$ reads $(0, 0)$: erase on tape 2, move $(R, L)$ |
| 15 | $q_A$ | `0110⊔[⊔]` | `⊔[⊔]⊔⊔⊔` | $q_2$ reads $(\sqcup, \sqcup)$: go to $q_A$, move $(R, R)$ |

So the run is 15 steps long and ends in $q_A$.

**Check.** Count the steps by phase, from the machine's structure and not from the rows. For an input of length $n$, $q_0$ makes $n$ copy steps and one exit step, $q_1$ makes $n$ rewind steps and one exit step, and $q_2$ makes $n$ compare steps and one exit step. With $n = 4$ that is $(4 + 1) + (4 + 1) + (4 + 1) = 5 + 5 + 5 = 15$, the number of rows.

**Answer.** The machine **accepts** $0110$ after 15 steps, with tape 1 unchanged and tape 2 blank again.

Look at step 9: head 1 moves left of the first input symbol and reads a blank there. That needs a tape with blanks on both sides of the input. The course states the tape in two ways. [Slide TM1-5](#slide:TM1-5) gives a left end: "If the tape head ever tries to move left from the leftmost cell, then it stays at its current position". [Slide TM2-3](#slide:TM2-3) gives "an infinite tape of blank symbols with the input written at some location". These notes follow TM2-3 for the machines of this lecture, because the palindrome machine and the composite numbers machine later in this part are drawn for it. The palindrome machine is correct only on that tape. With the left end of TM1-5, the move left in step 9 would leave head 1 on the first $0$. The rewind loop of $q_1$ would then fire on that $0$ again and again, and the machine would never halt. The same happens on the input $0$: from step 3 on, $q_1$ reads that $0$ in the first cell and tries to move left at every step.

:::widget tm-run preset=tm3-pal input=0110
Step through the run and name the rule from the figure before each step fires. Then enter 010 and watch $q_2$ compare the middle symbol with itself, and switch the tape to a left end to see $q_1$ loop.
:::

:::pitfall Mistakes with the two-tape machine
- **Reading "-" as "move left".** It is tempting because "-" looks like an arrow. It means stay. If head 2 moved left in step 5, it would leave the blank after the copy and land on its last symbol. Then $q_1$ reads $(0, 0)$ and has no rule for it, so the run on $0110$ would reject at step 6.
- **Rewinding both tapes.** It is tempting to rewind tape 2 in $q_1$ as well, so that both heads start at the left, and then move both heads right in $q_2$. Then the machine compares the input with an identical copy in the same order and accepts every string, $0100$ included. Head 2 must stay at the end of the copy and move left, so that it reads the copy backwards.
:::

### One Step of the Palindrome Machine on One Tape {slides:TM3-4} {#tm3-pal-single-tape}

The routine of [Simulating k Tapes on One Tape](#tm3-single-tape-sim) can now run on a real step of the palindrome machine. Step 4 of the trace is a good one, because both tapes grow in it. Tape 1 grows first, so the shift also moves the whole section of tape 2.

**Given.** The two tapes after step 3 of the trace: tape 1 is `011[0]` and tape 2 is `011[⊔]`, in state $q_0$. On one tape this is

$$
\#\,0\,1\,1\,\dot{0}\,\#\,0\,1\,1\,\dot{\sqcup}\,\#
$$

**Find.** The single tape after the simulator has done step 4.

**Method.** The four steps of the simulation card, with the rule $\delta(q_0, (0, \sqcup)) = (q_0, (0, 0), (R, R))$.

1. **Read.** The walk from the first # to the last # finds the marked symbols $\dot{0}$ in section 1 and $\dot{\sqcup}$ in section 2. The pair read is $(0, \sqcup)$.
2. **Decide.** The rule for $q_0$ and $(0, \sqcup)$ writes $(0, 0)$ and moves $(R, R)$. The new state $q_0$ is not a halting state, so the simulation goes on.
3. **Write and move, tape 1.** Section 1 replaces $\dot{0}$ by $0$. Head 1 moves right, and the cell to its right is the closing # of section 1. So that # and everything after it shift one cell right, and the freed cell gets $\dot{\sqcup}$: $\#\,0\,1\,1\,0\,\dot{\sqcup}\,\#\,0\,1\,1\,\dot{\sqcup}\,\#$.
4. **Write and move, tape 2.** Section 2 replaces $\dot{\sqcup}$ by $0$. Head 2 moves right onto the closing # of section 2. That # shifts one cell right, and the freed cell gets $\dot{\sqcup}$: $\#\,0\,1\,1\,0\,\dot{\sqcup}\,\#\,0\,1\,1\,0\,\dot{\sqcup}\,\#$.

{{fig:tm3-single-step}} shows the tape before the step, after tape 1 grows and after tape 2 grows.

:::diagram tm3-single-step
Step 4 of the palindrome run on the single tape: the tape before the step, after the section of tape 1 grows, and after the section of tape 2 grows.
:::

:::explain
Read the three rows from top to bottom. In each row the dotted cells are the head cells, and an amber cell is a cell the shift has just freed. Follow the second # from row 1 to row 2: it moves one cell right, and the whole of section 2 moves with it. Find the cell that gets the new $\dot{\sqcup}$ in row 3: it is just before the last #.
:::

**Check.** Read the two sections back as tapes. Section 1 is $0110$ with the head on the blank after it, which is tape 1 `0110[⊔]` after step 4 in the trace. Section 2 is $0110$ with the head on the blank after it, which is tape 2 `0110[⊔]`. The tape length also fits. Before the step it held three # marks and two sections of four cells, $3 + 4 + 4 = 11$ cells. It gained one cell per growing section, so it now holds $11 + 2 = 13$, and the final row has 13 cells.

**Answer.** After step 4 the single tape is $\#\,0\,1\,1\,0\,\dot{\sqcup}\,\#\,0\,1\,1\,0\,\dot{\sqcup}\,\#$. Both sections grew by one cell, and the shift for tape 1 carried section 2 along with it.

{slides:TM3-14}

:::question Three runs of the palindrome machine {#tm3-q-pal-runs}
Use the two tape palindrome machine of {{fig:tm3-pal-machine}}. For each input, write the run as a table with one row per step, until the machine halts. Each row gives the state, both tapes with the head cells marked, and the rule that fires. Then say whether it accepts.

- **(a)** The input $0101$.
- **(b)** The input $1101$.
- **(c)** The empty string.
:::

:::solution
**Given.** The machine of {{fig:tm3-pal-machine}}: $q_0$ copies tape 1 onto tape 2, $q_1$ moves head 1 back to the start, $q_2$ compares head 1 with head 2. In $q_2$ head 1 moves right and head 2 moves left. Every input starts on tape 1 with tape 2 blank, both heads on the first cell, state $q_0$. A pair with no rule rejects.

**Find.** (a), (b), (c): the run on each input and whether it accepts.

**Method.** In each step apply the one rule of the current state for the pair read. In the tables a head cell is in square brackets.

**(a) Input $0101$.** Read the first two rows like this. In step 1, $q_0$ reads $(0, \sqcup)$, writes $0$ on tape 2 and moves both heads right. In step 2, $q_0$ reads $(1, \sqcup)$, writes $1$ on tape 2 and moves both heads right.

| Step | State after | Tape 1 after | Tape 2 after | Why |
| :- | :- | :- | :- | :- |
| 1 | $q_0$ | `0[1]01` | `0[⊔]` | $q_0$ reads $(0, \sqcup)$: write $(0, 0)$, move $(R, R)$ |
| 2 | $q_0$ | `01[0]1` | `01[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 3 | $q_0$ | `010[1]` | `010[⊔]` | $q_0$ reads $(0, \sqcup)$: write $(0, 0)$, move $(R, R)$ |
| 4 | $q_0$ | `0101[⊔]` | `0101[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 5 | $q_1$ | `010[1]` | `0101[⊔]` | $q_0$ reads $(\sqcup, \sqcup)$: go to $q_1$, move $(L, S)$ |
| 6 | $q_1$ | `01[0]1` | `0101[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 7 | $q_1$ | `0[1]01` | `0101[⊔]` | $q_1$ reads $(0, \sqcup)$: move $(L, S)$ |
| 8 | $q_1$ | `[0]101` | `0101[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 9 | $q_1$ | `[⊔]0101` | `0101[⊔]` | $q_1$ reads $(0, \sqcup)$: move $(L, S)$ |
| 10 | $q_2$ | `[0]101` | `010[1]` | $q_1$ reads $(\sqcup, \sqcup)$: go to $q_2$, move $(R, L)$ |
| 11 | $q_R$ | `[0]101` | `010[1]` | $q_2$ reads $(0, 1)$: go to $q_R$, move $(S, S)$ |

The first compare already fails: the first symbol is $0$ and the last is $1$.

**(b) Input $1101$.** Steps 1 to 10 copy and rewind as in (a), with the symbols of $1101$:

| Step | State after | Tape 1 after | Tape 2 after | Why |
| :- | :- | :- | :- | :- |
| 1 | $q_0$ | `1[1]01` | `1[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 2 | $q_0$ | `11[0]1` | `11[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 3 | $q_0$ | `110[1]` | `110[⊔]` | $q_0$ reads $(0, \sqcup)$: write $(0, 0)$, move $(R, R)$ |
| 4 | $q_0$ | `1101[⊔]` | `1101[⊔]` | $q_0$ reads $(1, \sqcup)$: write $(1, 1)$, move $(R, R)$ |
| 5 | $q_1$ | `110[1]` | `1101[⊔]` | $q_0$ reads $(\sqcup, \sqcup)$: go to $q_1$, move $(L, S)$ |
| 6 | $q_1$ | `11[0]1` | `1101[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 7 | $q_1$ | `1[1]01` | `1101[⊔]` | $q_1$ reads $(0, \sqcup)$: move $(L, S)$ |
| 8 | $q_1$ | `[1]101` | `1101[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 9 | $q_1$ | `[⊔]1101` | `1101[⊔]` | $q_1$ reads $(1, \sqcup)$: move $(L, S)$ |
| 10 | $q_2$ | `[1]101` | `110[1]` | $q_1$ reads $(\sqcup, \sqcup)$: go to $q_2$, move $(R, L)$ |
| 11 | $q_2$ | `1[1]01` | `11[0]⊔` | $q_2$ reads $(1, 1)$: erase on tape 2, move $(R, L)$ |
| 12 | $q_R$ | `1[1]01` | `11[0]⊔` | $q_2$ reads $(1, 0)$: go to $q_R$, move $(S, S)$ |

The outer pair agrees, then the second symbol $1$ meets the third symbol $0$.

**(c) The empty string.** Tape 1 holds only blanks.

| Step | State after | Tape 1 after | Tape 2 after | Why |
| :- | :- | :- | :- | :- |
| 1 | $q_1$ | `[⊔]⊔` | `[⊔]` | $q_0$ reads $(\sqcup, \sqcup)$: go to $q_1$, move $(L, S)$ |
| 2 | $q_2$ | `⊔[⊔]` | `[⊔]⊔` | $q_1$ reads $(\sqcup, \sqcup)$: go to $q_2$, move $(R, L)$ |
| 3 | $q_A$ | `⊔⊔[⊔]` | `[⊔]⊔⊔` | $q_2$ reads $(\sqcup, \sqcup)$: go to $q_A$, move $(R, R)$ |

Each phase runs its loop zero times and only takes its exit step.

**Check.**

- (a): a palindrome must have equal first and last symbols, and $0101$ starts with $0$ and ends with $1$, so it must fail at the first compare, step 11.
- (b): $1101$ read backwards is $1011$, which differs from $1101$ first in position 2, so it must fail at the second compare, step 12.
- (c): the phase count gives $(0 + 1) + (0 + 1) + (0 + 1) = 1 + 1 + 1 = 3$ steps for length 0, the 3 rows of the table.

**Answer.** (a) The machine **rejects** $0101$ at step 11, on the pair $(0, 1)$. (b) It **rejects** $1101$ at step 12, on the pair $(1, 0)$, after one matching pair. (c) It **accepts** the empty string after 3 steps. That is right, since the empty string reads the same both ways.
:::

{slides:TM3-4}

:::question One compare step on the single tape {#tm3-q-single-tape-step}
After step 10 of the palindrome run on $0110$, tape 1 is `[0]110` and tape 2 is `011[0]`, in state $q_2$. During the run head 1 has visited the blank left of the input and the blank right of it. Head 2 has visited the blank right of the copy. So the single tape of the simulator holds

$$
\#\,\sqcup\,\dot{0}\,1\,1\,0\,\sqcup\,\#\,0\,1\,1\,\dot{0}\,\sqcup\,\#
$$

Simulate step 11 on this single tape: give the tape after each part of the routine, and say whether the tape grows.
:::

:::solution
**Given.** The single tape above: section 1 holds tape 1, $\sqcup\,\dot{0}\,1\,1\,0\,\sqcup$, and section 2 holds tape 2, $0\,1\,1\,\dot{0}\,\sqcup$. The state is $q_2$. The rule for $q_2$ reading $(0, 0)$ is $\delta(q_2, (0, 0)) = (q_2, (0, \sqcup), (R, L))$.

**Find.** The single tape after the simulator has done step 11, and whether it grows.

**Method.** Read the marked symbols in one walk and apply $\delta$. In a second walk, write each new symbol and move each mark. Shift only when a mark would land on a #.

1. **Read.** The first walk finds $\dot{0}$ in section 1 and $\dot{0}$ in section 2, so the pair read is $(0, 0)$.
2. **Decide.** The rule writes $0$ on tape 1 and $\sqcup$ on tape 2, and moves head 1 right and head 2 left. The new state $q_2$ does not halt.
3. **Write and move, tape 1.** Section 1 replaces $\dot{0}$ by $0$ and marks the cell to its right, the $1$. That cell is inside the section, so nothing shifts: $\#\,\sqcup\,0\,\dot{1}\,1\,0\,\sqcup\,\#\,0\,1\,1\,\dot{0}\,\sqcup\,\#$.
4. **Write and move, tape 2.** Section 2 replaces $\dot{0}$ by $\sqcup$ and marks the cell to its left, the second $1$ of the section. That cell is inside the section too, so nothing shifts: $\#\,\sqcup\,0\,\dot{1}\,1\,0\,\sqcup\,\#\,0\,1\,\dot{1}\,\sqcup\,\sqcup\,\#$.

**Check.** Read the sections back as tapes. Section 1 is $\sqcup 0110 \sqcup$ with the head on the first $1$, which is tape 1 `0[1]10` after step 11 of the trace. Section 2 is $011\sqcup\sqcup$ with the head on the second $1$, which is tape 2 `01[1]⊔`. The cell count is unchanged: 3 # marks, 6 cells of section 1 and 5 of section 2, $3 + 6 + 5 = 14$ cells before and after.

**Answer.** After step 11 the single tape is $\#\,\sqcup\,0\,\dot{1}\,1\,0\,\sqcup\,\#\,0\,1\,\dot{1}\,\sqcup\,\sqcup\,\#$. It **does not grow**, because both new marks fall inside their own sections; a left move or the writing of a blank never needs a shift by itself.
:::

## Two Stack Machines {slides:TM3-15} {#tm3-two-stack}

A pushdown automaton from page B has one stack, and it cannot recognize $\{a^nb^nc^n \mid n \ge 1\}$. After the stack has counted the $a$s against the $b$s, nothing is left to count the $c$s. Give the machine a second stack and the picture changes completely.

:::keyidea Two stacks hold one tape
Cut the tape at the head. One stack holds everything to the left of the head, and the other holds the head's cell and everything to its right. Moving the head is then moving one symbol from one stack to the other.
:::

A **two stack machine** is a finite control with two stacks, and in each step it may pop and push on each stack. The slide writes: **The two stacks store the contents of the tape on the left side and right side of the tape head respectively**. These notes call them the left stack and the right stack. The top of the left stack is the cell just left of the head. The top of the right stack is the cell under the head, so the head always reads the top of the right stack.

Take the tape $abc$ with the head on $b$. The left stack holds $a$. The right stack holds $b$ on top and $c$ below it. Reading the right stack from the top down gives $b, c$, the tape from the head to the right. {{fig:tm3-two-stack}} draws this split.

:::diagram tm3-two-stack
A tape cut at the head into two stacks: the left stack holds the cells left of the head, the right stack holds the head cell and the cells to its right, with the head cell on top.
:::

:::explain
The tape is at the top with the head on the blue cell $b$. Follow the dashed arrows down. The cells left of the head go into the left stack. The head cell and the cells to its right go into the right stack. In each stack the top is the cell nearest the head. Find the top of the right stack: it is the blue $b$, the symbol the head reads.
:::

One move of the Turing machine becomes a few pops and pushes. Every symbol here is a symbol of the tape alphabet, and an empty stack stands for blanks.

:::steps Simulating one Turing machine step with two stacks {#tm3-two-stack-steps}
The machine's rule for this step writes $Y$ and moves the head left or right.

1. **Read.** The symbol under the head is the top of the right stack. If the right stack is empty, the head is on a blank, so read $\sqcup$.
2. **Write and move.**
   - *Move right:* pop the top of the right stack (nothing to pop if it is empty) and push $Y$ onto the left stack. The new top of the right stack is the next cell, or a blank if the stack is now empty.
   - *Move left:* pop the top of the right stack (nothing to pop if it is empty) and push $Y$ onto the right stack. Then pop the top of the left stack and push it onto the right stack. If the left stack is empty, push $\sqcup$ instead, because the cell left of the head is a blank.
3. **Repeat.** Go back to step 1 for the next rule, until the machine accepts or rejects.
:::

**Given.** The tape $abc$ with the head on $b$: left stack $a$, right stack $b$ (top) over $c$. Two rules fire in turn: first "write $X$, move right", then "write $Y$, move left".

**Find.** Both stacks after each rule, and the tape they stand for.

**Method.** The steps of the card; the tape is the left stack read from bottom to top, then the right stack read from top to bottom.

1. **Rule 1, write $X$, move right.** Pop $b$ from the right stack, which leaves $c$. Push $X$ onto the left stack, which now holds $a$ with $X$ on top. The head reads $c$, the new top of the right stack.
2. **Rule 2, write $Y$, move left.** Pop $c$ from the right stack and push $Y$ in its place. Pop $X$ from the left stack, which leaves $a$, and push $X$ onto the right stack. The right stack holds $X$ (top) over $Y$.

So after rule 2 the left stack is $a$ and the right stack is $X$ over $Y$.

**Check.** Run the two rules on the tape itself instead of on the stacks. Rule 1 changes $a[b]c$ to $aX[c]$, and rule 2 changes $aX[c]$ to $a[X]Y$. Reading the stacks back gives the left stack $a$, then the right stack from the top, $X$ then $Y$: the tape $aXY$ with the head on $X$, the same.

**Answer.** After the two rules, **the left stack holds $a$ and the right stack holds $X$ on top of $Y$**, which is the tape $aXY$ with the head on $X$.

The other direction is easier. A Turing machine with two tapes can keep one stack on each tape, with the top at the right end of the written part. A push writes one cell further right, and a pop erases the last cell. By [the single tape simulation](#tm3-single-tape-sim), a one tape machine can then do the same. So each kind of machine can simulate the other, and the two recognize the same languages.

The slide writes: **2 stack machine is the subset of single tape machine and vice versa**. Read literally, "subset" says too little: the intended claim is that each machine can simulate the other. These notes follow the slide's next line: **2 stack machine is equivalent to the single tape turing machine**.

:::question Two stacks at both ends of the tape {#tm3-q-two-stack}
A Turing machine has the tape $ab$ with its head on $a$; every other cell is blank. Four rules fire in turn: write $X$ and move left; write $Y$ and move right; write $Z$ and move right; write $W$ and move right. Simulate the four moves with a left stack and a right stack. After each move give both stacks and the tape they stand for, and say which symbol the head reads.
:::

:::solution
**Given.** Tape $ab$, head on $a$, blanks elsewhere. So the left stack is empty and the right stack holds $a$ (top) over $b$. The four rules, in order: write $X$ and move left; write $Y$ and move right; write $Z$ and move right; write $W$ and move right.

**Find.** Both stacks after each of the four moves, the tape and the symbol read.

**Method.** The head reads the top of the right stack ($\sqcup$ if it is empty). Move right: pop the right stack, push the written symbol on the left stack. Move left: pop the right stack and push the written symbol back onto it. Then move the top of the left stack onto the right stack, or push $\sqcup$ if the left stack is empty.

1. **Move 1, write $X$, move left.** Pop $a$ and push $X$: the right stack is $X$ over $b$. The left stack is empty, so the cell left of the head is a blank: push $\sqcup$. The right stack is now $\sqcup$, $X$, $b$ from the top, the left stack is empty, and the head reads $\sqcup$.
2. **Move 2, write $Y$, move right.** Pop $\sqcup$ from the right stack and push $Y$ onto the left stack. The left stack holds $Y$, the right stack holds $X$ over $b$, and the head reads $X$.
3. **Move 3, write $Z$, move right.** Pop $X$ and push $Z$ onto the left stack. The left stack holds $Y$ with $Z$ on top, the right stack holds $b$, and the head reads $b$.
4. **Move 4, write $W$, move right.** Pop $b$ and push $W$ onto the left stack. The left stack holds $Y$, $Z$, $W$ from the bottom, and the right stack is empty, so the head reads $\sqcup$.

Collected, as tapes with the head cell in brackets: move 1 gives $[\sqcup]Xb$, move 2 gives $Y[X]b$, move 3 gives $YZ[b]$, move 4 gives $YZW[\sqcup]$.

**Check.** Run the four rules on the tape directly. Start $[a]b$. Rule 1 writes $X$ over $a$ and moves onto the blank to its left: $[\sqcup]Xb$. Rule 2 writes $Y$ over that blank and moves right: $Y[X]b$. Rule 3 writes $Z$ over $X$: $YZ[b]$. Rule 4 writes $W$ over $b$ and moves onto the blank after it: $YZW[\sqcup]$. All four tapes match the stacks.

**Answer.** After move 4 the **left stack holds $Y$, $Z$, $W$ (with $W$ on top) and the right stack is empty**, so the head reads a blank. The two empty stack cases did the work at the ends of the tape. In move 1 an empty left stack supplied a $\sqcup$. In move 4 an empty right stack meant the head stands on a blank.
:::

## Queue Machines {slides:TM3-16} {#tm3-queue}

A stack gives back the last thing put in. A **queue** gives back the first thing put in, like a line of people at a counter: you join at the back and leave from the front. Putting a symbol in at the back is called **enqueue**, taking the front symbol out is called **dequeue**.

A **queue machine** is a finite control whose only memory is one queue. The slides do not define it; this definition is an addition. In each step the machine dequeues the front symbol. From its state and that symbol it picks a new state and enqueues a string of symbols at the back. At the start the queue holds the input.

The slide says a queue machine **can be simulated using two stacks**. Here is how one queue lives in two stacks, which these notes call In and Out. In takes every new symbol. Out gives the symbols back. When Out is empty and a symbol is wanted, every symbol of In is popped and pushed onto Out, one at a time. That reverses their order, so the oldest symbol ends on top of Out.

The smallest case: enqueue $a$, then $b$. In holds $a$ with $b$ on top, and Out is empty. Now dequeue. Out is empty, so pop $b$ from In and push it onto Out, then pop $a$ and push it onto Out. Out holds $b$ with $a$ on top. Pop $a$: the first symbol in is the first symbol out, as a queue must give.

:::steps A queue in two stacks {#tm3-queue-steps}
In and Out are two stacks, both empty at the start.

1. **Enqueue $x$.** Push $x$ onto In.
2. **Dequeue.**
   - *Out is not empty:* pop the top of Out; that is the front of the queue.
   - *Out is empty and In is not:* pop every symbol of In and push it onto Out, until In is empty. Then pop the top of Out.
   - *Both are empty:* the queue is empty, and there is nothing to dequeue.
:::

**Given.** Two empty stacks In and Out. The operations, in order: enqueue $a$, enqueue $b$, enqueue $c$, dequeue, dequeue.

**Find.** The two symbols dequeued, and both stacks at the end.

**Method.** The card: enqueue pushes onto In; dequeue pops Out, after moving all of In onto Out when Out is empty.

1. **Enqueue $a$, $b$, $c$.** In holds $a$, $b$, $c$ from the bottom, with $c$ on top. Out is empty.
2. **First dequeue.** Out is empty, so move In onto Out: pop $c$ and push it, pop $b$ and push it, pop $a$ and push it. Out holds $c$, $b$, $a$ from the bottom, with $a$ on top. Pop $a$.
3. **Second dequeue.** Out is not empty, so pop its top, $b$. Out now holds only $c$.

So the symbols dequeued are $a$, then $b$, and at the end In is empty and Out holds $c$. {{fig:tm3-queue}} shows the two stacks after each of these three steps.

:::diagram tm3-queue
A queue kept in two stacks, In and Out, after enqueueing a, b, c, after the first dequeue and after the second dequeue.
:::

:::explain
Each panel shows In on the left and Out on the right, with the top of each stack at the top. Compare panel 1 with panel 2: the three symbols have moved from In to Out and now stand upside down, so $a$ is on top of Out. The grey cell is the symbol that the dequeue of that panel took out. Find the panel in which Out was used without a move from In: it is panel 3.
:::

**Check.** A queue gives symbols back in the order they came in, so two dequeues after enqueueing $a$, $b$, $c$ must give $a$ and then $b$, and leave $c$ as the only symbol held. The stacks give $a$, then $b$, and hold only $c$.

**Answer.** The two dequeues give **$a$ and then $b$**, and Out holds $c$ while In is empty.

So a machine with two stacks can do everything a queue machine does: it keeps the queue in its two stacks. By [Two Stack Machines](#tm3-two-stack), a Turing machine can do the same. The slide writes: **Queue machine is equivalent to the turing machine**. The other direction, a queue machine doing what a Turing machine does, is not on the slides; this sketch is an addition. The queue holds the whole tape, with a mark on the head cell and an end marker. To move the head, the machine dequeues symbols and enqueues them again at the back, one full turn of the queue per step. On the way it changes the marked cell.

:::question A queue that refills its Out stack twice {#tm3-q-queue}
A queue is kept in two stacks In and Out, both empty at the start. Run these operations in order: enqueue $a$, enqueue $b$, dequeue, enqueue $c$, dequeue, dequeue. After each operation give the contents of In and Out, and the symbol each dequeue returns.
:::

:::solution
**Given.** Empty stacks In and Out. Operations: enqueue $a$, enqueue $b$, dequeue, enqueue $c$, dequeue, dequeue.

**Find.** In and Out after each operation, and the three symbols dequeued.

**Method.** Enqueue pushes onto In. Dequeue pops Out; when Out is empty, first move every symbol of In onto Out, one pop and one push at a time.

1. **Enqueue $a$.** In holds $a$. Out is empty.
2. **Enqueue $b$.** In holds $a$ with $b$ on top. Out is empty.
3. **Dequeue.** Out is empty, so pop $b$ from In and push it onto Out, then pop $a$ and push it. Out holds $b$ with $a$ on top. Pop $a$, which is returned. In is empty and Out holds $b$.
4. **Enqueue $c$.** Push $c$ onto In. In holds $c$, Out holds $b$.
5. **Dequeue.** Out is not empty, so pop its top, $b$, which is returned. In holds $c$ and Out is empty.
6. **Dequeue.** Out is empty and In is not, so pop $c$ from In and push it onto Out, then pop it from Out: $c$ is returned. Both stacks are empty.

Collected, the symbols returned are $a$, $b$, $c$.

**Check.** A queue returns symbols in the order of their enqueues. The enqueues came in the order $a$, $b$, $c$, so the three dequeues must return $a$, $b$, $c$. Note that $c$ was enqueued before the second dequeue but is still returned after $b$, because $b$ was already in Out.

**Answer.** The dequeues return **$a$, then $b$, then $c$**. Out was refilled from In twice, at operations 3 and 6, and at the end both stacks are empty.
:::

## Random Access Turing Machines {slides:none} {#tm3-ram}

Reading a memory cell by address saves the work of walking a tape head to that cell. Does it let a machine compute more? The course handout lists random access Turing machines for lectures 24 to 26. This supplementary explanation beyond the slides uses one model to show why the same computations can run on a Turing machine.

A **random access Turing machine**, also called a random access machine, has these parts.

- A fixed, finite number of registers, numbered from $R_0$. Each holds one natural number of any size. $R_0$ is the **accumulator**, where arithmetic happens.
- Memory: an endless row of cells $T[1], T[2], T[3], \dots$, each holding one natural number. A cell is reached directly by its number, its address.
- A program: a numbered list of instructions, fixed for the machine.
- A **program counter** (PC): the number of the next instruction to run. It starts at 1.

The input is written in the memory cells $T[1], T[2], \dots$ as numbers. Registers and all other memory cells start at $0$. The programs here use positive addresses for reads and writes. In the instruction table, $j$ is a register number, $c$ is a constant and $s$ is an instruction number.

| Instruction | What it does |
| :- | :- |
| read $j$ | $R_0 := T[R_j]$: copy the memory cell whose address is in $R_j$ into $R_0$ |
| write $j$ | $T[R_j] := R_0$: copy $R_0$ into the memory cell whose address is in $R_j$ |
| store $j$ | $R_j := R_0$ |
| load $j$ | $R_0 := R_j$ |
| load $=c$ | $R_0 := c$ |
| add $j$, add $=c$ | $R_0 := R_0 + R_j$, or $R_0 := R_0 + c$ |
| sub $j$, sub $=c$ | $R_0 := R_0 - R_j$, or $R_0 := R_0 - c$, but $0$ if the result would be negative |
| half | $R_0 := \lfloor R_0 / 2 \rfloor$, half of $R_0$ rounded down |
| jump $s$ | PC $:= s$ |
| jpos $s$ | if $R_0 > 0$ then PC $:= s$ |
| jzero $s$ | if $R_0 = 0$ then PC $:= s$ |
| halt | stop |

A taken jump sets PC to its target. Halt stops the machine. Every other instruction advances PC by 1. For read and write, the address comes from a register, so the program can compute it.

**Given.** $T[1] = 5$ and $T[2] = 3$; all registers start at $0$. The program:

```text
1  load =1
2  store 1
3  read 1
4  store 2
5  load =2
6  store 1
7  read 1
8  add 2
9  halt
```

**Find.** The value in $R_0$ when the machine halts.

**Method.** Start with PC at 1. Apply the rule for the current instruction and advance to the next one until halt.

1. **Instruction 1.** $R_0 := 1$.
2. **Instruction 2.** $R_1 := R_0 = 1$.
3. **Instruction 3.** $R_0 := T[R_1] = T[1] = 5$. The address 1 came from $R_1$.
4. **Instruction 4.** $R_2 := R_0 = 5$.
5. **Instruction 5.** $R_0 := 2$.
6. **Instruction 6.** $R_1 := R_0 = 2$.
7. **Instruction 7.** $R_0 := T[R_1] = T[2] = 3$. The same instruction "read 1" now reads cell 2, because $R_1$ changed.
8. **Instruction 8.** $R_0 := R_0 + R_2 = 3 + 5 = \mathbf{8}$.
9. **Instruction 9.** Halt.

**Check.** The program loads $T[1]$ into $R_2$ and $T[2]$ into $R_0$, then adds, so it computes $T[1] + T[2]$. With the given cells that is $5 + 3 = 8$, the value in $R_0$.

**Answer.** The machine halts with **$R_0 = 8$**, the sum of the two input cells.

{{fig:tm3-ram}} shows the address instruction 7 uses and the value it places in $R_0$.

:::diagram tm3-ram
A random access Turing machine: registers, the program with its program counter, and the memory cells, at the moment "read 1" uses R1 as an address.
:::

:::explain
The program is on the left, with the program counter pointing at instruction 7. Follow the blue arrow from register $R_1$: it holds 2, and the arrow goes to memory cell $T[2]$, which is how "read 1" finds its address. The green arrow then carries the value 3 from $T[2]$ into $R_0$. Find $R_2$: it holds 5, copied from $T[1]$ by instruction 4.
:::

A multi-tape Turing machine can keep the memory, registers and program counter on its tapes or in its finite control. It can then carry out each instruction by scanning those tapes.

1. **Memory.** One tape holds address and value pairs in binary, starting with the input cells. An address absent from the list has value $0$.
2. **Registers.** One tape per register holds its number in binary. There is a fixed number of registers, so a fixed number of tapes is enough.
3. **Program counter.** The program is a fixed, finite list, so the Turing machine keeps PC in its finite control: one group of states for each instruction.
4. **One instruction.** To simulate "read $j$", scan the memory pairs for the address on register tape $R_j$. Copy the value to register tape $R_0$, using $0$ if the scan reaches the end without a match. For [the read at instruction 7](#fig:tm3-ram), the scan passes address 1 and finds address 2 with value 3. A write updates the matching pair or appends one. Loads and stores copy numbers, and addition and subtraction use binary arithmetic. For subtraction, write $0$ when the result would be negative. Halving drops the last binary digit, with an empty result representing $0$. The finite control updates PC for a jump, after testing $R_0$ when required, and stops on halt.

Each routine uses finite scans of finite strings. After it finishes, the simulated memory, registers and PC agree with those of the random access machine. The simulation halts exactly when the simulated machine halts. By [the single tape simulation](#tm3-single-tape-sim), a one tape machine can do the same.

In the other direction, number the cells of a left-ended tape starting at 1. Store each tape symbol as a number in the matching memory cell and use one register for the head position. Use $0$ for the blank so untouched memory already represents blank tape. A fixed program can branch on the state and the symbol code, write the new code and update the position. This gives both models the same computable functions and recognizable languages.

:::question A loop on a random access machine {#tm3-q-ram-loop}
A random access machine has $T[1] = 2$ and all registers at $0$. Run this program to the end. Give the register values after every instruction it executes, and the value of $R_0$ when it halts.

```text
1  load =1
2  store 1
3  read 1
4  store 3
5  load =0
6  store 2
7  load 3
8  jzero 15
9  add 2
10 store 2
11 load 3
12 sub =1
13 store 3
14 jump 7
15 load 2
16 halt
```
:::

:::solution
**Given.** $T[1] = 2$; $R_0$, $R_1$, $R_2$, $R_3$ start at $0$; PC starts at 1. The program of the question: $R_3$ is a counter started at $T[1]$, and $R_2$ a running sum started at $0$.

**Find.** The registers after each executed instruction, and $R_0$ at the halt.

**Method.** Run the instruction that PC names, apply the instruction table, and add 1 to PC unless a jump is taken. "jzero 15" jumps only when $R_0 = 0$; "jump 7" always jumps.

Read the first two rows like this. Instruction 1 puts the constant 1 into $R_0$. Instruction 2 copies $R_0$ into $R_1$, so $R_1$ holds the address 1 for the next read.

| Run | Instruction | $R_0$ | $R_1$ | $R_2$ | $R_3$ | Why |
| :- | :- | :- | :- | :- | :- | :- |
| 1 | 1 load =1 | $1$ | $0$ | $0$ | $0$ | load a constant: $R_0 := 1$ |
| 2 | 2 store 1 | $1$ | $1$ | $0$ | $0$ | copy into $R_1$: $R_1 := R_0 = 1$ |
| 3 | 3 read 1 | $2$ | $1$ | $0$ | $0$ | read memory: $R_0 := T[R_1] = T[1] = 2$ |
| 4 | 4 store 3 | $2$ | $1$ | $0$ | $2$ | copy into $R_3$: $R_3 := R_0 = 2$ |
| 5 | 5 load =0 | $0$ | $1$ | $0$ | $2$ | load a constant: $R_0 := 0$ |
| 6 | 6 store 2 | $0$ | $1$ | $0$ | $2$ | copy into $R_2$: $R_2 := R_0 = 0$ |
| 7 | 7 load 3 | $2$ | $1$ | $0$ | $2$ | load the counter: $R_0 := R_3 = 2$ |
| 8 | 8 jzero 15 | $2$ | $1$ | $0$ | $2$ | $R_0 = 2$, not $0$: no jump, PC $:= 9$ |
| 9 | 9 add 2 | $2$ | $1$ | $0$ | $2$ | add the sum: $R_0 := R_0 + R_2 = 2 + 0 = 2$ |
| 10 | 10 store 2 | $2$ | $1$ | $2$ | $2$ | store the sum: $R_2 := R_0 = 2$ |
| 11 | 11 load 3 | $2$ | $1$ | $2$ | $2$ | load the counter: $R_0 := R_3 = 2$ |
| 12 | 12 sub =1 | $1$ | $1$ | $2$ | $2$ | subtract 1: $R_0 := R_0 - 1 = 2 - 1 = 1$ |
| 13 | 13 store 3 | $1$ | $1$ | $2$ | $1$ | store the counter: $R_3 := R_0 = 1$ |
| 14 | 14 jump 7 | $1$ | $1$ | $2$ | $1$ | always jump: PC $:= 7$ |
| 15 | 7 load 3 | $1$ | $1$ | $2$ | $1$ | load the counter: $R_0 := R_3 = 1$ |
| 16 | 8 jzero 15 | $1$ | $1$ | $2$ | $1$ | $R_0 = 1$, not $0$: no jump, PC $:= 9$ |
| 17 | 9 add 2 | $3$ | $1$ | $2$ | $1$ | add the sum: $R_0 := R_0 + R_2 = 1 + 2 = 3$ |
| 18 | 10 store 2 | $3$ | $1$ | $3$ | $1$ | store the sum: $R_2 := R_0 = 3$ |
| 19 | 11 load 3 | $1$ | $1$ | $3$ | $1$ | load the counter: $R_0 := R_3 = 1$ |
| 20 | 12 sub =1 | $0$ | $1$ | $3$ | $1$ | subtract 1: $R_0 := R_0 - 1 = 1 - 1 = 0$ |
| 21 | 13 store 3 | $0$ | $1$ | $3$ | $0$ | store the counter: $R_3 := R_0 = 0$ |
| 22 | 14 jump 7 | $0$ | $1$ | $3$ | $0$ | always jump: PC $:= 7$ |
| 23 | 7 load 3 | $0$ | $1$ | $3$ | $0$ | load the counter: $R_0 := R_3 = 0$ |
| 24 | 8 jzero 15 | $0$ | $1$ | $3$ | $0$ | $R_0 = 0$: jump, PC $:= 15$ |
| 25 | 15 load 2 | $3$ | $1$ | $3$ | $0$ | load the sum: $R_0 := R_2 = 3$ |
| 26 | 16 halt | $3$ | $1$ | $3$ | $0$ | stop |

**Check.** The loop adds the counter to the sum and then lowers the counter by 1, until the counter is $0$. So it computes $T[1] + (T[1] - 1) + \dots + 1$. For $T[1] = 2$ that is $2 + 1 = 3$. The same sum from the formula $n(n + 1)/2$ with $n = 2$ is $2 \times 3 / 2 = 6 / 2 = 3$.

**Answer.** The machine executes 26 instructions and halts with **$R_0 = 3$**. "jzero 15" fell through twice, while the counter was 2 and then 1, and jumped once, when the counter reached 0.
:::

{slides:TM3-5}

:::question Comparing three blocks on two tapes {#tm3-q-t11-4}
From Tutorial 11, Question 4. Design a multi-tape Turing machine for $L_5 = \{a^n b^n c^n\}$.
:::

:::solution
**Given.** The input alphabet is $\{a,b,c\}$. Read the exponent as a nonnegative integer, so $n=0$ gives $\varepsilon$. The traces use `aabbcc` and `aabbc`. Use two tapes with separate heads, both starting at cell 0. Tape 1 holds the input. Tape 2 starts blank.

**Find.** A multitape decider for $L_5$.

**Method.** Record one work mark for each a. Walk left over the marks while reading b's, then right over the same marks while reading c's.

Tape 1 is read without changes. Tape 2 uses the blank $\sqcup$, a left marker `#`, and a count mark `1`. The start and halting states are `Start`, `Accept` and `Reject`. The move pair orders the input head first and the work head second. S means stay on the current cell.

| State | Read (tapes 1, 2) | Next state | Write on tape 2 | Move pair | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | $a,\sqcup$ | `Count` | `#` | S, R | Reserve the left end of the work area. |
| `Start` | $\sqcup,\sqcup$ | `Accept` | $\sqcup$ | S, S | The input is empty. |
| `Count` | $a,\sqcup$ | `Count` | `1` | R, R | Save a mark for the next a. |
| `Count` | $b,\sqcup$ | `CheckB` | $\sqcup$ | S, L | Put the work head on the last mark. |
| `CheckB` | $b,1$ | `CheckB` | `1` | R, L | Account for a b while preserving its mark for the c scan. |
| `CheckB` | $c,\#$ | `CheckC` | `#` | S, R | The b block consumed the count, so turn around. |
| `CheckC` | $c,1$ | `CheckC` | `1` | R, R | Account for a c. |
| `CheckC` | $\sqcup,\sqcup$ | `Accept` | $\sqcup$ | S, S | The c block and the marks ended together. |
| Any other pair in a nonhalting state | anything else | `Reject` | same work symbol | S, S | A block is out of order or its count is wrong. |

The input and work columns show head cells after each move, numbered from 0. Move 1 writes `#` and advances the work head to cell 1 while the input head stays on the first a. Move 2 writes the mark for that a and moves both heads right.

| Move | State | Input head | Work head | Work tape | Why |
| -: | :- | -: | -: | :- | :- |
| 0 | `Start` | 0 | 0 | $\sqcup$ | Both heads start at cell 0. |
| 1 | `Count` | 0 | 1 | `#` | Put down the left marker. |
| 2 | `Count` | 1 | 2 | `#1` | Record the first a. |
| 3 | `Count` | 2 | 3 | `#11` | Record the second a. |
| 4 | `CheckB` | 2 | 2 | `#11` | The first b waits while the work head turns onto a mark. |
| 5 | `CheckB` | 3 | 1 | `#11` | Consume the first b. |
| 6 | `CheckB` | 4 | 0 | `#11` | Consume the second b. |
| 7 | `CheckC` | 4 | 1 | `#11` | The first c and the marker appear together. |
| 8 | `CheckC` | 5 | 2 | `#11` | Consume the first c. |
| 9 on `aabbcc` | `CheckC` | 6 | 3 | `#11` | Consume the second c. |
| 10 on `aabbcc` | `Accept` | 6 | 3 | `#11` | Both heads read blank. |
| 9 on `aabbc` | `Reject` | 5 | 2 | `#11` | The input head reads blank while a mark remains. |

The runs share moves 0 to 8. For a general nonempty accepted input, `Count` first sees one or more a's and then a b. Otherwise it has no way to reach `CheckB`. Every b moves the work head left by one mark. A premature c finds a mark, and an extra b finds `#`. Both cases reject. The transition into `CheckC` requires a c when the left marker is reached. That scan accepts only if the next input blank coincides with the first work blank. Too few c's leave a mark, and too many c's reach a work blank while a c remains. A symbol from an earlier block or a missing block also leaves a pair without a continuing rule. Thus nonempty acceptance forces the required order and equal positive counts. Conversely the three blocks of $a^n b^n c^n$ with $n>0$ drive the three scans to their expected boundaries. A move that leaves the input head in place either halts or switches to the next scan. All other nonhalting moves advance over the finite input, so the machine halts.

**Check.** Read the inputs as blocks without the work tape. The first has lengths $(2,2,2)$. The second has lengths $(2,2,1)$. Treating the end of the input as sufficient in `CheckC` would accept the second word even though its c block is short.

**Answer.** The two-tape decider accepts $a^n b^n c^n$ for $n\ge 0$. It accepts `aabbcc` and rejects `aabbc`.
:::

## Quick Revision: Multi-tape, Two Stack and Queue Machines {slides:none} {#tm3-rev-variants}

:::recap Models of this chapter {#tm3-rev-models}
| Model | What it adds | How a one tape TM keeps up | Where |
| :- | :- | :- | :- |
| $k$ tape TM | $k$ tapes, each head moves L, R or ==S (stay)== | tapes side by side between ==#== marks, head cells ==marked== | [Multi-tape](#tm3-multitape) |
| two stack machine | two stacks | left stack holds cells ==left of the head==, right stack holds the head cell (==on top==) and cells to its right | [Two stacks](#tm3-two-stack) |
| queue machine | one queue | the queue lives in ==two stacks== | [Queue](#tm3-queue) |
| random access TM | registers and memory read ==by address== | memory as a list of address, value pairs on a tape | [Random access](#tm3-ram) |
:::

:::recap Facts to recall {#tm3-rev-facts}
- A $k$ tape transition: $\delta : Q \times$ ==$\Gamma^k$== $\to Q \times \Gamma^k \times$ ==$\{L, R, S\}^k$==. [Transition function](#tm3-multitape-delta)
- When a head moves onto the closing # of its section, the simulator ==shifts everything to the right== one cell and writes ==a marked blank== in the freed cell. [Simulation](#tm3-single-tape-sim)
- The palindrome machine runs $q_0$ ==copy==, $q_1$ ==rewind tape 1==, $q_2$ ==compare==; on a palindrome of length $n$ each phase takes ==$n + 1$== steps. [Trace](#tm3-pal-trace)
- In $q_1$, head 1 reads the blank ==left of the input==, so the machine needs the tape of [Slide TM2-3](#slide:TM2-3). [Trace](#tm3-pal-trace)
- In a queue kept in stacks In and Out, a dequeue with Out empty first ==moves all of In onto Out==. [Queue](#tm3-queue)
- "read $j$" sets $R_0$ to ==$T[R_j]$==. [Random access](#tm3-ram)
:::

# Nondeterministic Turing Machines {slides:TM3-17} {#tm3-ntm-chapter}

Every machine so far has exactly one thing to do at each step. This chapter lets a machine choose among several moves, as a nondeterministic finite automaton (NFA) chooses on page A. It asks what such a machine accepts, and how an ordinary machine can do the same work.

## Machines That May Choose Their Move {slides:TM3-17} {#tm3-ntm}

Suppose a machine has to decide whether a number is composite: whether it has a factor other than 1 and itself. A deterministic machine has to search for a factor, for example by trying the candidates one after another. A machine that could simply guess the right factor and then check it would be far simpler to design. A nondeterministic machine is such a guesser.

[Slide 17](#slide:TM3-17) shows the difference on one state. In the deterministic machine, state A reading $b$ has one rule: write $c$, move right, go to B. In the nondeterministic machine, state A reading $b$ has three rules:

- write $c$, move right, go to D;
- write $d$, move left, go to B;
- write $e$, move right, go to C.

The machine may follow any one of them. {{fig:tm3-ntm-choice}} redraws both.

:::diagram tm3-ntm-choice
One state of a deterministic TM with a single rule on b, beside one state of a nondeterministic TM with three rules on b (TM3-17).
:::

:::explain
On the left, state A has one edge, labelled $b, c, R$, so reading $b$ has one outcome. On the right, the edge from A labelled $b$ splits into three, and each branch gives its own write and move before it reaches D, B or C. Find the branch that moves the head left: it writes $d$ and goes to B.
:::

A **deterministic Turing machine** (DTM) is the machine of [part 20](#tm1-formal-definition): one rule, or none, for each state and symbol. A **nondeterministic Turing machine** (NTM) may have several. The slides also write nondeterministic TM (NDTM).

:::keyidea What nondeterminism means
An NTM may have several moves from one configuration, and it accepts a string when at least one sequence of choices leads to the accept state. Think of it as a machine that always guesses right, if a right guess exists.
:::

### One Configuration or Several {slides:TM3-18} {#tm3-ntm-next}

A configuration is a snapshot of the machine: the state, the tape and the head position, written $uqv$ with the head on the first symbol of $v$ ([part 21](#tm2-configurations)). The slide writes: **from any configuration C, M can only move to a unique configuration C\`**, where C\` is the slide's way of writing $C'$, the next configuration. This C is a configuration, not the state C of the machine below. That is the deterministic case. In the nondeterministic variant, the machine **can move to multiple configurations**.

Take the tape $x\,b\,y$ with the head on $b$, in state A, so the configuration is $x\,A\,b\,y$. The deterministic machine of {{fig:tm3-ntm-choice}} has one next configuration, $x\,c\,B\,y$: it wrote $c$ and moved right. The nondeterministic machine has three:

- $x\,c\,D\,y$: it wrote $c$ and moved right, into D;
- $B\,x\,d\,y$: it wrote $d$ and moved left onto $x$, into B;
- $x\,e\,C\,y$: it wrote $e$ and moved right, into C.

Each choice starts its own **branch** of the computation: one possible run, made of one choice at every step.

### The Transition Function of an NTM {slides:TM3-19} {#tm3-ntm-delta}

A deterministic transition function gives one triple (state, symbol to write, move) for each state and symbol. An NTM needs to give a set of triples, possibly with several in it, possibly with none. The slide writes: **NTM is defined in the same way as a deterministic TM, except for the transition function**. So an NTM is the same 7 tuple $(Q, \Sigma, \Gamma, \delta, q_0, q_A, q_R)$ as in [part 20](#tm1-formal-definition), and only $\delta$ changes.

The new $\delta$ uses the **power set**. For a set $S$, the power set $2^S$ is the set of all subsets of $S$. For example, if $S = \{1, 2\}$ then $2^S = \{\emptyset, \{1\}, \{2\}, \{1, 2\}\}$, which has $2 \times 2 = 4$ members. The transition function of an NTM is

$$
\delta : Q \times \Gamma \to 2^{Q \times \Gamma \times \{L, R\}}
$$

So $\delta(q, X)$ is a set of triples $(q', Y, D)$, and each triple is one move the machine may make. For state A of {{fig:tm3-ntm-choice}}:

$$
\delta(A, b) = \{(D, c, R),\ (B, d, L),\ (C, e, R)\}
$$

For the deterministic machine the same pair has a single triple, $(B, c, R)$, which is the set $\{(B, c, R)\}$ with one member. In the slide's words: **from a single (state, symbol) pair the machine can have multiple transitions**. When $\delta(q, X) = \emptyset$, the branch has no move and halts; like a missing rule in [part 20](#tm1-anbn-machine), it counts as a reject.

### An Example NTM {slides:TM3-20} {#tm3-ntm-example}

[Slide 20](#slide:TM3-20) gives a small NTM over the input alphabet $\{a\}$, with no language stated. Its states are A (the start), B, C, D and two halting states. The slide names the halting states A1 and R1 and draws no double circle; their names say accept and reject, so these notes call them $q_A$ and $q_R$. {{fig:tm3-ntm-example}} redraws it.

:::diagram tm3-ntm-example
The NTM of TM3-20: from A, reading a, the machine may go to B or to C.
:::

:::explain
Start at A, where the arrow from nowhere enters. The two edges that leave A labelled $a, a, R$ are the choice: one goes up to B and one down to C. Follow B and D: they pass the head right over $a$s, one at a time, back and forth between the two states. Find the three edges into $q_A$: they leave A, C and D, each on a blank.
:::

The only choice in the machine is at A reading $a$: $\delta(A, a) = \{(B, a, R), (C, a, R)\}$. Every other pair has one rule or none. So on input $aa$ there are two branches:

| Branch | Configurations | Ends |
| :- | :- | :- |
| via C | $A\,aa$, then $a\,C\,a$ | C reads $a$, has no rule, and rejects |
| via B | $A\,aa$, then $a\,B\,a$, then $aa\,D\,\sqcup$, then $aa\sqcup q_A\sqcup$ | D reads $\sqcup$ and accepts |

One branch accepts, so the NTM accepts $aa$. The branch via C rejecting changes nothing, because one accepting branch is enough.

### Configuration Graphs {slides:TM3-21} {#tm3-config-graphs}

Write every configuration of a run as a node, and draw an arrow from each configuration to each configuration it can move to in one step. The picture is the run's configuration graph. For a deterministic machine every node has one arrow out, or none at the end, so the picture is a single path. For an NTM a node can have several arrows out, so the picture branches. {{fig:tm3-config-graphs}} redraws the two pictures of [Slide 21](#slide:TM3-21).

:::diagram tm3-config-graphs
Configuration graphs of a DTM (a single path from C start to C accept) and of an NTM (branching paths, one reaching C accept and two reaching C reject), as on TM3-21.
:::

:::explain
On the left, follow the DTM from $C_{start}$: there is never a choice, and the path ends at $C_{accept}$. On the right, $C_{start}$ has two arrows out, so the NTM's run branches at once. Look at the middle node of the third row: two arrows come into it, so two different branches reach the same configuration. Find the one path on the right that ends in $C_{accept}$: it goes down the left side.
:::

The NTM picture is a graph, not a tree. Two branches can reach the same configuration, and the graph draws that configuration once, with two arrows into it. The NTM's graph has one path to $C_{accept}$ and two paths to $C_{reject}$, and it accepts, because one path is enough.

### Building a Configuration Graph {slides:TM3-22} {#tm3-config-graph-build}

[Slide 22](#slide:TM3-22) builds a real configuration graph from a part of an NTM. It shows states Q, P, R, S, T and U and some of their rules. The arrows without a label that leave the drawn states are rules on other symbols, which this run never uses. {{fig:tm3-config-graph-22}} redraws the machine and the graph.

:::diagram tm3-config-graph-22
Part of an NTM (left) and the first levels of its configuration graph from ccQabbc (right), as on TM3-22.
:::

:::explain
On the left, find state Q: reading $a$ it has two rules, $a, X, R$ to P and $a, Y, L$ to S. On the right, start at the top node $ccQabbc$ and follow its two arrows down: one for each of those rules. In every node the state letter stands just left of the symbol under the head. Find the node in which S has just moved left: it is $TcZYbbc$, with T at the very left.
:::

The slide names one state R, the same letter as the move right. In a rule such as $(R, Y, R)$ the first R is the state and the last R is the move.

**Given.** The rules of the machine part: Q reading $a$: $(P, X, R)$ or $(S, Y, L)$; P reading $b$: $(R, Y, R)$; S reading $c$: $(T, Z, L)$ or $(U, w, R)$. The start configuration $ccQabbc$: tape $ccabbc$, state Q, head on the $a$.

**Find.** Every configuration the graph shows, with the rule that gives it.

**Method.** To apply a rule $(q', Y, D)$ to a configuration, replace the symbol under the head by $Y$. Then move the state letter one place in direction $D$, so that it stands just left of the new head cell.

1. **Q, first rule $(P, X, R)$.** Replace $a$ by $X$ and move right: $ccXPbbc$, head on the first $b$.
2. **Q, second rule $(S, Y, L)$.** Replace $a$ by $Y$ and move left: $cScYbbc$, head on the second $c$.
3. **P, rule $(R, Y, R)$, from $ccXPbbc$.** Replace $b$ by $Y$ and move right: $ccXYRbc$.
4. **S, first rule $(T, Z, L)$, from $cScYbbc$.** Replace $c$ by $Z$ and move left: $TcZYbbc$, head on the first $c$.
5. **S, second rule $(U, w, R)$, from $cScYbbc$.** Replace $c$ by $w$ and move right: $cwUYbbc$, head on $Y$.

**Check.** No move in this run leaves the six cells of the tape, so every configuration must hold exactly six tape symbols and one state letter. Each of the five configurations has seven letters, with one state among them. A mistake that dropped or doubled a symbol would break this count.

**Answer.** The graph has the start $ccQabbc$; its two children **$ccXPbbc$ and $cScYbbc$**; the child $ccXYRbc$ of the first; and the two children $TcZYbbc$ and $cwUYbbc$ of the second.

The slide prints the written symbols X, Y and Z in lower case inside the configurations ($ccxPbbc$, $cScybbc$, $Tczybbc$), while its edges write them in capitals. They are the same symbols; these notes keep the capitals of the edges. The small curved arrow above each state letter on the slide only points at the state.

### Accepting by Some Path {slides:TM3-23} {#tm3-ntm-accept}

A deterministic machine has one run, so "accepts" means that run ends in $q_A$. An NTM has many runs on the same input, so accepting needs a new rule. The slide writes: **Acceptance criterion: The machine accepts if some sequence of transitions leads to an accept state**. "Some" means at least one: the other branches may reject or run forever. That is how [the example NTM](#tm3-ntm-example) accepts $aa$.

{slides:TM3-24}

[Slide 24](#slide:TM3-24) states this with the graph. For a Turing machine $M$ and an input $x$, the **configuration graph** $G_{M,x}$ is this graph:

- its nodes are the configurations of $M$ on input $x$;
- there is an arrow from a configuration $C_1$ to a configuration $C_2$ when $M$ can go from $C_1$ to $C_2$ in one step on input $x$.

So the graph is a picture of everything $M$ can do on $x$. A **computation path** is a path in $G_{M,x}$ that starts at the start configuration. The slide's rule: $M$ accepts $x$ **if and only if there is a path from the start configuration to an accept configuration in** $G_{M,x}$. In the table of [the example NTM](#tm3-ntm-example), the branch via B is such a path for $M$ the example NTM and $x = aa$.

### Properties of the Configuration Graph {slides:TM3-25} {#tm3-config-graph-properties}

The number of arrows that leave a node is its **outdegree**. It tells you at once whether the machine has a choice there.

- **Deterministic $M$: outdegree at most one.** One rule or none per state and symbol gives at most one next configuration. **Nondeterministic $M$: the outdegree can be larger.** The slide says it "can be arbitrary", meaning it depends on the machine; at A reading $b$ in {{fig:tm3-ntm-choice}} it is 3. For one machine it never exceeds the number of triples in $Q \times \Gamma \times \{L, R\}$, because $\delta$ gives a set of such triples (this bound is an addition).
- **Outdegree zero exactly at the end of a branch.** The slide says a node has outdegree zero **if and only if it corresponds to an accept or reject configuration**. A configuration with no rule counts as a reject configuration here, by the convention of [part 20](#tm1-anbn-machine). In the example NTM, $a\,C\,a$ has no rule, so it has outdegree zero.
- **Finite when the tape is bounded.** In general $G_{M,x}$ can be infinite, because the tape can grow without end. If the machine only ever uses $s$ cells, there are at most $\lvert Q \rvert \times s \times \lvert \Gamma \rvert^s$ configurations: a state, a head position and one symbol per cell. This count is an addition. For the example NTM, $\lvert Q \rvert = 6$ (A, B, C, D, $q_A$, $q_R$) and $\Gamma = \{a, \sqcup\}$; with $s = 3$ cells that is $6 \times 3 \times 2^3 = 18 \times 8 = 144$ configurations at most.
- **Only the reachable part matters.** By definition $G_{M,x}$ contains all possible configurations. The slide writes: **we will usually be interested in only those configurations in $G_{M,x}$ that are reachable from the start configuration**. Of the 144 configurations above, the run on $aa$ reaches only five: $A\,aa$, $a\,B\,a$, $a\,C\,a$, $aa\,D\,\sqcup$ and $aa\sqcup q_A\sqcup$.

### Accept, Reject or Loop {slides:TM3-26} {#tm3-ntm-outcomes}

A deterministic machine on one input does one of three things: accepts, rejects or runs forever, which is called looping. An NTM has many branches, so the slide says how the branches combine into one outcome.

- **Accept:** if any branch of the computation accepts, the NTM accepts.
- **Reject:** if all branches halt and reject, the NTM rejects. "All" matters: no branch accepts, and every branch halts.
- **Loop:** otherwise the computation goes on: no branch accepts, and some branches are infinite.

Here is a small NTM that loops. State $q_0$ reading $\sqcup$ has two rules: $(q_0, \sqcup, R)$ and $(q_R, \sqcup, R)$. On the empty input, one branch takes the second rule at once and rejects. Another branch takes the first rule at every step and walks right over blanks forever. No branch accepts and not every branch halts, so this NTM loops on the empty input.

This gives two senses of "not accepting", as for a DTM. The NTM **rejects** $w$ when every branch halts and none accepts. It **does not accept** $w$ when it rejects or loops. The language $L(N)$ of an NTM $N$ is the set of strings it accepts, and $N$ recognizes $L(N)$.

:::pitfall Combining branches the wrong way
- **"Some branch rejects, so the NTM rejects."** It is tempting because a DTM rejects as soon as its one run rejects. On $aa$, the branch via C of the example NTM rejects, but the branch via B accepts, so the NTM accepts.
- **"An infinite branch means the NTM loops."** An infinite branch decides the outcome only when no branch accepts. In the looping example above, add the rule $(q_A, \sqcup, R)$ to $q_0$ reading $\sqcup$: the walking branch still runs forever, but now one branch accepts, so the NTM accepts.
:::

## Every NTM Has an Equivalent DTM {slides:TM3-27} {#tm3-ntm-equivalence}

A real computer cannot guess. If NTMs recognized some language no DTM recognizes, no real computer could recognize that language. The slide says this never happens: **Every NTM has an equivalent DTM**. Equivalent here means it accepts exactly the same strings. The approach, from [Slide 27](#slide:TM3-27):

- **Simulate N**: build a DTM that imitates the NTM $N$ step by step;
- **simulate all branches of computation**, not just one, since the DTM cannot know which choice is right;
- **search for any way N can accept**, and accept as soon as one branch does.

{slides:TM3-28}

The slide writes: **The class of languages accepted by deterministic TMs is the same as the class of languages accepted by nondeterministic TMs**. "Accepted" here means recognized: the claim is that both classes equal the Turing recognizable languages of [part 20](#tm1-recognizable-decidable). It has two directions.

- **Every DTM is an NTM.** This direction is trivial, in the slide's word: a DTM rule $\delta(q, X) = (p, Y, D)$ is the NTM rule $\delta(q, X) = \{(p, Y, D)\}$, a set with one triple.
- **Every NTM $N$ has a DTM $M$ with $L(M) = L(N)$.** The slide gives a rough sketch of the design of $M$: a breadth first search of the configuration graph $G_{N,x}$.

### The Breadth First Search Simulation {slides:TM3-28} {pin:tm3-bfs} {#tm3-bfs}

The DTM $M$ must look at every branch of $N$, but it can only do one thing at a time. **Breadth first search** (BFS) is an order in which to visit the configurations. Level 0 is the start configuration, level 1 holds all configurations one step away, level 2 all configurations two steps away, and so on. BFS visits level 0, then all of level 1, then all of level 2, and so on. Visiting level by level is what the slide calls traversing the graph **in a level wise manner**.

To keep the order, $M$ uses a **queue data structure**, the first in, first out list of [Queue Machines](#tm3-queue). A configuration waits in the queue until $M$ takes it out, and it was put in after everything of the level above.

:::steps The BFS simulation of an NTM N on input x {#tm3-bfs-steps}
$M$ is deterministic. It keeps a queue of configurations of $N$ on a tape of its own.

1. **Start.** Put the start configuration of $N$ on $x$ into the queue.
2. **Empty queue?** If the queue is empty, halt and reject: every configuration reachable from the start has been visited and none accepts.
3. **Take one configuration.** Dequeue the configuration at the front of the queue.
   - *It is an accept configuration:* halt and accept.
   - *It is a reject configuration, or has no rule:* it has no children; add nothing.
   - *Otherwise:* work out every configuration it can move to in one step, its children, and enqueue all of them.
4. **Repeat.** Go back to step 2.
:::

The slide says $M$ accepts when "an accept configuration is encountered at any stage". These notes test each configuration when it is dequeued, which is a convention: testing when it is enqueued finds the same answer a little sooner.

**Given.** The NTM of {{fig:tm3-ntm-example}} and the input $x = aa$. The only choice: A reading $a$ may go to B or to C; these notes enqueue the child via B first.

**Find.** The run of $M$: the queue after each dequeue, and the outcome.

**Method.** The steps of the card. Configurations are numbered in the order they enter the queue, from $C_0$.

Read the first two rows like this. In iteration 1, $M$ dequeues the start $C_0 = A\,aa$. It is not halting, and A reading $a$ has two rules, so both children $C_1$ and $C_2$ go into the queue. In iteration 2, $M$ dequeues $C_1 = a\,B\,a$; B reading $a$ has one rule, so one child, $C_3$, goes in at the back, behind $C_2$.

| Iteration | Dequeued | Children enqueued | Queue after | Why |
| :- | :- | :- | :- | :- |
| 1 | $C_0 = A\,aa$ | $C_1 = a\,B\,a$, $C_2 = a\,C\,a$ | $C_1, C_2$ | A reading $a$: two rules |
| 2 | $C_1 = a\,B\,a$ | $C_3 = aa\,D\,\sqcup$ | $C_2, C_3$ | B reading $a$: one rule, to D |
| 3 | $C_2 = a\,C\,a$ | none | $C_3$ | C reading $a$: no rule, a reject |
| 4 | $C_3 = aa\,D\,\sqcup$ | $C_4 = aa\sqcup q_A\sqcup$ | $C_4$ | D reading $\sqcup$: one rule, to $q_A$ |
| 5 | $C_4 = aa\sqcup q_A\sqcup$ | none | $C_4$ is accepting | $M$ halts and accepts |

{{fig:tm3-bfs}} draws the same run as a tree with these numbers, beside the queue.

:::diagram tm3-bfs
The BFS simulation on the NTM of TM3-20 with input aa: the computation tree with configurations numbered in queue order (left) and the queue after each iteration (right).
:::

:::explain
On the left, the tree has one level per step of $N$, and each node carries its number $C_0$ to $C_4$. Read the levels from the top: level 1 holds $C_1$ and $C_2$, because A had a choice. The red node $C_2$ has no children, and the green node $C_4$ is the accept configuration. On the right, follow the queue down one row per iteration: the front is on the left. Find the iteration in which the queue holds only $C_3$: it is the row after iteration 3.
:::

**Check.** The branch run directly in [the example NTM](#tm3-ntm-example) goes $A\,aa$, $a\,B\,a$, $aa\,D\,\sqcup$, $aa\sqcup q_A\sqcup$. BFS must find that same accept configuration at the same depth, level 3, and $C_4$ is at level 3 (its parent $C_3$ is at level 2, its grandparent $C_1$ at level 1). A wrong child at any step would put a different configuration there.

**Answer.** $M$ **accepts** $aa$ after 5 iterations, so it agrees with $N$.

So $M$ accepts exactly when some branch of $N$ accepts. If $N$ loops, some branch never ends, the queue never empties, and $M$ runs forever as well. If every branch of $N$ halts, the queue empties after finitely many iterations. The reason, an addition to the slides: each configuration has only finitely many children, so a tree in which every branch ends is finite. So $M$ rejects exactly when $N$ rejects, and $L(M) = L(N)$.

{pin:none}

:::pitfall Reading the simulation wrong
- **"M rejects when it dequeues a reject configuration."** It is tempting because a DTM rejects there. In the run on $aa$, $C_2$ is a reject configuration, and $M$ simply moves on to $C_3$; it rejects only when the whole queue is empty.
- **"M follows one branch to its end, then the next."** That is a depth first order, and BFS does not do it. BFS finishes a level before it starts the next one: in the table, both children of $C_0$ are dequeued before any grandchild.
:::

:::question The BFS simulation when every branch halts {#tm3-q-bfs-reject}
Run the BFS simulation of the NTM of {{fig:tm3-ntm-example}} on the input $aaa$. Give the queue after each iteration, and say whether the DTM accepts, rejects or runs forever. Enqueue the child via B before the child via C.
:::

:::solution
**Given.** The NTM of {{fig:tm3-ntm-example}}. Every rule writes the symbol it reads and moves right. A reading $a$ goes to B or to C, and A reading $\sqcup$ goes to $q_A$. B reading $a$ goes to D, and B reading $\sqcup$ goes to $q_R$. D reading $a$ goes to B, and D reading $\sqcup$ goes to $q_A$. C reading $\sqcup$ goes to $q_A$. Input $aaa$.

**Find.** The queue after each iteration and the outcome of the DTM.

**Method.** BFS: dequeue the front configuration; accept if it is accepting; enqueue all its children; reject when the queue is empty.

Read the first two rows like this. In iteration 1, the start $C_0 = A\,aaa$ is dequeued; A reading $a$ has two rules, so $C_1$, the child via B, and $C_2$, the child via C, are enqueued. In iteration 2, $C_1 = a\,B\,aa$ is dequeued; B reading $a$ has one rule, so $C_3$ is enqueued behind $C_2$.

| Iteration | Dequeued | Children enqueued | Queue after | Why |
| :- | :- | :- | :- | :- |
| 1 | $C_0 = A\,aaa$ | $C_1 = a\,B\,aa$, $C_2 = a\,C\,aa$ | $C_1, C_2$ | A reading $a$: two rules |
| 2 | $C_1 = a\,B\,aa$ | $C_3 = aa\,D\,a$ | $C_2, C_3$ | B reading $a$: to D |
| 3 | $C_2 = a\,C\,aa$ | none | $C_3$ | C reading $a$: no rule, a reject |
| 4 | $C_3 = aa\,D\,a$ | $C_4 = aaa\,B\,\sqcup$ | $C_4$ | D reading $a$: to B |
| 5 | $C_4 = aaa\,B\,\sqcup$ | $C_5 = aaa\sqcup q_R\sqcup$ | $C_5$ | B reading $\sqcup$: to $q_R$ |
| 6 | $C_5 = aaa\sqcup q_R\sqcup$ | none | empty | a reject configuration has no children |

After iteration 6 the queue is empty, so in step 2 of the BFS card the DTM halts and rejects.

**Check.** Follow the two branches of the NTM directly. The branch via C reads the second $a$ in C and has no rule: it rejects. The branch via B moves B, D, B over the three $a$s, so after the last $a$ it is in B, and B reading $\sqcup$ goes to $q_R$. Both branches halt and reject, so by the rule of [Accept, Reject or Loop](#tm3-ntm-outcomes) the NTM rejects $aaa$, as the DTM did.

**Answer.** The DTM **rejects** $aaa$ after 6 iterations, when the queue becomes empty. The reject configuration $C_5$ alone did not stop it: the empty queue did.
:::

## Example: An NTM for Composite Numbers {slides:TM3-29} {#tm3-composite}

[Slide 29](#slide:TM3-29) asks for an NTM for $L = \{1^n \mid n \text{ is a composite}\}$. A **composite number** is a whole number $n$ that is a product $n = i \times j$ with both factors at least 2. So $4 = 2 \times 2$, $6 = 2 \times 3$ and $9 = 3 \times 3$ are composite, while $2$, $3$, $5$ and $7$ are prime and $0$ and $1$ are neither. The input $1^n$ is the number $n$ written in unary, as $n$ ones: $1111$ is 4, so $1111 \in L$, and $11111$ is 5, so $11111 \notin L$.

### Guess Two Factors, Then Multiply {slides:TM3-30} {#tm3-composite-approach}

To show $n$ is composite you need a pair of factors. Finding them takes search, but checking a given pair takes only one multiplication. The slide's approach splits the work that way: **Non-deterministically guess two factors** and **Deterministically run the multiplication**. This pattern is called **guess and check**.

:::keyidea Guess and check
The NTM writes down a guess, using its choices, and then checks the guess with ordinary deterministic steps. It accepts when some guess passes the check, which is exactly when the input is in the language.
:::

On $1111$, the guess $i = 2$, $j = 2$ passes, because $2 \times 2 = 4$, so the NTM accepts. On $11111$, every guess fails: $2 \times 2 = 4$ is too small, $2 \times 3 = 6$ is too large, and larger factors give larger products.

### The Guessing Phase {slides:TM3-31} {#tm3-composite-guess}

[Slide 31](#slide:TM3-31) writes the guess to the left of the input, so the tape ends up as $1^i \, x \, 1^j = 1^n$: two unary factors, a times sign $x$, an equals sign and the input. The machine moves left the whole time and writes into the blanks there, so it needs the tape with blanks on both sides, as the palindrome machine did.

The slides use the same letters for different states on [Slide 31](#slide:TM3-31) and [Slide 32](#slide:TM3-32): B, C, D, E, F, H and I appear on both. These notes keep the letters of Slide 32 as they are, because its correction note names its state F. They write the states of Slide 31 with a small g, for "guess": $A_g$ to $H_g$. Slide 31 ends in a state I, where the checking phase starts. The slides do not draw the link between the two pictures, so these notes call that state P, the start state of Slide 32. The slides write the blank as B.

:::diagram tm3-composite-guess
The guessing phase of the composite numbers NTM (TM3-31): it writes =, then the right factor, then x, then the left factor, all to the left of the input.
:::

:::explain
Start at $A_g$ and follow the top row to the right: $B_g$ writes the $=$ sign, and $C_g$, $D_g$ and the loop on $E_g$ write the ones of the right factor. Then follow the edge down to $F_g$, which writes $x$, and the bottom row to the left, which writes the left factor. The two amber states are the choices: in $E_g$ and $H_g$, reading a blank, the machine may either write another 1 or stop. Find the edge that leaves the guessing phase: it goes from $H_g$ to P, writing nothing and moving right.
:::

The rules, in the read, write, move form:

1. $A_g$ reads the first $1$ of the input, keeps it, and moves left onto the blank before it: $A_g \to B_g$ on $1, 1, L$.
2. $B_g$ writes the equals sign: $B_g \to C_g$ on $\sqcup, =, L$.
3. $C_g$ and $D_g$ each write one $1$: $\sqcup, 1, L$. So the right factor $j$ has at least two ones.
4. $E_g$ reading $\sqcup$ has two rules. The loop $\sqcup, 1, L$ writes another $1$ of the right factor, and the edge $\sqcup, x, L$ to $F_g$ ends the right factor with the times sign. This is the first guess: how large $j$ is.
5. $F_g$ and $G_g$ each write one $1$ of the left factor: $\sqcup, 1, L$. So $i \ge 2$ too.
6. $H_g$ reading $\sqcup$ has two rules. The loop $\sqcup, 1, L$ writes another $1$ of the left factor, and the edge $\sqcup, \sqcup, R$ stops and steps right onto the first $1$ of the left factor. This is the second guess: how large $i$ is.

The run on $1111$ along the branch that guesses $i = 2$ and $j = 2$, with the head cell in brackets:

| Step | State after | Tape after | Why |
| :- | :- | :- | :- |
| 1 | $B_g$ | `[⊔]1111` | $A_g$ reads $1$: rule $1, 1, L$ |
| 2 | $C_g$ | `[⊔]=1111` | $B_g$ reads $\sqcup$: write $=$ |
| 3 | $D_g$ | `[⊔]1=1111` | $C_g$ reads $\sqcup$: write $1$ |
| 4 | $E_g$ | `[⊔]11=1111` | $D_g$ reads $\sqcup$: write $1$ |
| 5 | $F_g$ | `[⊔]x11=1111` | $E_g$ reads $\sqcup$: this branch takes $\sqcup, x, L$, so $j = 2$ |
| 6 | $G_g$ | `[⊔]1x11=1111` | $F_g$ reads $\sqcup$: write $1$ |
| 7 | $H_g$ | `[⊔]11x11=1111` | $G_g$ reads $\sqcup$: write $1$ |
| 8 | P | `[1]1x11=1111` | $H_g$ reads $\sqcup$: this branch takes $\sqcup, \sqcup, R$, so $i = 2$ |

Read the first two rows like this. In step 1 the machine checks that the input starts with a $1$ and moves onto the blank to its left. In step 2 it writes $=$ there and moves left again. After step 8 the tape reads $11\,x\,11 = 1111$, the guess "$2 \times 2 = 4$" in unary, and the head is on the first $1$.

### The Checking Phase {slides:TM3-32} {#tm3-composite-check}

The guess is now on the tape, and [Slide 32](#slide:TM3-32) checks it with no more choices. The idea is long multiplication in unary. For each $1$ of the left factor $i$, mark $j$ ones of the input, one for each $1$ of the right factor. If the marks use up the input exactly, then $i \times j = n$.

:::diagram tm3-composite-check
The checking phase of the composite numbers NTM (TM3-32), with the slide's correction made: the loop on F reads Z, Z, L in place of B, B, L.
:::

:::explain
Start at P, top left. The top row, from P through B, C and D to E, uses up one $1$ of the left factor and marks one $1$ of the right factor with $Y$. The edge from E down to F marks one input $1$ with $Z$. The edge from F back to C, labelled $Y, Y, R$, closes that loop. Follow C down to H and back up to P: that loop restores the $Y$s and erases one $1$ of the left factor. The bottom row, from I through J and K to the double circle L, accepts. Find the amber label on the loop of F: it is the corrected rule $Z, Z, L$.
:::

The tape uses three new marks. $Y$ marks a $1$ of the right factor already used in this round, $Z$ marks an input $1$ already matched, and an erased cell of the left factor becomes $\sqcup$. The rules, grouped by job:

1. **Use one $1$ of the left factor.** P reads $1$, erases it with $\sqcup$, and moves right: $1, \sqcup, R$ to B. B skips the rest of the left factor ($1, 1, R$) and crosses the times sign ($x, x, R$) into C.
2. **Mark one $1$ of the right factor.** C reads $1$, writes $Y$, and moves right into D: $1, Y, R$. D skips the rest of the right factor ($1, 1, R$) and crosses the equals sign ($=, =, R$) into E.
3. **Match it with one input $1$.** E skips the input ones already marked ($Z, Z, R$). At the first unmarked $1$ it writes $Z$ and turns back: $1, Z, L$ to F.
4. **Go back for the next $1$ of the right factor.** F walks left over the $Z$s, the $=$ and the unmarked ones of the right factor ($Z, Z, L$; $=, =, L$; $1, 1, L$). At the last $Y$ it turns right into C: $Y, Y, R$.
5. **End of a round.** When C reads $=$, every $1$ of the right factor carries a $Y$, so $j$ input ones were marked in this round: $=, =, L$ into H. H walks left, turning each $Y$ back into $1$ ($Y, 1, L$) and crossing $x$ and the remaining left factor ($x, x, L$; $1, 1, L$). At the erased cell it steps right into P: $\sqcup, \sqcup, R$.
6. **Left factor used up.** When P reads $x$, every $1$ of the left factor has been erased, so $i$ rounds are done: $x, x, R$ into I. I skips the right factor ($1, 1, R$) and erases the equals sign: $=, \sqcup, R$ into J.
7. **Input used up exactly?** J must read a $Z$ ($Z, Z, R$ into K). K skips the $Z$s ($Z, Z, R$). If K then reads $\sqcup$, every input $1$ was marked, and $\sqcup, \sqcup, R$ goes to the accept state L. If K reads an unmarked $1$, it has no rule, and the branch rejects: the product was too small. If E ever reads $\sqcup$ in step 3, it has no rule either: the product was too large.

The slide ends with a correction note: **In state F, replace B, B, L with Z, Z, L**. In rule 4, F walks left from the input $1$ it has just marked, and the cells it passes are $Z$s, $=$ and $1$s, never a blank. So the loop on F needs $Z, Z, L$, and the slide's own $B, B, L$ (blank, blank, left) is a slip. Without the fix, F stops at the first $Z$ it meets on its way back, because it has no rule for $Z$. On $1111$ that happens right after step 22, the second mark of the first round, and the branch rejects there. To accept, a branch must make at least two marks in round 1, because $j \ge 2$, and F gets stuck right after the second mark. So the uncorrected machine accepts no string at all.

### A Full Run on 1111 {pin:tm3-composite-check} {#tm3-composite-run}

The rules of {{fig:tm3-composite-check}} now run on the tape that the guess left. Keep the figure in view while you read the run: each row uses one of its groups of rules.

**Given.** After the guessing phase, the tape `[1]1x11=1111` in state P: left factor $i = 2$, right factor $j = 2$, input $n = 4$.

**Find.** The run of the checking phase until it halts, and whether this branch accepts.

**Method.** The seven groups of rules of the checking phase. Each row is one trip of the head: a run of steps of one group, all in the same direction.

Read the first two rows like this. In steps 9 to 11, P erases the first $1$ of the left factor and moves right, B skips the second $1$, and B crosses $x$ into C. In steps 12 to 14, C marks the first $1$ of the right factor with $Y$, D skips the second $1$, and D crosses $=$ into E.

| Steps | State after | Tape after | Why |
| :- | :- | :- | :- |
| 9 to 11 | C | `⊔1x[1]1=1111` | group 1: erase one $1$ of the left factor, go to C |
| 12 to 14 | E | `⊔1xY1=[1]111` | group 2: mark $Y$, cross $=$ |
| 15 | F | `⊔1xY1[=]Z111` | group 3: first input $1$ becomes $Z$ |
| 16 to 18 | C | `⊔1xY[1]=Z111` | group 4: F walks left over $=$ and $1$, turns at $Y$ |
| 19 to 21 | E | `⊔1xYY=Z[1]11` | groups 2 and 3: mark $Y$, cross $=$, skip one $Z$ |
| 22 | F | `⊔1xYY=[Z]Z11` | group 3: second input $1$ becomes $Z$ |
| 23 to 25 | C | `⊔1xYY[=]ZZ11` | group 4: F walks left over $Z$ (the corrected rule) and $=$, turns at $Y$ |
| 26 | H | `⊔1xY[Y]=ZZ11` | group 5: C reads $=$, round 1 done |
| 27 to 31 | P | `⊔[1]x11=ZZ11` | group 5: H turns two $Y$s back to $1$, crosses $x$ and $1$, steps right |
| 32 to 33 | C | `⊔⊔x[1]1=ZZ11` | group 1: erase the second $1$ of the left factor, go to C |
| 34 to 36 | E | `⊔⊔xY1=[Z]Z11` | group 2: mark $Y$, cross $=$ |
| 37 to 39 | F | `⊔⊔xY1=Z[Z]Z1` | group 3: skip two $Z$s, third input $1$ becomes $Z$ |
| 40 to 44 | C | `⊔⊔xY[1]=ZZZ1` | group 4: F walks left over $Z$, $Z$, $=$, $1$, turns at $Y$ |
| 45 to 49 | E | `⊔⊔xYY=ZZZ[1]` | groups 2 and 3: mark $Y$, cross $=$, skip three $Z$s |
| 50 | F | `⊔⊔xYY=ZZ[Z]Z` | group 3: fourth input $1$ becomes $Z$ |
| 51 to 55 | C | `⊔⊔xYY[=]ZZZZ` | group 4: F walks left over three $Z$s and $=$, turns at $Y$ |
| 56 | H | `⊔⊔xY[Y]=ZZZZ` | group 5: C reads $=$, round 2 done |
| 57 to 60 | P | `⊔⊔[x]11=ZZZZ` | group 5: H turns two $Y$s back to $1$, crosses $x$, steps right |
| 61 | I | `⊔⊔x[1]1=ZZZZ` | group 6: P reads $x$, the left factor is used up |
| 62 to 64 | J | `⊔⊔x11⊔[Z]ZZZ` | group 6: I skips the right factor and erases $=$ |
| 65 to 68 | K | `⊔⊔x11⊔ZZZZ[⊔]` | group 7: J and K skip the four $Z$s |
| 69 | L | `⊔⊔x11⊔ZZZZ⊔[⊔]` | group 7: K reads $\sqcup$, go to the accept state L |

Collected: the checking phase ran steps 9 to 69 and reached L, after two rounds of two marks each.

**Check.** At the end of each round the number of $Z$s must be the number of rounds so far times $j$. After round 1 (step 31) the tape holds $ZZ11$, which is $1 \times 2 = 2$ marks. After round 2 (step 60) it holds $ZZZZ$, which is $2 \times 2 = 4$ marks, all four input ones. A missed $Y$ or an extra $Z$ in any trip would break one of these counts.

**Answer.** This branch **accepts** $1111$ in 69 steps, so the NTM accepts $1111$: the guess $2 \times 2$ matches $n = 4$.

{pin:none}

:::pitfall Mistakes with the composite numbers machine
- **Thinking the NTM rejects the strings not in $L$.** On $11111$ every branch that finishes its guess rejects. But the branch that takes the loop on $E_g$ at every step writes ones to the left forever and never halts. So the NTM loops on $11111$; it recognizes $L$ but is not a decider. ($L$ is still decidable: a DTM can try every pair of factors up to $n$, but that machine is not on the slides.)
- **Letting a factor be 1.** If $C_g$ or $F_g$ could skip its $1$, the guess $1 \times 5$ would pass the check, and the machine would accept $11111$, a prime. The two fixed ones written by $C_g$ and $D_g$, and by $F_g$ and $G_g$, are what keep each factor at least 2.
:::

:::question Accept, reject or loop for the composite NTM {#tm3-q-composite-outcomes}
For the composite numbers NTM of {{fig:tm3-composite-guess}} and {{fig:tm3-composite-check}}, decide whether it accepts, rejects or loops on each input, using the three outcomes of an NTM. Explain each answer from the branches of the computation.

- **(a)** The empty string.
- **(b)** The string $1$.
- **(c)** The string $111111$, along the branch that guesses $i = 2$ and $j = 2$ only: where and how does that branch end?
:::

:::solution
**Given.** The composite numbers NTM. $A_g$ needs a $1$ to start. On every blank, $E_g$ and $H_g$ choose between writing another $1$ and stopping. The checking phase has no choices, and it rejects where a state has no rule. The outcome rule: accept if some branch accepts; reject if every branch halts and rejects; loop otherwise.

**Find.** (a) The outcome on the empty string. (b) The outcome on $1$. (c) The end of the branch $i = 2$, $j = 2$ on $111111$.

**Method.** List the branches, or the one branch asked for, and apply the outcome rule.

**(a) The empty string.** $A_g$ reads $\sqcup$. It has a rule only for $1$, so the only branch halts at once and rejects. Every branch, all one of them, halts and rejects, so the NTM **rejects**.

**(b) The string 1.** $A_g$ reads $1$, so the guessing phase starts. Every finished guess has $i \ge 2$ and $j \ge 2$, so in round 1 the checking phase marks the only input $1$ and then E looks for a second one. E reads $\sqcup$, has no rule, and the branch rejects. But one branch never finishes its guess: in $E_g$ it takes the loop at every step, $\sqcup, 1, L$ forever. No branch accepts and one branch is infinite, so the NTM **loops**.

**(c) The branch $2 \times 2$ on $111111$.** The checking phase runs as on $1111$ for two rounds and marks four of the six input ones: the tape then reads `⊔⊔x11=ZZZZ11`. P reads $x$, I skips the right factor and erases $=$, J reads the first $Z$, and K skips the other three $Z$s. Then K reads the fifth input $1$. K has no rule for $1$, so the branch **rejects** there: the product $2 \times 2 = 4$ is smaller than $6$.

**Check.**

- (a): $L$ contains no empty string, since $0$ is not composite, so the NTM must not accept it; it does not.
- (b): $1$ is not composite, so no branch may accept; every finished guess multiplies to at least $2 \times 2 = 4 > 1$, and none does.
- (c): another branch of $111111$, the guess $2 \times 3$, marks $2 \times 3 = 6$ ones and accepts, so the NTM as a whole accepts $111111$, which is right because $6$ is composite.

**Answer.** (a) **Reject**: the only branch halts at once. (b) **Loop**: every finished guess rejects, but the endless guess never halts. (c) The branch $2 \times 2$ **rejects** when K reads the unmarked fifth $1$. The NTM still accepts $111111$, through the branch $2 \times 3$.
:::

:::question Why breadth first and not depth first {#tm3-q-bfs-not-dfs}
A classmate proposes a simpler DTM for simulating an NTM: follow the first rule at every choice until the branch halts. If it rejects, go back to the last choice and try the next rule there. This is depth first search. Explain, with the composite numbers NTM on the input $1111$, why this DTM can fail where the BFS simulation succeeds.
:::

:::solution
**Answer.** Depth first search can walk down an infinite branch and never come back, so it never reaches an accepting branch that lies beside it. BFS reaches every configuration at depth $d$ after finitely many iterations, so it always reaches an accepting configuration if one exists.

**Why.**

1. On $1111$ the guessing phase reaches $E_g$ after 4 steps. Suppose "the first rule" at $E_g$ is the loop $\sqcup, 1, L$. The depth first DTM takes it at step 5, at step 6 and at every later step, so the branch writes ones to the left forever.
2. That branch never halts, so the DTM never gets to "go back to the last choice". It never tries the edge to $F_g$, so it never reaches the branch $i = 2$, $j = 2$, which accepts after 69 steps.
3. So the depth first DTM loops on $1111$, although $1111 \in L$. It does not recognize $L$.
4. BFS visits the configurations level by level. The accepting configuration is at level 69. Every level is finite: each configuration has at most two children here, because only $E_g$ and $H_g$ choose. So level 69 has at most $2^{69}$ configurations, and BFS dequeues the accepting one after a finite number of iterations, even though infinite branches exist beside it.
5. Changing the order of the rules does not rescue depth first search. Put the stop edge first at both $E_g$ and $H_g$: that fixes $1111$, whose first guess is now $2 \times 2$. But after a rejected branch, depth first search goes back to the last choice, which is in $H_g$, and tries a larger $i$ with the same $j = 2$. On $1^9$, which needs $j = 3$ because $9 = 3 \times 3$, it tries $2 \times 2$, then $3 \times 2$, then $4 \times 2$, raising $i$ forever, and never returns to $E_g$.

**Common wrong answer.** "Depth first search is fine, because it tries every branch eventually." It tries the next branch only after the current one halts. An infinite branch never halts, so every branch after it in the depth first order is never tried.
:::

:::question Counting the computation tree level by level {#tm3-q-level-count}
Draw the computation tree of the composite numbers NTM on the input $1111$, from level 0 down to level 8. Level 0 is the start configuration, and level $d$ holds the configurations after $d$ steps. How many configurations are on each of the levels 4 to 8?
:::

:::solution
**Given.** The guessing phase of the composite numbers NTM, input $1111$. Here $A_g$, $B_g$, $C_g$, $D_g$, $F_g$ and $G_g$ each have one rule. $E_g$ and $H_g$ reading $\sqcup$ each have two rules: write another $1$ and stay in the state, or move on. The checking phase starts in P and has one rule per configuration.

**Find.** The number of configurations on levels 4, 5, 6, 7 and 8.

**Method.** Every configuration on level $d + 1$ is a child of one on level $d$: a configuration in $E_g$ or $H_g$ has two children, every other one has one child.

1. **Levels 0 to 4.** $A_g$, $B_g$, $C_g$, $D_g$ have one rule each, so levels 0 to 3 hold one configuration each, and level 4 holds one: $E_g$ with two ones written. Level 4: **1**.
2. **Level 5.** The $E_g$ configuration has two children: $E_g$ again, with three ones, and $F_g$, with the $x$ written and $j = 2$. Level 5: $1 \times 2 = \mathbf{2}$.
3. **Level 6.** $E_g$ gives two children: $E_g$, and $F_g$ with $j = 3$. $F_g$ with $j = 2$ gives one, $G_g$. Level 6: $2 + 1 = \mathbf{3}$.
4. **Level 7.** $E_g$ gives two: $E_g$, and $F_g$ with $j = 4$. $F_g$ with $j = 3$ gives one, $G_g$. $G_g$ with $j = 2$ gives one, $H_g$. Level 7: $2 + 1 + 1 = \mathbf{4}$.
5. **Level 8.** $E_g$ gives two: $E_g$, and $F_g$ with $j = 5$. $F_g$ with $j = 4$ gives one, $G_g$. $G_g$ with $j = 3$ gives one, $H_g$. $H_g$ with $j = 2$ and two ones of the left factor gives two: $H_g$ again, and P with $i = 2$. Level 8: $2 + 1 + 1 + 2 = \mathbf{6}$.

Collected, levels 4 to 8 hold $[1, 2, 3, 4, 6]$ configurations.

**Check.** Count level 8 another way, by the guesses its configurations stand for. A configuration on level 8 is either still writing the right factor ($E_g$: 1), or has finished $j$ and is somewhere in writing the left factor. With $j = 5$ it is in $F_g$ (1); with $j = 4$, in $G_g$ (1); with $j = 3$, in $H_g$ with two ones written (1); with $j = 2$, in $H_g$ with three ones written, or in P with $i = 2$ (2). That is $1 + 1 + 1 + 1 + 2 = 6$.

**Answer.** Levels 4 to 8 hold **1, 2, 3, 4 and 6** configurations. Level 8 is the first level with a configuration of the checking phase: P, on the guess $2 \times 2$.
:::

:::question Design an NTM by guess and check {#tm3-q-design-square}
Design an NTM for $L = \{1^n \mid n = k \times k \text{ for some } k \ge 1\}$, the perfect squares in unary, by guess and check. You may reuse the phases of the composite numbers NTM. Describe each stage of the machine and what it writes on the tape, then say what your machine does on $1111$ and on $11$.
:::

:::solution
**Answer.** Guess one number $k \ge 1$ and write it twice, as $1^k\,x\,1^k$ followed by $=$, before the input, then run the checking phase of {{fig:tm3-composite-check}} unchanged. The machine accepts exactly when some guess $k$ has $k \times k = n$.

**Why.**

1. **Stage 1, start.** As in $A_g$ and $B_g$: check that the input starts with a $1$, step left and write $=$.
2. **Stage 2, guess $k$.** Write one $1$, then, like $E_g$, choose on every blank between writing another $1$ and writing $x$. Unlike $C_g$ and $D_g$, write only one fixed $1$, so that $k = 1$ is possible: $1 = 1 \times 1$ is a perfect square.
3. **Stage 3, copy $k$ to the left of $x$, with no choices.** Repeat: walk right to the first unmarked $1$ of the guess, mark it, walk left past $x$ and the ones already copied, and write a $1$ in the next blank. When no unmarked $1$ is left, unmark the guess and stop on the first $1$ of the copy. Now the tape is $1^k\,x\,1^k = 1^n$, the layout the checking phase expects, with the head on its first $1$.
4. **Stage 4, check.** Enter P and run the checking phase of the composite numbers NTM. It works for $k = 1$ as well: one round marks one input $1$, so it accepts exactly when $n = 1 \times 1$.
5. **On $1111$.** The branch that guesses $k = 2$ writes $11\,x\,11 = 1111$, and the check marks $2 \times 2 = 4$ ones and accepts, so the NTM accepts. The branch $k = 3$ marks 3 ones in round 1. In round 2 it marks the fourth $1$, and then E finds no fifth one, since $3 \times 3 = 9 > 4$; it rejects.
6. **On $11$.** The guess $k = 1$ marks $1 \times 1 = 1$ one and K finds a second, unmarked $1$, so it rejects. The guess $k = 2$ needs $2 \times 2 = 4$ marks and E runs out of input, so it rejects. Larger guesses need even more marks. The endless guess in stage 2 never halts, so the NTM loops on $11$, as the composite numbers NTM loops on a prime.

**Common wrong answer.** "Guess two factors as the composite numbers NTM does and accept when the check passes." That accepts every composite, such as $6 = 2 \times 3$, which is not a square. The two factors must be the same number, which is why stage 3 copies one guess instead of making a second one.
:::

{slides:TM3-31}

:::question Guessing two proper factors in unary {#tm3-q-ts11-1}
From Tutorial Sheets #11, Question 1. Consider $L=\{1^n\mid n\text{ is a composite number}\}$ over $\Sigma=\{1\}$. The sheet defines composite numbers as whole numbers with more than two factors. The proposed nondeterministic TM first guesses two factors and then checks them by deterministic multiplication. Construct just the guessing phase. The tape is infinite in both directions and the head starts on the first input symbol. Use blanks on either side as needed.

For input `111111`, the sheet gives $11\times 111=111111$ and $111\times 11=111111$ as example outputs. Exclude 1 and the input number as factor guesses.
:::

:::solution
**Given.** Unary input $1^n$ on a two-way infinite tape. The trace uses `111111` and `11`. The symbols `×` and `=` delimit the guesses. A blank is $\sqcup$, written B on the sheet. The mark `X` temporarily crosses out an input 1.

**Find.** The transition rules for the guessing phase and the tape at the handoff.

**Method.** Use the length of the input to bound each guess. Grow one guess by one mark at a time, then restore the input and use it to bound the other guess.

**Reading the hint.** Composite numbers are integers greater than 1 with a positive divisor other than 1 and themselves. The sheet’s phrase “whole numbers with more than two factors” needs the lower bound, because every positive integer divides 0. The example outputs are candidate factorizations. The guessing phase writes candidates with each length between $2$ and $n-1$. The multiplication phase, which the sheet gives as a separate task, would keep the candidates whose product is $n$.

Write the factor next to `=` first. Put `×` to its left, then write the other factor farther left. The phase index $p$ is 1 for the right factor and 2 for the left factor. The state index $k$ records how many 1s have been copied in the current phase, capped at 2. When the table says $h=\min(k+1,2)$, the destination remembers the count after the new copy. The final state `Ready` hands off with the head on the first 1 of the left factor. `Reject` halts a failed guess.

Here “same” preserves a read symbol. A list in the Read column gives one rule per symbol. The two rows for a 1 in $C_{p,2}$ are alternative moves from the same configuration.

| State | Read | Next state | Write | Move | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | `1` | `PlaceEq` | same | L | Make room to the left of the input. |
| `PlaceEq` | $\sqcup$ | $C_{1,0}$ | `=` | R | Separate the input from its guesses. |
| $C_{p,k}$ | `X` | $C_{p,k}$ | same | R | Skip a 1 already used in this phase. |
| $C_{p,k}$ | `1` | $U_{p,h}$ | `X` | R | Try adding a 1 to the current guess. |
| $C_{p,2}$ | `1` | $V_p$ | same | L | Stop growing with at least two copies and a spare input 1. |
| $U_{p,h}$ | `1` | $W_{p,h}$ | same | L | A spare 1 remains to the right. |
| $W_{p,h}$ | `X`, `=`, `×`, `1` | $W_{p,h}$ | same | L | Find the blank left of the guesses. |
| $W_{p,h}$ | $\sqcup$ | $Y_{p,h}$ | `1` | R | Extend the current guess by one. |
| $Y_{p,k}$ | `1`, `×` | $Y_{p,k}$ | same | R | Return through the guesses, including at count 0 after writing `×`. |
| $Y_{p,k}$ | `=` | $C_{p,k}$ | same | R | Resume scanning at the start of the input. |
| $V_p$ | `X` | $V_p$ | `1` | L | Restore a crossed-out input 1. |
| $V_1$ | `=` | `PlaceTimes` | same | L | The right guess is finished. |
| `PlaceTimes` | `1` | `PlaceTimes` | same | L | Find the cell to the left of the right guess. |
| `PlaceTimes` | $\sqcup$ | $Y_{2,0}$ | `×` | R | Separate the guesses and start the second phase. |
| $V_2$ | `=` | `FindStart` | same | L | The input is restored and the left guess is finished. |
| `FindStart` | `1`, `×` | `FindStart` | same | L | Find the blank before the left factor. |
| `FindStart` | $\sqcup$ | `Ready` | same | R | Position the head for multiplication. |
| Any other pair in a nonhalting state | anything else | `Reject` | same | R | The input is empty, or the attempted extension used the last 1. |

The trace shows checkpoints after completed copies and after separator or restore sweeps. On `111111` the first move takes the head left from the first 1. The second move writes `=` on the blank and returns the head to the input. A copy marks the next spare input 1 with `X` and checks for another 1 to its right. It then writes a 1 on the left and returns through `=`.

| Event on `111111` | State and head after the event | Tape between outer blanks | Why |
| :- | :- | :- | :- |
| Write `=` | $C_{1,0}$, first input cell | `=111111` | Prepare the right guess. |
| Copy in phase 1 | $C_{1,1}$, first input cell | `1=X11111` | One input 1 has paid for the first copy. |
| Copy in phase 1 | $C_{1,2}$, first input cell | `11=XX1111` | The right guess may now stop. |
| Extend in phase 1 | $C_{1,2}$, first input cell | `111=XXX111` | Take the extension choice on the third 1. |
| Stop and restore | `PlaceTimes`, rightmost guessed 1 | `111=111111` | Stop on the fourth 1 and erase the three X marks. |
| Write `×`, then cross `=` | $C_{2,0}$, first input cell | `×111=111111` | Start the left guess. |
| Copy in phase 2 | $C_{2,1}$, first input cell | `1×111=X11111` | Copy the first 1 into the left guess. |
| Copy in phase 2 | $C_{2,2}$, first input cell | `11×111=XX1111` | A second 1 makes stopping possible. |
| Stop, restore and position | `Ready`, leftmost guessed 1 | `11×111=111111` | Stop on the third input 1, erase the X marks and find the start. |

To obtain the other hint output, stop the first phase on input 1 number 3, with two copied 1s. The machine restores the input and writes `×11=111111`. In phase 2 its successive copy checkpoints are `1×11=X11111`, `11×11=XX1111` and `111×11=XXX111`. Stop on the fourth input 1. After restoring and positioning, the tape reads `111×11=111111`.

On `11`, the first two moves produce `=11` with the head on the first 1. A copy gives `1=X1` and returns the head to the first cell. $C_{1,1}$ skips the X and marks the second 1, producing `1=XX`. $U_{1,2}$ now reads blank and rejects. There is no stop choice in $C_{1,1}$, so this is the sole branch.

For correctness, after a copy the guessed length equals the number of initial input 1s marked in that phase. $U_{p,h}$ checks for a spare 1 before the copy is made. So a completed copy cannot bring the guessed length to $n$. The stop row requires the count index 2, so it cannot finish a guess of length 0 or 1. For any desired length in the permitted range, extend that many times, then stop. The spare 1 exists at every extension and at the stop. Restoration lets the next phase choose independently. Thus the handoffs are precisely the ordered pairs of unary guesses in the range. Each branch adds a bounded number of copies and finishes its finite sweeps or rejects at a boundary.

**Check.** For input length 6, the candidate lengths are 2 to 5. Divide 6 by each to check which complete layouts would pass multiplication. The divisors in that range are 2 and 3, giving $6/2=3$ and $6/3=2$. The lengths 4 and 5 leave a remainder. For length 2 the range is empty, so no handoff is possible.

**Answer.** The guessing phase produces the layouts $1^i\times 1^j=1^n$ for $2\le i,j<n$. It keeps the original input for the later multiplication test.
:::

## Quick Revision: Nondeterministic Turing Machines {slides:none} {#tm3-rev-ntm}

:::recap NTM definitions {#tm3-rev-ntm-defs}
- An NTM is the same 7 tuple as a DTM, except $\delta : Q \times \Gamma \to$ ==$2^{Q \times \Gamma \times \{L, R\}}$==, the ==power set== of the triples. [NTM transition function](#tm3-ntm-delta)
- $G_{M,x}$ has the configurations of $M$ on $x$ as nodes and an arrow from $C_1$ to $C_2$ when ==$M$ can go from $C_1$ to $C_2$ in one step==. [Configuration path](#tm3-ntm-accept)
- A DTM's configuration graph has outdegree ==at most one==; a node has outdegree zero exactly when it is ==an accept or reject configuration==. [Properties](#tm3-config-graph-properties)
- With $s$ tape cells there are at most ==$\lvert Q \rvert \times s \times \lvert \Gamma \rvert^s$== configurations. [Properties](#tm3-config-graph-properties)
:::

:::recap Outcomes and the simulation {#tm3-rev-ntm-outcomes}
| Outcome of an NTM | Condition on its branches | Where |
| :- | :- | :- |
| accept | ==some branch accepts== | [Outcomes](#tm3-ntm-outcomes) |
| reject | ==every branch halts== and none accepts | [Outcomes](#tm3-ntm-outcomes) |
| loop | no branch accepts and ==some branch is infinite== | [Outcomes](#tm3-ntm-outcomes) |

- The DTM visits the configurations of $N$ by ==breadth first search==, using a ==queue==. [BFS](#tm3-bfs)
- It accepts when it dequeues ==an accept configuration==, and rejects only when ==the queue is empty==. [BFS](#tm3-bfs)
- The composite numbers NTM guesses ==two factors, each at least 2==, then checks by marking input ones with ==$Z$==. [Composite NTM](#tm3-composite-check)
- Slide 32's correction: the loop on F reads ==$Z, Z, L$== in place of $B, B, L$. [Composite NTM](#tm3-composite-check)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| multi-tape Turing machine | multi-tape TM; multitape Turing machine; multi-tape machine | #tm3-multitape | A Turing machine with a fixed number $k$ of tapes, each with its own head; in one step it reads all $k$ heads, writes on each tape and moves each head L, R or S. |
| stay | S | #tm3-multitape | The move S of a multi-tape machine: the head stays on its cell. The palindrome slides draw it as "-". |
| marked symbol | marked symbols; marked blank | #tm3-single-tape-sim | A copy $\dot{a}$ of a tape symbol $a$ that the one tape simulator uses to show where a head of the $k$ tape machine is. |
| palindrome | palindromes | #tm3-palindrome | A string that reads the same forwards and backwards, such as $0110$ or the empty string. |
| two stack machine | two stack machines; 2 stack machine | #tm3-two-stack | A finite control with two stacks; it can hold a tape as the part left of the head and the part from the head on, so it is equivalent to a Turing machine. |
| queue | queues | #tm3-queue | A list that gives back its symbols in the order they were put in: enqueue at the back, dequeue at the front. |
| enqueue | | #tm3-queue | Put a symbol in at the back of a queue. |
| dequeue | | #tm3-queue | Take the symbol at the front out of a queue. |
| queue machine | queue machines | #tm3-queue | A finite control whose only memory is one queue; it can be simulated with two stacks and is equivalent to a Turing machine. |
| random access Turing machine | random access machine; random access TM | #tm3-ram | A machine with registers, memory cells read and written by their address, and a numbered program; a multi-tape Turing machine can simulate it. |
| accumulator | | #tm3-ram | Register $R_0$ of a random access Turing machine, where loads, reads and arithmetic put their result. |
| program counter | PC | #tm3-ram | The number of the next instruction a random access Turing machine runs; jumps change it. |
| deterministic Turing machine | DTM; deterministic TM | #tm3-ntm | A Turing machine with at most one rule for each state and symbol read. |
| nondeterministic Turing machine | NTM; NDTM; nondeterministic TM | #tm3-ntm | A Turing machine whose rule for a state and symbol is a set of moves; it accepts a string when some sequence of choices reaches the accept state. |
| branch | branches | #tm3-ntm-next | One possible run of a nondeterministic machine, made of one choice at every step. |
| power set | | #tm3-ntm-delta | The set $2^S$ of all subsets of a set $S$. |
| configuration graph | configuration graphs | #tm3-ntm-accept | The graph $G_{M,x}$ whose nodes are the configurations of $M$ on input $x$, with an arrow for every one step move. |
| computation path | computation paths | #tm3-ntm-accept | A path in the configuration graph that starts at the start configuration. |
| outdegree | | #tm3-config-graph-properties | The number of arrows leaving a node of a graph; in a configuration graph, the number of possible next configurations. |
| breadth first search | BFS | #tm3-bfs | Visiting a graph level by level from a start node, using a queue; the DTM that simulates an NTM searches its configurations this way. |
| guess and check | | #tm3-composite-approach | Designing an NTM that first writes a guess using its choices, then checks the guess deterministically. |
| composite number | composite | #tm3-composite | A whole number that is a product of two factors that are both at least 2, such as $4$ or $9$. |
| queue data structure | | | hide |
| does not grow | | | hide |
| Start comparing | | | hide |
| End of the input | | | hide |
| Compare a pair | | | hide |
| Simulate N | | | hide |
| simulate all branches of computation | | | hide |
| can move to multiple configurations | | | hide |
| in a level wise manner | | | hide |
| Non-deterministically guess two factors | | | hide |
| Deterministically run the multiplication | | | hide |
:::
