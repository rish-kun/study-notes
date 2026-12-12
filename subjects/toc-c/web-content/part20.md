# Turing Machine: A Mathematical Model {slides:TM1-1} {#tm1-turing-machine-a-mathematical-model}

A finite automaton remembers only which of its few states it is in. A pushdown automaton adds a stack, but it can look only at the top of it. This chapter meets a machine that can read, write and walk in both directions on one long strip of cells: the **Turing machine** (TM). From here to the end of the course, every question about what a computer can or cannot compute is asked about this machine.

## Beyond Finite and Pushdown Automata {slides:TM1-2} {#tm1-beyond-pda}

Suppose a machine must accept $aabb$ but reject $aabbb$. While it reads the a's, it has to remember how many it has seen. That number can be as large as the input is long, so no fixed amount of memory is enough for every input.

[Slide 2](#slide:TM1-2) recalls the two machines you already know and what each one can remember.

A **finite automaton** (FA) has a **finite control**: a fixed, finite set of states, and the current state is all the machine knows. It reads its input once, from left to right, and never goes back. The slide says it has **No memory**: there is no storage besides the current state. Here is what that costs. Take a deterministic finite automaton (DFA) with 5 states and feed it the six strings $a^0, a^1, a^2, a^3, a^4, a^5$. Six strings and five states means two of them end in the same state, say $a^2$ and $a^4$. From that state the DFA treats $a^2b^2$ and $a^4b^2$ alike, so it accepts both or rejects both. But only $a^2b^2$ has as many b's as a's. This is why the notes on the pumping lemma for regular languages (page A) find that $\{a^nb^n \mid n \ge 1\}$ is not regular.

A **pushdown automaton** (PDA) has the same finite control and also reads its input once, left to right. Its memory is a **stack**, and the slide stresses that the stack length is unbounded: there is no limit on how many symbols it holds. For $a^nb^n$ a PDA pushes one symbol for each a and pops one for each b, and the stack is empty exactly when the counts match. But a stack can be read only at its top, and reading it means popping, which throws the symbol away. So the PDA cannot compare three counts. After the b's have popped the a's, nothing is left to compare the c's with. The notes on the pumping lemma for context-free languages (page B) show that $\{a^nb^nc^n \mid n \ge 1\}$ is not context free, so no PDA accepts it.

### The Turing Machine Model {slides:TM1-3} {#tm1-model}

The fix is to give the machine one long strip of cells that it can read and write. It may walk over the strip in either direction. [Slide 3](#slide:TM1-3) lists what this machine has.

- **It was introduced by Alan Turing in 1936.** That is before electronic computers were built (an addition, for context), so the model describes computing by any means, not one kind of hardware.
- **It is a mathematical model.** The machine is defined with sets and a function, so statements about it can be proved. The slide claims that it **can model the computation of any computing device**. Nobody has proved or refuted that claim; it is the Church Turing thesis, which [part 25](#ud1-church-turing) treats.
- **Finite control and infinite memory in the form of a tape.** The control is a finite set of states, as in an FA. The memory is a **tape**: a row of **cells**, each holding one symbol. The tape has a first cell on the left and no last cell on the right. The slide adds that all cells are accessible.
- **A tape head reads the input in both directions.** The **tape head** stands on one cell at a time. In one move it reads that cell, writes a symbol there and steps one cell left or right. "All cells are accessible" means the head can reach any cell, one step at a time. Getting from cell 0 to cell 100 takes 100 moves.
- **It has a designated accept state and a designated reject state.** Call them $q_A$ and $q_R$.
- **The computation halts when the machine enters one of these two states.** To **halt** means to stop moving. This is unlike an FA, which gives its answer when the input runs out. A TM answers when it enters $q_A$ or $q_R$. That may happen before it has read all of its input, or after it has walked over the input many times.

Think of it like this: a clerk with a pencil, an eraser and an endless strip of squared paper. The clerk looks at one square at a time and follows a fixed rule book. The only thing the clerk keeps in mind is which page of the rule book is open: that page is the state. The picture breaks in one place: a real strip of paper would run out, and the tape never does.

{{fig:tm1-fa-pda-tm}} puts the three machines side by side, so you can see where each one keeps its input and its memory.

:::diagram tm1-fa-pda-tm
A finite automaton, a pushdown automaton and a Turing machine compared: finite control, where the input is, the memory and the way the head may move.
:::

:::explain
Each panel has the finite control (the box with states) at the top and the input below it. Start with the arrows under the heads. The FA and the PDA have a single arrow to the right: they read the input once, left to right. The TM has a double arrow: its head moves both ways. Now look for the memory. The FA has none besides its state. The PDA has a stack on the right, open only at its top. In the TM the input sits on the tape, which is also the memory, and the tape runs on to the right without end. Find the one machine whose head can go back to a cell it has already read.
:::

| | Finite automaton | Pushdown automaton | Turing machine |
| :- | :- | :- | :- |
| Finite control | yes | yes | yes |
| How the input is read | once, left to right | once, left to right | it is written on the tape; the head moves over it both ways |
| Memory | none besides the state | a stack with no size limit, read only at the top | the tape with no size limit, every cell readable and rewritable |
| When it gives its answer | when the input runs out | when the input runs out | when it enters $q_A$ or $q_R$ |

## Formal Definition of a Turing Machine {slides:TM1-4} {#tm1-formal-definition}

A DFA's move needs two facts: its state and the symbol it reads. A Turing machine also writes and walks. So each of its moves must say three things: the next state, the symbol to write and the direction to move.

[Slide 4](#slide:TM1-4) writes one move, called a **transition rule**, in this form:

$$
\delta(p, X) = (q, Y, L)
$$

Read it from left to right. Suppose the machine is in state $p$ and the head reads the symbol $X$. Then it goes to state $q$, writes $Y$ over the $X$ and moves the head one cell to the left. The letter **L** means left, and **R** means right. Here $X$ and $Y$ stand for any two tape symbols; they may also be equal.

{{fig:tm1-one-move}} redraws the slide's picture of this rule.

:::diagram tm1-one-move
One transition $\delta(p, X) = (q, Y, L)$: the machine in state $p$ with the head on $X$, and after the move in state $q$ with $Y$ written and the head one cell to the left.
:::

:::explain
The left panel is the machine before the move. The finite control shows state $p$, and the head arrow points at the cell holding $X$, between $U$ and $V$. The right panel is the machine after the move. Look at three changes. The state is now $q$. The cell that held $X$ now holds $Y$, shaded red as on the slide. The head arrow now points at $U$, one cell to the left. Find the one cell whose content changed and check that no other cell changed.
:::

Here is the same kind of move with real symbols. Take the rule $\delta(p, a) = (q, b, R)$, a tape holding $aa$, and the head on cell 0, the leftmost cell, in state $p$. The machine reads $a$, writes $b$ in cell 0, moves to cell 1 and enters $q$. The tape now holds $ba$, the head is on cell 1, and the state is $q$.

A rule may write back the symbol it read. $\delta(p, a) = (p, a, R)$ leaves the cell as it was and only moves the head, so the machine "skips" the $a$.

On a drawing of a machine, this rule is an arrow from $p$ to $q$ labelled **X, Y, L**: read $X$, write $Y$, move left. The slides draw their example machine this way from [Slide 8](#slide:TM1-8) on.

### The Transition Function, the Input and the Blank {slides:TM1-5} {#tm1-delta-tape}

One rule says what to do in one situation. The machine needs a rule for every situation it can meet, and that collection is a function.

Two sets name the situations. $Q$ is the set of states. $\Gamma$ (capital gamma), the **tape alphabet**, is the set of every symbol that may ever stand on the tape. [Slide 5](#slide:TM1-5) gives the **transition function**:

$$
\delta : Q \times \Gamma \to Q \times \Gamma \times \{L, R\}
$$

The left side, $Q \times \Gamma$, is every pair (state, symbol read). The right side is every triple (next state, symbol written, move). So $\delta$ gives each pair exactly one triple, and the machine never has a choice. A machine with two possible moves for one pair is a different kind, the nondeterministic TM of [part 22](#tm3-ntm). This deck's machine always moves L or R; it never stays on the same cell.

The slide then says where the input goes.

- **The input is written on the tape itself.** A DFA reads its input from outside, one symbol at a time. A TM starts with the whole input already on its tape.
- **This works because the tape can be read in both directions.** The machine can walk back to any input symbol whenever it needs it, so it does not need a separate input that it reads once.
- **The input alphabet $\Sigma$ is a subset of the tape alphabet $\Gamma$.** Every input symbol can stand on the tape, and the tape may hold extra symbols as well. For example, the $a^nb^n$ machine of Slides 8 to 18 has $\Sigma = \{a, b\}$ and $\Gamma = \{a, b, X, Y, \sqcup\}$: it writes X and Y while it works, but no input ever contains them.
- **There is a blank symbol $\sqcup$ in $\Gamma$ and not in $\Sigma$.** A **blank** is what every cell holds before anything is written there. It is not an input symbol, so the first blank after the input marks where the input ends. If a blank could appear inside an input, the machine could not tell an input blank from empty tape.
- **At the start, the tape holds the input $w$, and every other cell holds a blank.** The input begins in cell 0, the head is on cell 0, and the machine is in its start state.
- **If the head tries to move left from the leftmost cell, it stays where it is.** The move is not an error, and the machine goes on.

So the tape of this deck has a left end, at cell 0, and runs on without end to the right. Slide 3 of the next deck draws blanks on both sides of the input instead. [Part 21](#tm2-turing-machine-configurations-and-langua) says which machines need that two sided tape.

The slide prints the blank as a small mark that looks like a "t" ($t \in \Gamma$ and $t \notin \Sigma$). It is the blank symbol, written $\sqcup$ in these notes. [Slide 17](#slide:TM1-17) and [Slide 18](#slide:TM1-18) write the same symbol as **B**.

{{fig:tm1-start-tape}} shows the tape at the start for the input $ab$, and the left end rule at work.

:::diagram tm1-start-tape
The tape at the start for input $ab$ (cells numbered from 0, blanks after the input), and the left end rule: a move to the left from cell 0 leaves the head on cell 0.
:::

:::explain
Panel (a) is the start of a run on the input $ab$. Read the cell numbers along the bottom. Cell 0 holds $a$, cell 1 holds $b$, and cells 2, 3 and on hold the blank $\sqcup$, shaded grey. The head is on cell 0 and the state is the start state $q_0$. Panel (b) shows the rule $\delta(p, a) = (q, X, L)$ fired with the head on cell 0. The cell now holds $X$, the state is $q$, and the head arrow is still on cell 0, because there is no cell to its left. Find the first blank in panel (a): its cell number is the length of the input.
:::

Panel (b) is a small case of the left end rule. The machine is in state $p$ on cell 0, which holds $a$, and fires $\delta(p, a) = (q, X, L)$. It writes $X$ in cell 0 and enters $q$. The move to the left would leave the tape, so the head stays on cell 0.

### The Seven Parts of a Turing Machine {slides:TM1-6} {#tm1-seven-tuple}

Everything above fits into one list of seven things, and once you give these seven things the machine is fixed completely.

Here is a small machine to hold the list against. It accepts exactly the strings over $\{a, b\}$ that start with $a$. It has one working state $q_0$ and three rules:

- $\delta(q_0, a) = (q_A, a, R)$: the first symbol is $a$, so accept.
- $\delta(q_0, b) = (q_R, b, R)$: the first symbol is $b$, so reject.
- $\delta(q_0, \sqcup) = (q_R, \sqcup, R)$: the input is empty, so reject.

On the input $ba$ it reads $b$ in cell 0 and enters $q_R$ after one move, without ever looking at cell 1. A TM may answer before it has read all of its input.

[Slide 6](#slide:TM1-6) defines a Turing machine as a **7-tuple** (an ordered list of seven parts) $M = (Q, \Sigma, \Gamma, \delta, q_0, q_A, q_R)$:

| Part | What it is | Why the machine needs it | In the small machine |
| :- | :- | :- | :- |
| $Q$ | the set of states | the finite control | $\{q_0, q_A, q_R\}$ |
| $\Sigma$ | the input alphabet | says which strings are inputs | $\{a, b\}$ |
| $\Gamma$ | the tape alphabet, with $\Sigma \subseteq \Gamma$ and a blank $\sqcup \in \Gamma \setminus \Sigma$ | the symbols that may stand on the tape | $\{a, b, \sqcup\}$ |
| $\delta$ | the transition function $Q \times \Gamma \to Q \times \Gamma \times \{L, R\}$ | the rule book | the three rules above |
| $q_0$ | the **start state** | where every run begins | $q_0$ |
| $q_A$ | the **accept state** | entering it means "yes" and halts | $q_A$ |
| $q_R$ | the **reject state**, with $q_A \ne q_R$ | entering it means "no" and halts | $q_R$ |

The notation $\Gamma \setminus \Sigma$ means the symbols of $\Gamma$ that are not in $\Sigma$, so the blank is a tape symbol and never an input symbol. The condition $q_A \ne q_R$ is needed because one state cannot mean both "yes" and "no". The slide prints the start state as $q_o$ with the letter o; it is $q_0$, with a zero.

The machine stops as soon as it enters $q_A$ or $q_R$, so no rule out of these two states is ever used. That is why the small machine has rules only for its one working state $q_0$: one rule for each of the three symbols of $\Gamma$.

:::pitfall Three mistakes with the definition
- **Reading the triple in the wrong order.** In $\delta(p, a) = (q, b, R)$ the first entry of the triple is the next state, not the symbol to write. Read $(q, b, R)$ as "go to $q$, write $b$, move right". Read the other way, it would say "write $q$", which is not even a tape symbol.
- **Putting the blank or the marks into $\Sigma$.** Symbols the machine writes for its own use, such as X, Y and $\sqcup$, belong to $\Gamma$ only. With $\sqcup$ in $\Sigma$ an input such as $a\sqcup b$ would be allowed, and the first blank would no longer mark the end of the input.
- **Thinking a move left from cell 0 stops or rejects the machine.** By the slide's rule the head stays on cell 0 and the run goes on, in the new state, with the new symbol written.
:::

## A Turing Machine That Pairs a's with b's {slides:TM1-7} {#tm1-anbn-machine}

[Slide 7](#slide:TM1-7) asks: **Design a Turing Machine for the following language** $L = \{a^nb^n \mid n \ge 1\}$. The machine must accept $ab$, $aabb$, $aaabbb$ and so on, and reject every other string over $\{a, b\}$. Since $n \ge 1$, the empty string is not in the language. The slide calls the language $L$; on an arrow, L still means "move left".

A PDA would count the a's on its stack, but a TM has no stack. What it has is a tape it can write on. So it can **mark** a symbol it has already counted, by writing a new symbol such as X or Y over it. Then it can walk back and forth between the marks.

:::keyidea Pair them off, one pair per round
Pair the a's with the b's, one pair at a time. Each **round** marks the leftmost unmarked a by writing X over it and the leftmost unmarked b by writing Y over it. When no unmarked a is left, accept only if no unmarked b is left either.
:::

Here X and Y are two real tape symbols of this machine, not the placeholders of the general rule in [the formal definition](#tm1-formal-definition).

{{fig:tm1-anbn-plan}} runs this plan on $aabb$, one round at a time.

:::diagram tm1-anbn-plan
The pairing plan on $aabb$: the tape at the start, after round 1, after round 2, and the final check that only Y's follow the X's.
:::

:::explain
Read the four tapes from top to bottom. At the start the tape holds $aabb$. Round 1 marks cell 0 with X and cell 2, the first b, with Y: the tape reads $XaYb$. Round 2 marks cell 1 with X and cell 3 with Y: $XXYY$. The marks of each round are shaded blue. In the last row no unmarked a is left. The cells after the X's are shaded green: they hold only Y's and then a blank, so the string is accepted. Count the X's and the Y's in the last row and check that both counts equal $n = 2$.
:::

Think of it like this: a dance where each round one a and one b leave the floor together. When the a's run out, the string is good only if the floor holds no b either.

### Building the Machine Slide by Slide {slides:TM1-8} {#tm1-anbn-build}

Slides 8 to 17 build the machine one or two arrows at a time, and each arrow does one job of the plan. The machine runs on the tape of [Slide 5](#slide:TM1-5), with a left end at cell 0. It never needs the left end rule. The only state that moves left is C, and C stops on an X, which is in cell 0 or to its right. The machine uses five states, named A to E on the slides. A is the start state, marked by the arrow that comes from nowhere. {{fig:tm1-anbn-stages}} groups the ten slides into three stages, with each stage's new arrows in blue.

:::diagram tm1-anbn-stages
The $a^nb^n$ machine as the slides build it: (a) one round, Slides 8 to 12; (b) the loops that later rounds need, Slides 13 and 14; (c) the final check, Slides 15 to 17. New arrows of each stage are blue.
:::

:::explain
Panel (a) has states A, B and C in a row and a return arrow from C back to A along the bottom. Follow it from A: mark an a, go right, mark a b, come back. Panel (b) is the same machine with two blue labels added to the loops on B and C: these let the head pass Y's. Panel (c) adds state D above A and state E above D. E has a double circle, which marks the accept state. Find the arrow that enters D and read its label: it says what A must see to stop pairing and start checking.
:::

{slides:TM1-8..17}

:::steps The ten slides, one arrow at a time {#tm1-anbn-build-steps}
Each step names the slide, the arrow it adds, and the job that arrow does.

1. **A to B, label a, X, R** ([Slide 8](#slide:TM1-8)). In state A the head is on the leftmost unmarked a. The machine marks it X, so it is never counted again, steps right and enters B. B means "one a is marked; find a b for it".
2. **Loop on B, label a, a, R** ([Slide 9](#slide:TM1-9)). B skips the a's that are still unmarked: it writes each a back unchanged and steps right.
3. **B to C, label b, Y, L** ([Slide 10](#slide:TM1-10)). B has reached the first b. It marks it Y, so one a and one b are now paired, turns left and enters C. C means "go back to the start of the next round".
4. **Loop on C, label a, a, L** ([Slide 11](#slide:TM1-11)). C walks left over the unmarked a's.
5. **C to A, label X, X, R** ([Slide 12](#slide:TM1-12)). C reaches the rightmost X, the a marked in this round. It steps right onto the next cell and enters A. One round is complete.
6. **Loop on B, label Y, Y, R** ([Slide 13](#slide:TM1-13)). From round 2 on, the Y's of earlier rounds lie between the a's and the first unmarked b, so B must skip them too. Without this loop, B would read Y in round 2 of $aabb$, find no rule and reject a string of the language.
7. **Loop on C, label Y, Y, L** ([Slide 14](#slide:TM1-14)). On the way back C passes those Y's as well. Without this loop, C would read the Y in cell 2 in round 2 of $aabb$ and find no rule.
8. **A to D, label Y, Y, R** ([Slide 15](#slide:TM1-15)). If A reads a Y in place of an a, every a has been marked. The machine stops pairing and enters D to check the rest of the tape.
9. **Loop on D, label Y, Y, R** ([Slide 16](#slide:TM1-16)). D walks right over the Y's.
10. **D to E, label $\sqcup$, $\sqcup$, R** ([Slide 17](#slide:TM1-17)). If D reaches a blank right after the Y's, no unmarked b is left, so the string is accepted. E has a double circle: it is the accept state. The slide writes the label as **B, B, R**, with B for the blank.
:::

### Transition Diagram and Transition Table {slides:TM1-18} {#tm1-anbn-table}

A drawing is easy to follow by eye, but an exam answer often needs every rule in a grid where nothing can be missed. [Slide 18](#slide:TM1-18) shows the finished **transition diagram** beside a **transition table** that holds the same rules.

The two forms write a rule differently. On the diagram, the label on an arrow is (symbol read, symbol written, move), and the arrow's head shows the next state. In the table, the row is the current state and the column is the symbol read. The cell holds (next state, symbol written, move). For example, the arrow from A to B labelled "a, X, R" is the cell in row A, column a, which reads "B, X, R".

{{fig:tm1-anbn-machine}} redraws the slide: the finished diagram on the left and the table on the right.

:::diagram tm1-anbn-machine
The finished machine for $\{a^nb^n \mid n \ge 1\}$ from Slide 18: the transition diagram with states A to E, and the transition table beside it.
:::

:::explain
On the left, A is the start state (the arrow from nowhere) and E, with the double circle, is the accept state. The pairing loop runs along the bottom, A to B to C and back to A. The check runs up the left side, A to D to E. On the right is the table: one row per state, one column per tape symbol, and the blank column is headed $\sqcup$. Row A is shaded blue, and so are the two arrows that leave A in the diagram. Find the cell in row C, column X, and the arrow it describes.
:::

Here is the table as the slide gives it, with the blank written $\sqcup$. An arrow marks the start state A.

| State | a | b | X | Y | $\sqcup$ |
| :- | :- | :- | :- | :- | :- |
| $\to$ A | B, X, R | Halt | Halt | D, Y, R | Halt |
| B | B, a, R | C, Y, L | Halt | B, Y, R | Halt |
| C | C, a, L | Halt | A, X, R | C, Y, L | Halt |
| D | Halt | Halt | Halt | D, Y, R | E, $\sqcup$, R |
| E | Halt | Halt | Halt | Halt | Halt |

Three notes on the slide's version of this table.

- **The blank is written B.** The last column of the slide is headed B, and row D, column B holds "E, B, R". This B is the blank symbol $\sqcup$, not the state B. These notes write $\sqcup$ for the blank, so B means only the state.
- **A comma is missing.** The slide prints row B, column a as "B, a R". It is "B, a, R", the loop of [Slide 9](#slide:TM1-9).
- **"Halt" means no rule.** In rows A to D, a Halt cell is a pair with no arrow in the diagram. The machine stops there, and since it is not in E, the run counts as a reject. In row E every cell says Halt because E is the accept state: the machine has already stopped and accepted.

Every other cell matches the diagram of [Slide 17](#slide:TM1-17). **Check.** Count the rules both ways.

- The diagram has 10 arrow labels. A has 2 arrows leaving it, to B and to D. B has 3: two loops and the arrow to C. C has 3: two loops and the arrow to A. D has 2: its loop and the arrow to E. In total $2 + 3 + 3 + 2 = 10$.
- Rows A to D of the table have 2, 3, 3 and 2 cells that are not Halt: $2 + 3 + 3 + 2 = 10$.

### The Machine as a 7-Tuple {#tm1-anbn-tuple}

An exam may ask for this machine as a 7-tuple. The diagram gives every part except one: the reject state, which the slides never draw.

These notes follow the usual convention: every Halt cell in rows A to D sends the machine to a reject state $q_R$. On that last move the machine writes the symbol it read back and moves R, so the tapes in the traces show the head one cell to the right. With that, the machine is

$$
M = (\{A, B, C, D, E, q_R\},\ \{a, b\},\ \{a, b, X, Y, \sqcup\},\ \delta,\ A,\ E,\ q_R)
$$

- $Q = \{A, B, C, D, E, q_R\}$: the five drawn states and the reject state, $6$ states.
- $\Sigma = \{a, b\}$: the input symbols.
- $\Gamma = \{a, b, X, Y, \sqcup\}$: the input symbols, the two marks and the blank.
- $\delta$: the table. The four working states A to D and the five tape symbols give $4 \times 5 = 20$ pairs. Of these, $10$ have a rule and $20 - 10 = 10$ are Halt cells that go to $q_R$.
- $q_0 = A$, $q_A = E$, $q_R = q_R$.

The slide's state A and the accept state $q_A$ are different things: this machine's $q_A$ is E.

### Running the Machine on $aabb$ {pin:tm1-anbn-machine} {#tm1-anbn-trace}

A diagram shows the rules, but you only see that they work by running them. Keep {{fig:tm1-anbn-machine}} in view: every row below reads one cell of its table.

**Given.** The machine of [Slide 18](#slide:TM1-18), as tabled in {{fig:tm1-anbn-machine}}, with start state A and accept state E. The input $w = aabb$, with the cells numbered from 0, so the tape is $a\,a\,b\,b\,\sqcup\,\sqcup \dots$ and the head is on cell 0.

**Find.** Whether the machine accepts $aabb$, and the move that decides it.

**Method.** At each move, look up the cell (current state, symbol under the head). If it holds a rule, write, move and change state. If it says Halt, the machine rejects. If the state is E, it accepts.

In the table, the tape after each move is written with the cell under the head underlined.

Move 1: the machine is in A and reads $a$ in cell 0. Row A, column a says "B, X, R", so it writes X, moves to cell 1 and enters B. The tape is now $X\underline{a}bb$.

Move 2: in B it reads $a$ in cell 1. Row B, column a says "B, a, R", so it leaves the $a$, moves to cell 2 and stays in B: $Xa\underline{b}b$.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{a}bb$ | round 1: mark the leftmost a |
| 2 | B | 1 | a | B, a, R | $Xa\underline{b}b$ | skip an unmarked a |
| 3 | B | 2 | b | C, Y, L | $X\underline{a}Yb$ | first unmarked b: mark it, turn back |
| 4 | C | 1 | a | C, a, L | $\underline{X}aYb$ | walk back over a |
| 5 | C | 0 | X | A, X, R | $X\underline{a}Yb$ | rightmost X found: round 1 ends |
| 6 | A | 1 | a | B, X, R | $XX\underline{Y}b$ | round 2: mark the next a |
| 7 | B | 2 | Y | B, Y, R | $XXY\underline{b}$ | skip the Y of round 1 |
| 8 | B | 3 | b | C, Y, L | $XX\underline{Y}Y$ | mark the b, turn back |
| 9 | C | 2 | Y | C, Y, L | $X\underline{X}YY$ | walk back over Y |
| 10 | C | 1 | X | A, X, R | $XX\underline{Y}Y$ | round 2 ends |
| 11 | A | 2 | Y | D, Y, R | $XXY\underline{Y}$ | no unmarked a left: start the check |
| 12 | D | 3 | Y | D, Y, R | $XXYY\underline{\sqcup}$ | skip Y |
| 13 | D | 4 | $\sqcup$ | E, $\sqcup$, R | $XXYY\sqcup\underline{\sqcup}$ | blank right after the Y's: accept |

So the run has three phases. Round 1 is moves 1 to 5, round 2 is moves 6 to 10, and the check is moves 11 to 13. The machine enters E after **13 moves**, with the tape $XXYY$.

Here is a second way to count the moves, from what each phase must do on $a^nb^n$. In each round, A makes 1 move. B then skips $n - 1$ symbols: the a's still unmarked and the Y's of earlier rounds. B makes 1 move on the b. C then skips $n - 1$ symbols back and makes 1 move on the X. A round therefore takes $1 + (n - 1) + 1 + (n - 1) + 1 = 2n + 1$ moves. The check takes 1 move of A on the first Y, $n - 1$ skips by D and 1 move of D on the blank: $1 + (n - 1) + 1 = n + 1$ moves. In total:

$$
n(2n + 1) + (n + 1) = 2n^2 + 2n + 1
$$

**Check.** With $n = 2$ the count gives $2 \times 2^2 + 2 \times 2 + 1 = 8 + 4 + 1 = 13$ moves, the same as the last row of the table. A missed skip or a forgotten step onto the X would make the two counts differ.

**Answer.** The machine **accepts** $aabb$: in move 13, state D reads the blank in cell 4 and enters the accept state E.

:::widget tm-run preset=tm1-anbn input=aabb step=0
Step through the 13 moves. Before each one, find the table cell it will use, then watch which cell of the tape changes. The widget writes the blank as B, as Slide 18 does.
:::

:::pitfall Stopping when the input has been read
- A DFA stops when its input runs out, so it is tempting to stop a TM there too. In this trace the last input symbol, the b in cell 3, is read in move 8. The machine is not done: it walks back, marks nothing more, and needs 5 more moves before it accepts in move 13.
:::

### Strings the Machine Rejects {pin:tm1-anbn-machine} {#tm1-anbn-reject}

A correct machine must also say no to every string outside the language. Two kinds of bad string test this one: a string with too few b's, and a string with the letters out of order. {{fig:tm1-anbn-machine}} is still the table to read from.

:::example Running $aab$ and $abab$
**Given.** The machine of {{fig:tm1-anbn-machine}}, start state A. Input (a) is $aab$ and input (b) is $abab$, each starting in cell 0.

**Find.** For each input, whether the machine accepts, and the move where it decides.

**Method.** The same lookup as in the $aabb$ trace: a Halt cell rejects.

**(a) The input $aab$.** Moves 1 to 5 are round 1. The new row is the last one. B has skipped the Y in cell 2 and stands on cell 3, which holds the blank. Row B, column $\sqcup$ says Halt.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{a}b$ | round 1: mark the leftmost a |
| 2 | B | 1 | a | B, a, R | $Xa\underline{b}$ | skip an unmarked a |
| 3 | B | 2 | b | C, Y, L | $X\underline{a}Y$ | mark the only b, turn back |
| 4 | C | 1 | a | C, a, L | $\underline{X}aY$ | walk back over a |
| 5 | C | 0 | X | A, X, R | $X\underline{a}Y$ | round 1 ends |
| 6 | A | 1 | a | B, X, R | $XX\underline{Y}$ | round 2: mark the second a |
| 7 | B | 2 | Y | B, Y, R | $XXY\underline{\sqcup}$ | skip the Y |
| 8 | B | 3 | $\sqcup$ | Halt | $XXY\sqcup\underline{\sqcup}$ | no b for the second a: reject |

**(b) The input $abab$.** Move 4 is the first time A reads a Y after only one round, and move 5 is the first time D meets an $a$.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{b}ab$ | round 1: mark the leftmost a |
| 2 | B | 1 | b | C, Y, L | $\underline{X}Yab$ | mark the b, turn back |
| 3 | C | 0 | X | A, X, R | $X\underline{Y}ab$ | round 1 ends |
| 4 | A | 1 | Y | D, Y, R | $XY\underline{a}b$ | A sees Y: start the check |
| 5 | D | 2 | a | Halt | $XYa\underline{b}$ | an a after the b's: reject |

**Check.**

- (a) The input $aab$ has 2 a's and 1 b, so round 2 has no b left to pair with. The run must fail inside B, on the blank after the input, and it does.
- (b) In $abab$ the second a comes after a b. A meets the Y of cell 1 before it reaches that a. So the a can be met only by D, and D has no rule for a.

**Answer.**

- (a) The machine **rejects** $aab$ in move 8, when B reads the blank in cell 3.
- (b) It **rejects** $abab$ in move 5, when D reads the $a$ in cell 2.
:::

:::widget tm-run preset=tm1-anbn input=abab step=0
Run abab to the end and name the empty table cell that stops it. Then type aab as the input and find the move where B runs out of tape.
:::

:::question Tracing two more strings {#tm1-q-trace-two}
Use the transition table of {{fig:tm1-anbn-machine}}, start state A, cells numbered from 0.

- **(a)** Trace the machine on $abb$, one move per row, until it halts. Say whether it accepts or rejects, and which cell of the table decides.
- **(b)** Do the same for $ba$.
:::

:::solution
**Given.** The cells of the table that these runs can use, each written (next state, write, move):

| State | a | b | X | Y | $\sqcup$ |
| :- | :- | :- | :- | :- | :- |
| A | B, X, R | Halt | Halt | D, Y, R | Halt |
| B | B, a, R | C, Y, L | Halt | B, Y, R | Halt |
| C | C, a, L | Halt | A, X, R | C, Y, L | Halt |
| D | Halt | Halt | Halt | D, Y, R | E, $\sqcup$, R |

A Halt cell rejects, and E accepts. Inputs: (a) $abb$, (b) $ba$, each starting in cell 0 in state A.

**Find.** (a) and (b): accept or reject, and the deciding cell.

**Method.** At each move look up (state, symbol under the head); a Halt cell rejects, entering E accepts.

**(a) The input $abb$.** Move 1: A reads $a$ in cell 0. Row A, column a says "B, X, R", so the tape becomes $Xbb$ and the head goes to cell 1 in B. Move 2: B reads $b$ in cell 1. Row B, column b says "C, Y, L", so cell 1 becomes Y and the head goes back to cell 0 in C.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{b}b$ | mark the only a |
| 2 | B | 1 | b | C, Y, L | $\underline{X}Yb$ | pair it with the first b |
| 3 | C | 0 | X | A, X, R | $X\underline{Y}b$ | round 1 ends |
| 4 | A | 1 | Y | D, Y, R | $XY\underline{b}$ | no a left: start the check |
| 5 | D | 2 | b | Halt | $XYb\underline{\sqcup}$ | an unmarked b is left: reject |

The run stops in move 5 at row D, column b.

**(b) The input $ba$.** Move 1: A reads $b$ in cell 0. Row A, column b says Halt, so the machine rejects at once. The tape is unchanged, and the head ends on cell 1.

**Check.**

- (a) $abb$ has 1 a and 2 b's, so after the only round one b is still unmarked. Only the check in D can find it, and the trace fails exactly there.
- (b) Every string of the language starts with an a, and $ba$ does not. So the very first lookup must fail.

**Answer.**

- (a) The machine **rejects** $abb$ in move 5: state D reads the unmarked b in cell 2, and row D, column b is Halt.
- (b) It **rejects** $ba$ in move 1: row A, column b is Halt.

Part (a) shows the check in D at work; part (b) shows a reject before any round starts.
:::

:::question A shortcut that skips the check {#tm1-q-skip-check}
A classmate wants a smaller machine. They delete states D and E and change one rule: in state A, on reading Y, the machine goes straight to the accept state. Their reason: "When A sees a Y, every a has been paired, so the string is good." Find a string on which the classmate's machine gives the wrong answer, and explain what the deleted states were checking.
:::

:::solution
**Answer.** The classmate's machine accepts $aabbb$, which has 2 a's and 3 b's, so it is wrong. When A sees a Y, every a has been paired, but there may still be unmarked b's to the right. States D and E checked that only Y's are left after the a's run out.

**Why.**

1. On $aabbb$ the two rounds read only cells 0 to 3. Those cells hold $a\,a\,b\,b$, as in the input $aabb$, so the rounds run as there. After 10 moves the tape is $XXYYb$ and the machine is in A on cell 2.
2. A reads the Y in cell 2. The classmate's rule accepts here, after 11 moves.
3. The string has $2$ a's and $3$ b's, and $2 \ne 3$, so it is not in $\{a^nb^n \mid n \ge 1\}$. The accept is wrong.
4. The slides' machine goes to D instead. D skips the Y in cell 3 and reads the b in cell 4. Row D, column b is Halt, so it rejects in move 13: 12 moves on drawn arrows, then the failed lookup.
5. So pairing can catch too few b's (B runs into the blank, as on $aab$), but only the check in D can catch too many.

**Common wrong answer.** "B already fails when the b's do not match, so the check is extra." B fails only when an a has no b to pair with. Extra b's are never visited by B, because each round stops at the first unmarked b.
:::

:::question Accepting the empty string too {#tm1-q-empty-string}
Change the slides' machine so that it accepts $\{a^nb^n \mid n \ge 0\}$, which also holds the empty string. Give the one rule you add, and explain why no string other than the empty string changes its answer.
:::

:::solution
**Answer.** Add the rule $\delta(A, \sqcup) = (E, \sqcup, R)$, which fills the cell in row A, column $\sqcup$. Only the empty input ever makes A read a blank, so every other answer stays the same.

**Why.**

1. On the empty input the tape is all blanks, so in move 1 A reads $\sqcup$ in cell 0. The old cell says Halt, so the old machine rejects. With the new rule it enters E after 1 move and accepts.
2. On a non-empty input, A's first read is the input's first symbol, which is a or b, never a blank.
3. After that, A is entered only by C's rule on X, which steps one cell right of the X marked in this round. That cell is either an a, if the input has more a's, or a Y. A Y is there in two cases. It was marked in this round, because the b came right after the a. Or it was marked in an earlier round. If the cell held a blank, B would have read that blank in this round and rejected before C ever ran.
4. So after a round A reads a or Y, never a blank, and the new rule never fires on a non-empty input. For example on $ab$ the moves are still the 5 moves of the formula $2n^2 + 2n + 1$ with $n = 1$: $2 + 2 + 1 = 5$.

**Common wrong answer.** "Make the start state A an accept state." The machine halts the moment it enters an accept state, and it is in A at the start. So it would accept every input after 0 moves, $b$ and $aab$ included.
:::

{pin:none}

:::question Design a machine for $a^nb^{2n}$ {#tm1-q-design-ab2n}
Design a Turing machine over $\Sigma = \{a, b\}$ for the language $\{a^nb^{2n} \mid n \ge 1\}$: some a's followed by twice as many b's (so $abb$ and $aabbbb$ are in it).

- **(a)** Draw the transition diagram and give its table, with Halt for every pair that has no rule.
- **(b)** Trace your machine on $abb$ and show that it accepts.
- **(c)** Trace it on $ab$ and show that it rejects.
:::

:::solution
**Given.** $\Sigma = \{a, b\}$; the language $\{a^nb^{2n} \mid n \ge 1\}$; inputs $abb$ and $ab$, starting in cell 0.

**Find.** (a) The transition table and diagram. (b) The run on $abb$. (c) The run on $ab$.

**Method.** Pair each a with two b's. Each round marks the leftmost unmarked a with X and the next two unmarked b's with Y, then walks back. When the a's run out, accept only if only Y's are left.

**(a) The machine.** The plan needs one state more than the $a^nb^n$ machine. After the first b of a pair is marked, a new state F demands a second b right after it. The states and their jobs:

- A starts a round.
- B looks for the first unmarked b.
- F marks the second b.
- C walks back.
- D checks that only Y's are left.
- E accepts.

The tape alphabet is $\Gamma = \{a, b, X, Y, \sqcup\}$.

| State | a | b | X | Y | $\sqcup$ |
| :- | :- | :- | :- | :- | :- |
| $\to$ A | B, X, R | Halt | Halt | D, Y, R | Halt |
| B | B, a, R | F, Y, R | Halt | B, Y, R | Halt |
| F | Halt | C, Y, L | Halt | Halt | Halt |
| C | C, a, L | Halt | A, X, R | C, Y, L | Halt |
| D | Halt | Halt | Halt | D, Y, R | E, $\sqcup$, R |
| E | Halt | Halt | Halt | Halt | Halt |

B marks the first b and moves right into F. That places the head on the cell where the second b must be. When F reads a b, it marks it and moves left into C. For a Halt cell in a working state, copy the scanned symbol and move right into the implicit reject state $q_R$. Entering E accepts.

**(b) The run on $abb$.** Move 1 uses (A, a), so cell 0 becomes X and B starts on cell 1. Move 2 uses (B, b), so cell 1 becomes Y and the head moves right to cell 2 in F.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{b}b$ | mark the a |
| 2 | B | 1 | b | F, Y, R | $XY\underline{b}$ | first b of the pair |
| 3 | F | 2 | b | C, Y, L | $X\underline{Y}Y$ | second b of the pair, turn back |
| 4 | C | 1 | Y | C, Y, L | $\underline{X}YY$ | walk back over Y |
| 5 | C | 0 | X | A, X, R | $X\underline{Y}Y$ | round ends |
| 6 | A | 1 | Y | D, Y, R | $XY\underline{Y}$ | no a left: check |
| 7 | D | 2 | Y | D, Y, R | $XYY\underline{\sqcup}$ | skip Y |
| 8 | D | 3 | $\sqcup$ | E, $\sqcup$, R | $XYY\sqcup\underline{\sqcup}$ | only Y's were left: accept |

**(c) The run on $ab$.** Move 1 marks cell 0 with X and enters B on cell 1. Move 2 marks cell 1 with Y and enters F on cell 2.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | A | 0 | a | B, X, R | $X\underline{b}\sqcup$ | mark the a |
| 2 | B | 1 | b | F, Y, R | $XY\underline{\sqcup}$ | mark the first b |
| 3 | F | 2 | $\sqcup$ | Halt | $XY\sqcup\underline{\sqcup}$ | second b is missing, so enter $q_R$ on cell 3 |

**Check.**

- (b) A run that accepts must leave one X for each a and two Y's for each X. The final tape $XYY$ has $1$ X and $2$ Y's, and $2 = 2 \times 1$.
- (c) $ab$ has 1 b where 2 are needed. So a correct machine must fail while it looks for the second b of the first pair, which is the job of F. It does.

**Answer.**

- (a) The table has six named states A, B, F, C, D and E, plus the implicit reject state $q_R$. F sits between B and C.
- (b) The machine **accepts** $abb$ in move 8.
- (c) It **rejects** $ab$ in move 3, when F reads the blank and enters $q_R$.
:::

[The transition diagram](#fig:tm1-ab2n-machine) shows where the two b's are marked in a round.

:::diagram tm1-ab2n-machine
The machine for $\{a^nb^{2n} \mid n \ge 1\}$, with the path from B through F to C marked in blue.
:::

:::explain
The incoming arrow marks A as the start. Read each label as (symbol read, symbol written, move). Follow the blue arrows: B marks the first b and moves right to F, then F marks the second b and moves left to C. D checks the remaining Y's, and the double circle marks E as accepting. A missing rule in a working state means Halt in the table. Find the arrow that returns from C to A to start the next round.
:::

## Language of a Turing Machine {slides:TM1-19} {#tm1-recognizable-decidable}

Every DFA stops when its input runs out. A Turing machine has no such moment. Its head can walk past the input onto the blanks and keep going, so a run may never end.

Here is a small case. A machine has one working state $q_0$ and the rules $\delta(q_0, a) = (q_0, a, R)$, $\delta(q_0, b) = (q_0, b, R)$ and $\delta(q_0, \sqcup) = (q_0, \sqcup, R)$. On the input $a$, move 1 goes from cell 0 to cell 1. Move 2 reads the blank in cell 1 and goes to cell 2. Move 3 reads the blank in cell 2 and goes to cell 3. Every later move does the same, one cell further right. No rule ever leads to $q_A$ or $q_R$, so the machine never halts. [Slide 19](#slide:TM1-19) says it this way: there can be strings on which $M$ **neither accepts nor rejects** (it basically goes into an infinite loop).

So a run of a TM $M$ on an input $w$ ends in one of three ways:

- $M$ **accepts** $w$: it enters $q_A$ and halts.
- $M$ **rejects** $w$: it enters $q_R$ and halts. In the slides' table this is a Halt cell.
- $M$ **loops** on $w$: it never enters $q_A$ or $q_R$ and runs forever.

"$M$ does not accept $w$" covers the last two: it rejects or it loops.

{{fig:tm1-outcomes}} draws the three ways a run can end, and which of them each kind of machine allows.

:::diagram tm1-outcomes
The three ways a run of a TM can end (accept, reject, loop), what a halting TM allows, and the two classes of languages defined from them.
:::

:::explain
On the left an input $w$ goes into the machine $M$. Three arrows leave it. The green arrow goes to accept: the machine entered $q_A$. The red arrow goes to reject: it entered $q_R$. The grey dashed arrow goes to loop: it never stops. The box under the arrows says which strings form $L(M)$: only those on the green arrow. On the right, the upper row describes any TM, where all three arrows can occur. The lower row describes a halting TM, where the dashed loop arrow is crossed out. Find the row that defines a decidable language.
:::

The **language of $M$**, written $L(M)$, is the set of strings it accepts:

$$
L(M) = \{w \mid M \text{ accepts } w\}
$$

Strings it rejects and strings on which it loops are both outside $L(M)$. We say $M$ **recognizes** the language $L(M)$. Keep the two words apart: a machine accepts one string, and it recognizes its whole language. Here $L$ names a language; on an arrow, L still means "move left".

A **halting TM** is a TM that halts on every input: for every $w \in \Sigma^*$ (the slide writes $\forall w$, "for all $w$"), $M$ either accepts $w$ or rejects $w$. It never loops. Later parts also call a halting TM a **decider**. Do not confuse it with a halting state. $q_A$ and $q_R$ are the halting states, and every TM has them. Only some TMs reach one of them on every input.

Two classes of languages are defined from these machines.

- A language $L$ is **Turing recognizable** if some TM $M$ has $L = L(M)$. On a string outside $L$ such an $M$ may reject or may loop.
- A language $L$ is **Turing decidable**, or simply **decidable**, if some halting TM $M$ has $L = L(M)$. Such an $M$ answers yes or no on every string.

The $a^nb^n$ machine shows that $\{a^nb^n \mid n \ge 1\}$ is decidable, because it halts on every input. Each of its parts ends, for these reasons:

1. B moves right only over a's and Y's. The input is finite and is followed by blanks. So B soon meets a b and goes to C. Or it meets a blank or an X, where the cell is Halt, and it rejects.
2. C moves left only over a's and Y's. It always meets an X, because A wrote one at the start of this round, so it goes back to A.
3. D moves right only over Y's, so it meets a blank or another symbol and stops, by accepting or rejecting.
4. Each round turns one more a into X. An input of length $|w|$ has at most $|w|$ a's, so after at most $|w|$ rounds A reads something other than a, and goes to D or rejects.

The runs above agree: $aabb$ halts after 13 moves, $aab$ after 7 moves and a failed lookup, $abab$ after 4 moves and a failed lookup.

Every decidable language is also Turing recognizable, because a halting TM is a TM. The other way round fails: some languages are Turing recognizable and not decidable. The first example, $A_{TM}$, comes in [part 25](#ud1-atm-undecidable).

The slide ends with a **Remark**: Turing recognizable languages are also called **recursively enumerable** languages, and Turing decidable languages are also called **recursive** languages. These are the same two classes with older names. These notes keep "Turing recognizable" and "decidable".

:::pitfall Two mistakes about recognizing and deciding
- **Reading "does not accept" as "rejects".** A recognizer for $L$ must accept every string in $L$, but on a string outside $L$ it may loop forever. The one-state machine above recognizes $\emptyset$, the empty language, and it rejects nothing: it loops on every input.
- **Turning a recognizer into a halting TM by a time limit.** "Run it for 1000 moves, then reject" looks safe, but some strings in the language need more moves. The $a^nb^n$ machine needs $2n^2 + 2n + 1$ moves to accept $a^nb^n$. For $n = 22$ that is $2 \times 484 + 44 + 1 = 968 + 44 + 1 = 1013$ moves, so the limit would reject $a^{22}b^{22}$, which is in the language.
:::

### Practice with a Machine That Can Loop {pin:tm1-m2} {#tm1-m2-practice}

The machines so far halt on every input. The next three questions use one that does not. {{fig:tm1-m2}} draws it; call it $M_2$.

:::diagram tm1-m2
Machine $M_2$ over $\{0, 1\}$: start state $q_0$, a second state $q_1$, the accept state $q_A$ and the reject state $q_R$.
:::

:::explain
The start state $q_0$ is on the left, with the arrow from nowhere. Each arrow label is (symbol read, symbol written, move). $q_0$ has a loop for 0 and arrows to $q_1$ and to $q_A$. $q_1$ has an arrow back to $q_0$ and one arrow to $q_R$ that carries two labels. The accept state $q_A$ has a double circle. Find the only arrow whose move is L.
:::

:::question The 7-tuple of a drawn machine {#tm1-q-m2-tuple}
For the machine $M_2$ of {{fig:tm1-m2}}, write the 7-tuple $(Q, \Sigma, \Gamma, \delta, q_0, q_A, q_R)$, and give $\delta$ as a transition table with one row for each state that has rules.
:::

:::solution
**Given.** The drawing of $M_2$. Its arrows, with labels written read, write, move:

| Arrow | Label |
| :- | :- |
| loop on $q_0$ | 0, 0, R |
| $q_0$ to $q_1$ | 1, 1, L |
| $q_0$ to $q_A$ | $\sqcup$, $\sqcup$, R |
| $q_1$ to $q_0$ | 0, 0, R |
| $q_1$ to $q_R$ | 1, 1, R and $\sqcup$, $\sqcup$, R |

$q_A$ is drawn with a double circle.

**Find.** The seven parts of $M_2$, and $\delta$ as a table.

**Method.** Read each part off the drawing. The states are the circles, and each arrow label becomes one table cell, written next state, symbol written, move.

1. **States.** The circles are $q_0$, $q_1$, $q_A$ and $q_R$, so $Q = \{q_0, q_1, q_A, q_R\}$.
2. **Input alphabet.** $M_2$ runs on strings of 0's and 1's, so $\Sigma = \{0, 1\}$.
3. **Tape alphabet.** The labels read and write only 0, 1 and the blank, so $\Gamma = \{0, 1, \sqcup\}$.
4. **Start, accept and reject states.** The arrow from nowhere enters $q_0$; the double circle is $q_A$; the remaining halting state is $q_R$.
5. **The table.** Each label of an arrow out of $q_0$ or $q_1$ fills one cell. The label "1, 1, L" on the arrow from $q_0$ to $q_1$, for example, fills row $q_0$, column 1 with "$q_1$, 1, L".

| State | 0 | 1 | $\sqcup$ |
| :- | :- | :- | :- |
| $\to q_0$ | $q_0$, 0, R | $q_1$, 1, L | $q_A$, $\sqcup$, R |
| $q_1$ | $q_0$, 0, R | $q_R$, 1, R | $q_R$, $\sqcup$, R |

**Check.** The two working states and the three tape symbols give $2 \times 3 = 6$ pairs. The drawing has $1 + 1 + 1 + 1 + 2 = 6$ labels: one on each of the four single arrows and two on the arrow to $q_R$. Every cell of the table is filled, with no Halt, so no label was lost or used twice.

**Answer.** $M_2 = (\{q_0, q_1, q_A, q_R\},\ \{0, 1\},\ \{0, 1, \sqcup\},\ \delta,\ q_0,\ q_A,\ q_R)$, with $\delta$ as in the table.
:::

:::question Three runs of $M_2$ {#tm1-q-m2-runs}
Run $M_2$ of {{fig:tm1-m2}} on each input, one move per row, starting in $q_0$ on cell 0. Say whether it accepts, rejects or loops, and give the reason.

- **(a)** $00$
- **(b)** $1$
- **(c)** $01$
:::

:::solution
**Given.** $\delta$ of $M_2$: $\delta(q_0, 0) = (q_0, 0, R)$, $\delta(q_0, 1) = (q_1, 1, L)$, $\delta(q_0, \sqcup) = (q_A, \sqcup, R)$, $\delta(q_1, 0) = (q_0, 0, R)$, $\delta(q_1, 1) = (q_R, 1, R)$, $\delta(q_1, \sqcup) = (q_R, \sqcup, R)$. A move left from cell 0 leaves the head on cell 0. Inputs $00$, $1$ and $01$.

**Find.** For each input: accept, reject or loop, with the reason.

**Method.** Look up (state, symbol) at each move. Entering $q_A$ or $q_R$ ends the run. Suppose the state, the head's cell and the whole tape are all the same as at an earlier move. Then the run loops: each pair has exactly one rule, so the same moves repeat forever.

**(a) The input $00$.** Move 1: $q_0$ reads 0 in cell 0; the rule $(q_0, 0, R)$ keeps the 0 and moves to cell 1. Move 2: $q_0$ reads 0 in cell 1 and moves to cell 2 in the same way.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | $q_0$ | 0 | 0 | $q_0$, 0, R | $0\underline{0}$ | skip a 0 |
| 2 | $q_0$ | 1 | 0 | $q_0$, 0, R | $00\underline{\sqcup}$ | skip a 0 |
| 3 | $q_0$ | 2 | $\sqcup$ | $q_A$, $\sqcup$, R | $00\sqcup\underline{\sqcup}$ | end of input, no 1 met: accept |

$M_2$ enters $q_A$ in move 3.

**(b) The input $1$.** The run has two moves.

1. **Move 1.** $q_0$ reads the 1 in cell 0 and uses the rule $(q_1, 1, L)$: it writes 1 back and enters $q_1$. A move left from cell 0 is not possible, so by the left end rule the head stays on cell 0.
2. **Move 2.** $q_1$ reads the same 1 in cell 0, and the rule $(q_R, 1, R)$ enters $q_R$.

**(c) The input $01$.** Move 1: $q_0$ reads 0 in cell 0 and moves to cell 1. Move 2: $q_0$ reads 1 in cell 1, and the rule $(q_1, 1, L)$ sends the head back to cell 0 in $q_1$.

| Move | State | Cell | Reads | Rule | Tape after | Why |
| :-: | :-: | :-: | :-: | :- | :- | :- |
| 1 | $q_0$ | 0 | 0 | $q_0$, 0, R | $0\underline{1}$ | skip a 0 |
| 2 | $q_0$ | 1 | 1 | $q_1$, 1, L | $\underline{0}1$ | a 1: step back |
| 3 | $q_1$ | 0 | 0 | $q_0$, 0, R | $0\underline{1}$ | $q_1$ reads 0: step right again |
| 4 | $q_0$ | 1 | 1 | $q_1$, 1, L | $\underline{0}1$ | same as move 2 |

After move 4 the machine is in $q_1$ with the head on cell 0 and the tape $01$: exactly as after move 2. Moves 3 and 4 therefore repeat forever, and no move ever enters $q_A$ or $q_R$.

**Check.**

- (a) Each move of $q_0$ on a 0 goes right, so on $00$ the head reaches the blank in cell 2 after 2 moves. Cell 2 is the length of the input, and move 3 is on that blank.
- (b) $q_1$ is entered only by a move left from a 1. It can read a 1 next only if that move left the head where it was, which happens on cell 0. So the reject comes from the left end rule.
- (c) Every rule of this run writes back the symbol it read, so the tape stays $01$. The head only swings between cells 0 and 1, so a situation must repeat.

**Answer.**

- (a) $M_2$ **accepts** $00$ in move 3.
- (b) It **rejects** $1$ in move 2, after the left end rule kept the head on cell 0.
- (c) It **loops** on $01$: the situation after move 2 comes back after move 4, so the run never halts.
:::

:::question Halting, recognizable, decidable {#tm1-q-m2-classes}
Use $M_2$ of {{fig:tm1-m2}} again.

- **(a)** Is $M_2$ a halting TM?
- **(b)** Which language does $M_2$ recognize?
- **(c)** Is $L(M_2)$ Turing recognizable? Is it decidable? Justify both.
:::

:::solution
**Given.** $\delta$ of $M_2$ as drawn. In $q_0$, a 0 moves right, a 1 goes left into $q_1$, and a blank accepts. In $q_1$, a 0 goes right back into $q_0$, and a 1 or a blank rejects.

**Find.** (a) Whether $M_2$ halts on every input. (b) $L(M_2)$. (c) Whether $L(M_2)$ is Turing recognizable and whether it is decidable.

**Method.** Sort the inputs by what $M_2$ does with them. Then apply the definitions: recognizable needs some TM with that language, and decidable needs some halting TM with it.

**(a) Halting?** No. Take $0010$. $M_2$ moves right over the 0's in cells 0 and 1 and reads the 1 in cell 2. It goes left to cell 1 in $q_1$, reads the 0 there and goes right to cell 2 in $q_0$. There it reads the same 1 again and goes left again. The head swings between cells 1 and 2 forever, and the last 0, in cell 3, is never read. One input that loops is enough: $M_2$ is not a halting TM.

**(b) The language.** Every input falls into one of three kinds.

1. All 0's, $0^k$ with $k \ge 0$: $q_0$ moves right $k$ times and reads the blank in cell $k$, so $M_2$ accepts.
2. First symbol 1: $q_0$ reads it in cell 0, the left move keeps the head there, and $q_1$ reads the same 1 and rejects.
3. Some 0's and then a 1, $0^k1\dots$ with $k \ge 1$. At the first 1, in cell $k$, the head goes left to cell $k - 1$, which holds 0. Then $q_1$ sends it right again onto the same 1. It loops, as on $0010$ with $k = 2$.

Only kind 1 is accepted, so $L(M_2) = \{0^k \mid k \ge 0\}$, which includes the empty string.

**(c) Recognizable and decidable.**

1. $L(M_2)$ is **Turing recognizable**, because $M_2$ itself is a TM whose language it is.
2. $L(M_2)$ is also **decidable**. Change one rule to get a machine $M_3$ with $\delta(q_0, 1) = (q_R, 1, R)$. $M_3$ moves only right. It rejects at the first 1 and accepts at the first blank. An input of length $|w|$ has its first blank in cell $|w|$, so $M_3$ halts within $|w| + 1$ moves on every input. On $0010$ it rejects in move 3, at the 1 in cell 2.
3. $M_3$ accepts exactly the strings $0^k$, so $L(M_3) = L(M_2)$, and $M_3$ is a halting TM. That makes the language decidable.

**Check.**

- (a) On $0010$, after move 3 the machine is in $q_1$ on cell 1 with the tape $0010$. After move 5 it is there again, so the run repeats.
- (b) Run the three kinds on one short string each. $00$ is of kind 1 and is accepted after 3 moves. $1$ is of kind 2 and is rejected after 2 moves. $0010$ is of kind 3 and loops.
- (c) On kind 1 both $M_3$ and $M_2$ accept. On kinds 2 and 3 neither of them accepts.

**Answer.**

- (a) No: $M_2$ loops on $0010$.
- (b) $L(M_2) = \{0^k \mid k \ge 0\}$.
- (c) It is Turing recognizable, because $M_2$ recognizes it. It is decidable, because the halting TM $M_3$ recognizes it.

A machine that loops says nothing about its language: "decidable" asks whether some halting TM exists for the language.

**Common wrong answer.** "$M_2$ loops on some inputs, so its language is not decidable." Decidability belongs to the language, not to one machine. $M_2$ is one bad machine for $\{0^k \mid k \ge 0\}$, and $M_3$ is a good one.
:::

{pin:none}

{slides:TM1-3}

:::question Is the tape just a stack? {#tm1-q-tape-vs-stack}
A classmate says: "A Turing machine's tape is only a stack that it can read from both sides. So Turing machines accept the same languages as pushdown automata." Give a language that shows the classmate is wrong, and explain what the tape can do that the stack cannot.
:::

:::solution
**Answer.** The classmate is wrong. $\{a^nb^nc^n \mid n \ge 1\}$ is accepted by a Turing machine but by no pushdown automaton. A TM can read a symbol and keep it on the tape, and it can come back to it later. A PDA has direct access to the top of its stack. To reach a symbol below it, the PDA has to remove the symbols above it.

**Why.**

1. $\{a^nb^nc^n \mid n \ge 1\}$ is not context free, by the pumping lemma for context-free languages (page B). So no PDA accepts it.
2. A TM can accept it with the pairing plan of the $a^nb^n$ machine, made one step longer. Each round marks the leftmost unmarked a, the leftmost unmarked b and the leftmost unmarked c. When no a is left, it checks that no b or c is left. On $aabbcc$ the tape goes from $aabbcc$ after one round to $XaYbZc$, using a third mark Z, and after the second round to $XXYYZZ$. Then only marks are left, and the machine accepts.
3. The stack strategy of counting a’s and then matching b’s fails at the third count. On $aabbcc$ it pushes 2 symbols for the a's and pops 2 for the b's, so its stack is empty when the c's begin. Nothing records that there were 2 a's, so it cannot check that there are 2 c's.
4. The TM's marks stay on the tape after they are read. In round 2 it walks back over the Y and the Z of round 1, which a PDA could not do after popping.

**Common wrong answer.** "The PDA's stack has no size limit either, so the two have the same memory." Size is not the difference. The difference is access. A stack shows its top, which a PDA can inspect without changing it. Accessing deeper symbols requires popping. A TM can move to another cell while leaving the current symbol in place.
:::

{slides:TM1-18}

:::question Matching across a separator {#tm1-q-t11-1a}
From Tutorial 11, Question 1a. Construct a Turing machine for $L_1 = \{xcx \mid x \in \{a,b\}^*\}$.
:::

:::solution
**Given.** $L_1$ over $\{a,b,c\}$. Trace inputs `aca` and `acb`. Use `X` to mark a matched position.

**Find.** A Turing machine for the given language.

**Method.** Check that there is one separator. Pair the first unused letter on its left with the first unused letter on its right.

Use the tape with a left end. The head begins in cell 0. The symbol `#` marks cell 0 after setup, and `⊔` is the blank. The start state is `Start`. The machine halts in `Accept` or `Reject`. The tape alphabet contains the input letters, these two tape symbols and the marks defined here.

The setup makes room for `#` by shifting the input one cell right. A state beginning with `Carry` remembers the displaced letter while the head moves to its new cell. In the table, a list in the Read column gives one rule for each listed symbol. The word “same” means to write back the symbol just read.

| State | Read | Next state | Write | Move | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | `a` | `Carrya` | `#` | R | save the first a and put down the left marker |
| `Start` | `b` | `Carryb` | `#` | R | save the first b and put down the left marker |
| `Start` | `c` | `Carryc` | `#` | R | save the first c and put down the left marker |
| `Start` | `⊔` | `Before` | `#` | R | put down the left marker on empty input |
| `Carrya` | `a` | `Carrya` | `a` | R | write the carried a and save a for the next cell |
| `Carrya` | `b` | `Carryb` | `a` | R | write the carried a and save b for the next cell |
| `Carrya` | `c` | `Carryc` | `a` | R | write the carried a and save c for the next cell |
| `Carrya` | `⊔` | `SetupBack` | `a` | L | place the last a in its new cell |
| `Carryb` | `a` | `Carrya` | `b` | R | write the carried b and save a for the next cell |
| `Carryb` | `b` | `Carryb` | `b` | R | write the carried b and save b for the next cell |
| `Carryb` | `c` | `Carryc` | `b` | R | write the carried b and save c for the next cell |
| `Carryb` | `⊔` | `SetupBack` | `b` | L | place the last b in its new cell |
| `Carryc` | `a` | `Carrya` | `c` | R | write the carried c and save a for the next cell |
| `Carryc` | `b` | `Carryb` | `c` | R | write the carried c and save b for the next cell |
| `Carryc` | `c` | `Carryc` | `c` | R | write the carried c and save c for the next cell |
| `Carryc` | `⊔` | `SetupBack` | `c` | L | place the last c in its new cell |
| `SetupBack` | `a`, `b`, `c` | `SetupBack` | same | L | return over the shifted input |
| `SetupBack` | `#` | `Before` | same | R | start on the first input cell after the marker |
| `Before` | `a`, `b` | `Before` | same | R | look for the separator |
| `Before` | `c` | `After` | same | R | find the separator and inspect its right side |
| `After` | `a`, `b` | `After` | same | R | check the right block |
| `After` | `⊔` | `Back` | same | L | the shape is valid, so start pairing from the left |
| `Back` | `a`, `b`, `c`, `X` | `Back` | same | L | rewind across the input |
| `Back` | `#` | `Pick` | same | R | return to the beginning of the left block |
| `Pick` | `X` | `Pick` | same | R | skip a used left letter |
| `Pick` | `c` | `Finish` | same | R | the left block has no unused letter |
| `Pick` | `a` | `Crossa` | `X` | R | mark the next left a and remember it |
| `Crossa` | `a`, `b` | `Crossa` | same | R | walk to the separator |
| `Crossa` | `c` | `Matcha` | same | R | enter the right block |
| `Matcha` | `X` | `Matcha` | same | R | skip a used right letter |
| `Matcha` | `a` | `Back` | `X` | L | mark the matching right a and rewind |
| `Pick` | `b` | `Crossb` | `X` | R | mark the next left b and remember it |
| `Crossb` | `a`, `b` | `Crossb` | same | R | walk to the separator |
| `Crossb` | `c` | `Matchb` | same | R | enter the right block |
| `Matchb` | `X` | `Matchb` | same | R | skip a used right letter |
| `Matchb` | `b` | `Back` | `X` | L | mark the matching right b and rewind |
| `Finish` | `X` | `Finish` | same | R | skip a used right letter |
| `Finish` | `⊔` | `Accept` | same | R | the right block is exhausted as well |
| Any other nonhalting state | Any symbol with no rule for that state | `Reject` | same | R | Reject a missing or unequal match or an invalid input shape. |

The trace gives the state, head cell and tape **after** each move. Cells are numbered from 0. Blanks past the shown cells are implicit.

On `aca`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carryc` on cell 2 after the action to write the carried a and save c for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `aca` | Initial input |
| 1 | `Carrya` | 1 | `#ca` | save the first a and put down the left marker |
| 2 | `Carryc` | 2 | `#aa` | write the carried a and save c for the next cell |
| 3 | `Carrya` | 3 | `#ac⊔` | write the carried c and save a for the next cell |
| 4 | `SetupBack` | 2 | `#aca` | place the last a in its new cell |
| 5 | `SetupBack` | 1 | `#aca` | return over the shifted input |
| 6 | `SetupBack` | 0 | `#aca` | return over the shifted input |
| 7 | `Before` | 1 | `#aca` | start on the first input cell after the marker |
| 8 | `Before` | 2 | `#aca` | look for the separator |
| 9 | `After` | 3 | `#aca` | find the separator and inspect its right side |
| 10 | `After` | 4 | `#aca⊔` | check the right block |
| 11 | `Back` | 3 | `#aca⊔` | the shape is valid, so start pairing from the left |
| 12 | `Back` | 2 | `#aca⊔` | rewind across the input |
| 13 | `Back` | 1 | `#aca⊔` | rewind across the input |
| 14 | `Back` | 0 | `#aca⊔` | rewind across the input |
| 15 | `Pick` | 1 | `#aca⊔` | return to the beginning of the left block |
| 16 | `Crossa` | 2 | `#Xca⊔` | mark the next left a and remember it |
| 17 | `Matcha` | 3 | `#Xca⊔` | enter the right block |
| 18 | `Back` | 2 | `#XcX⊔` | mark the matching right a and rewind |
| 19 | `Back` | 1 | `#XcX⊔` | rewind across the input |
| 20 | `Back` | 0 | `#XcX⊔` | rewind across the input |
| 21 | `Pick` | 1 | `#XcX⊔` | return to the beginning of the left block |
| 22 | `Pick` | 2 | `#XcX⊔` | skip a used left letter |
| 23 | `Finish` | 3 | `#XcX⊔` | the left block has no unused letter |
| 24 | `Finish` | 4 | `#XcX⊔` | skip a used right letter |
| 25 | `Accept` | 5 | `#XcX⊔⊔` | the right block is exhausted as well |

On `acb`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carryc` on cell 2 after the action to write the carried a and save c for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `acb` | Initial input |
| 1 | `Carrya` | 1 | `#cb` | save the first a and put down the left marker |
| 2 | `Carryc` | 2 | `#ab` | write the carried a and save c for the next cell |
| 3 | `Carryb` | 3 | `#ac⊔` | write the carried c and save b for the next cell |
| 4 | `SetupBack` | 2 | `#acb` | place the last b in its new cell |
| 5 | `SetupBack` | 1 | `#acb` | return over the shifted input |
| 6 | `SetupBack` | 0 | `#acb` | return over the shifted input |
| 7 | `Before` | 1 | `#acb` | start on the first input cell after the marker |
| 8 | `Before` | 2 | `#acb` | look for the separator |
| 9 | `After` | 3 | `#acb` | find the separator and inspect its right side |
| 10 | `After` | 4 | `#acb⊔` | check the right block |
| 11 | `Back` | 3 | `#acb⊔` | the shape is valid, so start pairing from the left |
| 12 | `Back` | 2 | `#acb⊔` | rewind across the input |
| 13 | `Back` | 1 | `#acb⊔` | rewind across the input |
| 14 | `Back` | 0 | `#acb⊔` | rewind across the input |
| 15 | `Pick` | 1 | `#acb⊔` | return to the beginning of the left block |
| 16 | `Crossa` | 2 | `#Xcb⊔` | mark the next left a and remember it |
| 17 | `Matcha` | 3 | `#Xcb⊔` | enter the right block |
| 18 | `Reject` | 4 | `#Xcb⊔` | the pair has no special rule, so it rejects |

The first scan rejects at a blank before any `c` or at a second `c`. Otherwise it leaves the shape $ucv$ with $u,v \in \{a,b\}^*$. Each successful round marks one position in each block, in order from the left. If a right letter differs or is missing, the table rejects. When the left block runs out, the finish scan rejects if an unused right letter remains. These cases cover both different lengths and a mismatch at equal length. If the blocks agree, every pair succeeds and the finish scan reaches blank. Every scan is bounded by the input and its marker. Every successful round crosses out a left letter, so the machine halts.

**Check.** Split the inputs at the separator and compare their sides directly. For `aca`, both sides spell `a`. For `acb`, `a` and `b` differ at the first position. The singleton `c` splits into two empty blocks, so the finish scan accepts it without pairing.

**Answer.** The table gives a decider for $L_1$. It accepts `aca` and rejects `acb`.
:::

:::question Finding the boundary between two copies {#tm1-q-t11-1b}
From Tutorial 11, Question 1b. Construct a Turing machine for $L_2 = \{xx \mid x \in \{a,b\}^*\}$.
:::

:::solution
**Given.** $L_2$ over $\{a,b\}$. Trace inputs `aa` and `ab`. The marks `A` and `B` remember a left-half `a` or `b`. The marks `U` and `V` remember a right-half `a` or `b`. The comparison replaces used letters with `X`.

**Find.** A Turing machine for the given language.

**Method.** Locate the two halves by assigning letters from the outside in. Then compare the halves from left to right.

Use the tape with a left end. The head begins in cell 0. The symbol `#` marks cell 0 after setup, and `⊔` is the blank. The start state is `Start`. The machine halts in `Accept` or `Reject`. The tape alphabet contains the input letters, these two tape symbols and the marks defined here.

The setup makes room for `#` by shifting the input one cell right. A state beginning with `Carry` remembers the displaced letter while the head moves to its new cell. In the table, a list in the Read column gives one rule for each listed symbol. The word “same” means to write back the symbol just read.

| State | Read | Next state | Write | Move | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | `a` | `Carrya` | `#` | R | save the first a and put down the left marker |
| `Start` | `b` | `Carryb` | `#` | R | save the first b and put down the left marker |
| `Start` | `⊔` | `Left` | `#` | R | put down the left marker on empty input |
| `Carrya` | `a` | `Carrya` | `a` | R | write the carried a and save a for the next cell |
| `Carrya` | `b` | `Carryb` | `a` | R | write the carried a and save b for the next cell |
| `Carrya` | `⊔` | `SetupBack` | `a` | L | place the last a in its new cell |
| `Carryb` | `a` | `Carrya` | `b` | R | write the carried b and save a for the next cell |
| `Carryb` | `b` | `Carryb` | `b` | R | write the carried b and save b for the next cell |
| `Carryb` | `⊔` | `SetupBack` | `b` | L | place the last b in its new cell |
| `SetupBack` | `a`, `b` | `SetupBack` | same | L | return over the shifted input |
| `SetupBack` | `#` | `Left` | same | R | start on the first input cell after the marker |
| `Left` | `A`, `B` | `Left` | same | R | skip a letter assigned to the left half |
| `Left` | `a` | `ToEnd` | `A` | R | assign the first free a to the left half |
| `Left` | `b` | `ToEnd` | `B` | R | assign the first free b to the left half |
| `Left` | `U`, `V`, `⊔` | `ToCompare` | same | L | no free letter remains at the left boundary |
| `ToEnd` | `a`, `b`, `U`, `V` | `ToEnd` | same | R | find the end of the input |
| `ToEnd` | `⊔` | `Right` | same | L | scan back towards the last free letter |
| `Right` | `U`, `V` | `Right` | same | L | skip a letter assigned to the right half |
| `Right` | `a` | `BackSplit` | `U` | L | assign the last free a to the right half |
| `Right` | `b` | `BackSplit` | `V` | L | assign the last free b to the right half |
| `BackSplit` | `a`, `b`, `A`, `B`, `U`, `V` | `BackSplit` | same | L | rewind for another pair of half assignments |
| `BackSplit` | `#` | `Left` | same | R | begin another half assignment at the left edge |
| `ToCompare` | `A`, `B` | `ToCompare` | same | L | rewind over the left half for comparison |
| `ToCompare` | `#` | `Pick` | same | R | start comparing from the first left letter |
| `Pick` | `X` | `Pick` | same | R | skip used letters |
| `Pick` | `A` | `MatchA` | `X` | R | mark the first unused left letter and remember it |
| `MatchA` | `A`, `B`, `X` | `MatchA` | same | R | pass the rest of the left half and the used right letters |
| `MatchA` | `U` | `BackMatch` | `X` | L | mark the matching right letter and rewind |
| `Pick` | `B` | `MatchB` | `X` | R | mark the first unused left letter and remember it |
| `MatchB` | `A`, `B`, `X` | `MatchB` | same | R | pass the rest of the left half and the used right letters |
| `MatchB` | `V` | `BackMatch` | `X` | L | mark the matching right letter and rewind |
| `BackMatch` | `A`, `B`, `U`, `V`, `X` | `BackMatch` | same | L | return over the marked and unused letters |
| `BackMatch` | `#` | `Pick` | same | R | begin another comparison |
| `Pick` | `⊔` | `Accept` | same | R | both halves are exhausted |
| Any other nonhalting state | Any symbol with no rule for that state | `Reject` | same | R | Reject a missing or unequal match or an invalid input shape. |

The trace gives the state, head cell and tape **after** each move. Cells are numbered from 0. Blanks past the shown cells are implicit.

On `aa`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carrya` on cell 2 after the action to write the carried a and save a for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `aa` | Initial input |
| 1 | `Carrya` | 1 | `#a` | save the first a and put down the left marker |
| 2 | `Carrya` | 2 | `#a⊔` | write the carried a and save a for the next cell |
| 3 | `SetupBack` | 1 | `#aa` | place the last a in its new cell |
| 4 | `SetupBack` | 0 | `#aa` | return over the shifted input |
| 5 | `Left` | 1 | `#aa` | start on the first input cell after the marker |
| 6 | `ToEnd` | 2 | `#Aa` | assign the first free a to the left half |
| 7 | `ToEnd` | 3 | `#Aa⊔` | find the end of the input |
| 8 | `Right` | 2 | `#Aa⊔` | scan back towards the last free letter |
| 9 | `BackSplit` | 1 | `#AU⊔` | assign the last free a to the right half |
| 10 | `BackSplit` | 0 | `#AU⊔` | rewind for another pair of half assignments |
| 11 | `Left` | 1 | `#AU⊔` | begin another half assignment at the left edge |
| 12 | `Left` | 2 | `#AU⊔` | skip a letter assigned to the left half |
| 13 | `ToCompare` | 1 | `#AU⊔` | no free letter remains at the left boundary |
| 14 | `ToCompare` | 0 | `#AU⊔` | rewind over the left half for comparison |
| 15 | `Pick` | 1 | `#AU⊔` | start comparing from the first left letter |
| 16 | `MatchA` | 2 | `#XU⊔` | mark the first unused left letter and remember it |
| 17 | `BackMatch` | 1 | `#XX⊔` | mark the matching right letter and rewind |
| 18 | `BackMatch` | 0 | `#XX⊔` | return over the marked and unused letters |
| 19 | `Pick` | 1 | `#XX⊔` | begin another comparison |
| 20 | `Pick` | 2 | `#XX⊔` | skip used letters |
| 21 | `Pick` | 3 | `#XX⊔` | skip used letters |
| 22 | `Accept` | 4 | `#XX⊔⊔` | both halves are exhausted |

On `ab`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carryb` on cell 2 after the action to write the carried a and save b for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `ab` | Initial input |
| 1 | `Carrya` | 1 | `#b` | save the first a and put down the left marker |
| 2 | `Carryb` | 2 | `#a⊔` | write the carried a and save b for the next cell |
| 3 | `SetupBack` | 1 | `#ab` | place the last b in its new cell |
| 4 | `SetupBack` | 0 | `#ab` | return over the shifted input |
| 5 | `Left` | 1 | `#ab` | start on the first input cell after the marker |
| 6 | `ToEnd` | 2 | `#Ab` | assign the first free a to the left half |
| 7 | `ToEnd` | 3 | `#Ab⊔` | find the end of the input |
| 8 | `Right` | 2 | `#Ab⊔` | scan back towards the last free letter |
| 9 | `BackSplit` | 1 | `#AV⊔` | assign the last free b to the right half |
| 10 | `BackSplit` | 0 | `#AV⊔` | rewind for another pair of half assignments |
| 11 | `Left` | 1 | `#AV⊔` | begin another half assignment at the left edge |
| 12 | `Left` | 2 | `#AV⊔` | skip a letter assigned to the left half |
| 13 | `ToCompare` | 1 | `#AV⊔` | no free letter remains at the left boundary |
| 14 | `ToCompare` | 0 | `#AV⊔` | rewind over the left half for comparison |
| 15 | `Pick` | 1 | `#AV⊔` | start comparing from the first left letter |
| 16 | `MatchA` | 2 | `#XV⊔` | mark the first unused left letter and remember it |
| 17 | `Reject` | 3 | `#XV⊔` | the pair has no special rule, so it rejects |

After a completed assignment round the tape has equally long marked regions at its two ends. The unassigned letters are between them. If a round assigns the last free letter to the left, `Right` meets a left mark before finding a free letter. It rejects the odd length. Otherwise either another round starts or the marked regions fill the input, which makes them its two halves.

The comparison starts at the first letter of the left half. After each successful comparison, the used positions in each half form a prefix of that half. Hence the next pair compares the next corresponding positions. A mismatch rejects. If the halves agree, the table eventually finds only `X` before blank and accepts. The empty input reaches comparison with no letters and accepts. Each assignment or comparison round uses up letters, and each scan has a finite endpoint.

**Check.** A word of length $2$ can be $xx$ only with $\lvert x\rvert = 1$. Among words of length $2$ the candidates are therefore `aa` and `bb`. This rules out `ab`, whose two letters would match if the right mark for `b` were accidentally treated as the right mark for `a`.

**Answer.** The table gives a decider for $L_2$. It accepts `aa` and rejects `ab`.
:::

:::question Matching two pairs of block counts {#tm1-q-t11-2}
From Tutorial 11, Question 2. Design a Turing machine for $L_3 = \{a^x b^y c^x d^y \mid x,y \ge 0\}$.
:::

:::solution
**Given.** $L_3$ over $\{a,b,c,d\}$. Trace inputs `abcd` and `abc`. Uppercase letters `A`, `B`, `C` and `D` mark used copies of their lowercase letters.

**Find.** A Turing machine for the given language.

**Method.** Enforce the block order, then cross out one c per a and one d per b.

Use the tape with a left end. The head begins in cell 0. The symbol `#` marks cell 0 after setup, and `⊔` is the blank. The start state is `Start`. The machine halts in `Accept` or `Reject`. The tape alphabet contains the input letters, these two tape symbols and the marks defined here.

The setup makes room for `#` by shifting the input one cell right. A state beginning with `Carry` remembers the displaced letter while the head moves to its new cell. In the table, a list in the Read column gives one rule for each listed symbol. The word “same” means to write back the symbol just read.

| State | Read | Next state | Write | Move | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | `a` | `Carrya` | `#` | R | save the first a and put down the left marker |
| `Start` | `b` | `Carryb` | `#` | R | save the first b and put down the left marker |
| `Start` | `c` | `Carryc` | `#` | R | save the first c and put down the left marker |
| `Start` | `d` | `Carryd` | `#` | R | save the first d and put down the left marker |
| `Start` | `⊔` | `ShapeA` | `#` | R | put down the left marker on empty input |
| `Carrya` | `a` | `Carrya` | `a` | R | write the carried a and save a for the next cell |
| `Carrya` | `b` | `Carryb` | `a` | R | write the carried a and save b for the next cell |
| `Carrya` | `c` | `Carryc` | `a` | R | write the carried a and save c for the next cell |
| `Carrya` | `d` | `Carryd` | `a` | R | write the carried a and save d for the next cell |
| `Carrya` | `⊔` | `SetupBack` | `a` | L | place the last a in its new cell |
| `Carryb` | `a` | `Carrya` | `b` | R | write the carried b and save a for the next cell |
| `Carryb` | `b` | `Carryb` | `b` | R | write the carried b and save b for the next cell |
| `Carryb` | `c` | `Carryc` | `b` | R | write the carried b and save c for the next cell |
| `Carryb` | `d` | `Carryd` | `b` | R | write the carried b and save d for the next cell |
| `Carryb` | `⊔` | `SetupBack` | `b` | L | place the last b in its new cell |
| `Carryc` | `a` | `Carrya` | `c` | R | write the carried c and save a for the next cell |
| `Carryc` | `b` | `Carryb` | `c` | R | write the carried c and save b for the next cell |
| `Carryc` | `c` | `Carryc` | `c` | R | write the carried c and save c for the next cell |
| `Carryc` | `d` | `Carryd` | `c` | R | write the carried c and save d for the next cell |
| `Carryc` | `⊔` | `SetupBack` | `c` | L | place the last c in its new cell |
| `Carryd` | `a` | `Carrya` | `d` | R | write the carried d and save a for the next cell |
| `Carryd` | `b` | `Carryb` | `d` | R | write the carried d and save b for the next cell |
| `Carryd` | `c` | `Carryc` | `d` | R | write the carried d and save c for the next cell |
| `Carryd` | `d` | `Carryd` | `d` | R | write the carried d and save d for the next cell |
| `Carryd` | `⊔` | `SetupBack` | `d` | L | place the last d in its new cell |
| `SetupBack` | `a`, `b`, `c`, `d` | `SetupBack` | same | L | return over the shifted input |
| `SetupBack` | `#` | `ShapeA` | same | R | start on the first input cell after the marker |
| `ShapeA` | `a` | `ShapeA` | same | R | continue in the a block |
| `ShapeA` | `b` | `ShapeB` | same | R | continue in the b block |
| `ShapeA` | `c` | `ShapeC` | same | R | continue in the c block |
| `ShapeA` | `d` | `ShapeD` | same | R | continue in the d block |
| `ShapeA` | `⊔` | `Back` | same | L | the block order is valid |
| `ShapeB` | `b` | `ShapeB` | same | R | continue in the b block |
| `ShapeB` | `c` | `ShapeC` | same | R | continue in the c block |
| `ShapeB` | `d` | `ShapeD` | same | R | continue in the d block |
| `ShapeB` | `⊔` | `Back` | same | L | the block order is valid |
| `ShapeC` | `c` | `ShapeC` | same | R | continue in the c block |
| `ShapeC` | `d` | `ShapeD` | same | R | continue in the d block |
| `ShapeC` | `⊔` | `Back` | same | L | the block order is valid |
| `ShapeD` | `d` | `ShapeD` | same | R | continue in the d block |
| `ShapeD` | `⊔` | `Back` | same | L | the block order is valid |
| `Back` | `a`, `b`, `c`, `d`, `A`, `B`, `C`, `D` | `Back` | same | L | rewind over the blocks and their marks |
| `Back` | `#` | `Pick` | same | R | begin scanning from the left |
| `Pick` | `A`, `B` | `Pick` | same | R | skip a used first-block or second-block symbol |
| `Pick` | `a` | `FindC` | `A` | R | mark one a and look for its c |
| `Pick` | `b` | `FindD` | `B` | R | mark one b and look for its d |
| `Pick` | `C`, `D` | `Tail` | same | R | a and b are exhausted, so inspect the remaining marks |
| `Pick` | `⊔` | `Accept` | same | R | the empty input has equal counts |
| `FindC` | `a`, `b`, `B`, `C` | `FindC` | same | R | pass the remaining a or b symbols and used c symbols |
| `FindC` | `c` | `Back` | `C` | L | mark a matching c and rewind |
| `FindD` | `b`, `B`, `C`, `c`, `D` | `FindD` | same | R | scan to the first unused d |
| `FindD` | `d` | `Back` | `D` | L | mark a matching d and rewind |
| `Tail` | `C`, `D` | `Tail` | same | R | verify that this c or d was already paired |
| `Tail` | `⊔` | `Accept` | same | R | no unpaired c or d remains |
| Any other nonhalting state | Any symbol with no rule for that state | `Reject` | same | R | Reject a missing or unequal match or an invalid input shape. |

The trace gives the state, head cell and tape **after** each move. Cells are numbered from 0. Blanks past the shown cells are implicit.

On `abcd`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carryb` on cell 2 after the action to write the carried a and save b for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `abcd` | Initial input |
| 1 | `Carrya` | 1 | `#bcd` | save the first a and put down the left marker |
| 2 | `Carryb` | 2 | `#acd` | write the carried a and save b for the next cell |
| 3 | `Carryc` | 3 | `#abd` | write the carried b and save c for the next cell |
| 4 | `Carryd` | 4 | `#abc⊔` | write the carried c and save d for the next cell |
| 5 | `SetupBack` | 3 | `#abcd` | place the last d in its new cell |
| 6 | `SetupBack` | 2 | `#abcd` | return over the shifted input |
| 7 | `SetupBack` | 1 | `#abcd` | return over the shifted input |
| 8 | `SetupBack` | 0 | `#abcd` | return over the shifted input |
| 9 | `ShapeA` | 1 | `#abcd` | start on the first input cell after the marker |
| 10 | `ShapeA` | 2 | `#abcd` | continue in the a block |
| 11 | `ShapeB` | 3 | `#abcd` | continue in the b block |
| 12 | `ShapeC` | 4 | `#abcd` | continue in the c block |
| 13 | `ShapeD` | 5 | `#abcd⊔` | continue in the d block |
| 14 | `Back` | 4 | `#abcd⊔` | the block order is valid |
| 15 | `Back` | 3 | `#abcd⊔` | rewind over the blocks and their marks |
| 16 | `Back` | 2 | `#abcd⊔` | rewind over the blocks and their marks |
| 17 | `Back` | 1 | `#abcd⊔` | rewind over the blocks and their marks |
| 18 | `Back` | 0 | `#abcd⊔` | rewind over the blocks and their marks |
| 19 | `Pick` | 1 | `#abcd⊔` | begin scanning from the left |
| 20 | `FindC` | 2 | `#Abcd⊔` | mark one a and look for its c |
| 21 | `FindC` | 3 | `#Abcd⊔` | pass the remaining a or b symbols and used c symbols |
| 22 | `Back` | 2 | `#AbCd⊔` | mark a matching c and rewind |
| 23 | `Back` | 1 | `#AbCd⊔` | rewind over the blocks and their marks |
| 24 | `Back` | 0 | `#AbCd⊔` | rewind over the blocks and their marks |
| 25 | `Pick` | 1 | `#AbCd⊔` | begin scanning from the left |
| 26 | `Pick` | 2 | `#AbCd⊔` | skip a used first-block or second-block symbol |
| 27 | `FindD` | 3 | `#ABCd⊔` | mark one b and look for its d |
| 28 | `FindD` | 4 | `#ABCd⊔` | scan to the first unused d |
| 29 | `Back` | 3 | `#ABCD⊔` | mark a matching d and rewind |
| 30 | `Back` | 2 | `#ABCD⊔` | rewind over the blocks and their marks |
| 31 | `Back` | 1 | `#ABCD⊔` | rewind over the blocks and their marks |
| 32 | `Back` | 0 | `#ABCD⊔` | rewind over the blocks and their marks |
| 33 | `Pick` | 1 | `#ABCD⊔` | begin scanning from the left |
| 34 | `Pick` | 2 | `#ABCD⊔` | skip a used first-block or second-block symbol |
| 35 | `Pick` | 3 | `#ABCD⊔` | skip a used first-block or second-block symbol |
| 36 | `Tail` | 4 | `#ABCD⊔` | a and b are exhausted, so inspect the remaining marks |
| 37 | `Tail` | 5 | `#ABCD⊔` | verify that this c or d was already paired |
| 38 | `Accept` | 6 | `#ABCD⊔⊔` | no unpaired c or d remains |

On `abc`, move 1 leaves state `Carrya` on cell 1 because it must save the first a and put down the left marker. Move 2 leaves `Carryb` on cell 2 after the action to write the carried a and save b for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `abc` | Initial input |
| 1 | `Carrya` | 1 | `#bc` | save the first a and put down the left marker |
| 2 | `Carryb` | 2 | `#ac` | write the carried a and save b for the next cell |
| 3 | `Carryc` | 3 | `#ab⊔` | write the carried b and save c for the next cell |
| 4 | `SetupBack` | 2 | `#abc` | place the last c in its new cell |
| 5 | `SetupBack` | 1 | `#abc` | return over the shifted input |
| 6 | `SetupBack` | 0 | `#abc` | return over the shifted input |
| 7 | `ShapeA` | 1 | `#abc` | start on the first input cell after the marker |
| 8 | `ShapeA` | 2 | `#abc` | continue in the a block |
| 9 | `ShapeB` | 3 | `#abc` | continue in the b block |
| 10 | `ShapeC` | 4 | `#abc⊔` | continue in the c block |
| 11 | `Back` | 3 | `#abc⊔` | the block order is valid |
| 12 | `Back` | 2 | `#abc⊔` | rewind over the blocks and their marks |
| 13 | `Back` | 1 | `#abc⊔` | rewind over the blocks and their marks |
| 14 | `Back` | 0 | `#abc⊔` | rewind over the blocks and their marks |
| 15 | `Pick` | 1 | `#abc⊔` | begin scanning from the left |
| 16 | `FindC` | 2 | `#Abc⊔` | mark one a and look for its c |
| 17 | `FindC` | 3 | `#Abc⊔` | pass the remaining a or b symbols and used c symbols |
| 18 | `Back` | 2 | `#AbC⊔` | mark a matching c and rewind |
| 19 | `Back` | 1 | `#AbC⊔` | rewind over the blocks and their marks |
| 20 | `Back` | 0 | `#AbC⊔` | rewind over the blocks and their marks |
| 21 | `Pick` | 1 | `#AbC⊔` | begin scanning from the left |
| 22 | `Pick` | 2 | `#AbC⊔` | skip a used first-block or second-block symbol |
| 23 | `FindD` | 3 | `#ABC⊔` | mark one b and look for its d |
| 24 | `FindD` | 4 | `#ABC⊔` | scan to the first unused d |
| 25 | `Reject` | 5 | `#ABC⊔⊔` | the pair has no special rule, so it rejects |

The shape scan accepts a next letter for inspection only if it is in the current block or a later one. This allows empty blocks and rejects a decrease in the block order. On a word that passes this scan, `Pick` processes all a's before the b's. A successful a round marks an a and a c. A successful b round marks a b and a d. If a requested c or d is absent, the search reaches a pair with no special rule and rejects. After the a and b blocks are exhausted, an unused c or d also rejects. Thus acceptance requires both counts to match, and equal counts in the prescribed order give a match for every round with nothing left over. Each scan is finite, and each completed round marks one more a or b.

**Check.** Count the letters of the two inputs without pairing. For `abcd`, the counts in order are $(1,1,1,1)$. For `abc`, they are $(1,1,1,0)$, so the b count differs from the d count. For $\varepsilon$, all four counts are $0$, which agrees with the direct accept after setup and the shape scan.

**Answer.** The table gives a decider for $L_3$. It accepts `abcd` and rejects `abc`.
:::

:::question Checking an odd-length palindrome {#tm1-q-t11-3}
From Tutorial 11, Question 3. Design a Turing machine for the language of odd-length palindromes over $\{0,1\}$.
:::

:::solution
**Given.** Binary strings. Trace inputs `010` and `00`. A palindrome reads the same from either end. Use `X` for a marked bit.

**Find.** A Turing machine that accepts precisely the odd-length palindromes.

**Method.** Compare and mark the two outside unused bits until a mismatch occurs or the middle is reached.

Use the tape with a left end. The head begins in cell 0. The symbol `#` marks cell 0 after setup, and `⊔` is the blank. The start state is `Start`. The machine halts in `Accept` or `Reject`. The tape alphabet contains the input letters, these two tape symbols and the marks defined here.

The setup makes room for `#` by shifting the input one cell right. A state beginning with `Carry` remembers the displaced letter while the head moves to its new cell. In the table, a list in the Read column gives one rule for each listed symbol. The word “same” means to write back the symbol just read.

| State | Read | Next state | Write | Move | Why |
| :- | :- | :- | :- | :- | :- |
| `Start` | `0` | `Carry0` | `#` | R | save the first 0 and put down the left marker |
| `Start` | `1` | `Carry1` | `#` | R | save the first 1 and put down the left marker |
| `Start` | `⊔` | `Pick` | `#` | R | put down the left marker on empty input |
| `Carry0` | `0` | `Carry0` | `0` | R | write the carried 0 and save 0 for the next cell |
| `Carry0` | `1` | `Carry1` | `0` | R | write the carried 0 and save 1 for the next cell |
| `Carry0` | `⊔` | `SetupBack` | `0` | L | place the last 0 in its new cell |
| `Carry1` | `0` | `Carry0` | `1` | R | write the carried 1 and save 0 for the next cell |
| `Carry1` | `1` | `Carry1` | `1` | R | write the carried 1 and save 1 for the next cell |
| `Carry1` | `⊔` | `SetupBack` | `1` | L | place the last 1 in its new cell |
| `SetupBack` | `0`, `1` | `SetupBack` | same | L | return over the shifted input |
| `SetupBack` | `#` | `Pick` | same | R | start on the first input cell after the marker |
| `Pick` | `X` | `Pick` | same | R | skip an already marked position |
| `Pick` | `0` | `ToEnd0` | `X` | R | mark the first unused 0 and remember it |
| `ToEnd0` | `0`, `1`, `X` | `ToEnd0` | same | R | walk to the right end |
| `ToEnd0` | `⊔` | `Match0` | same | L | turn left to find the last unused bit |
| `Match0` | `X` | `Match0` | same | L | pass a position already marked |
| `Match0` | `0` | `Back` | `X` | L | mark the equal last bit and rewind |
| `Match0` | `#` | `Accept` | same | R | no unused bit remains after taking the single middle bit |
| `Pick` | `1` | `ToEnd1` | `X` | R | mark the first unused 1 and remember it |
| `ToEnd1` | `0`, `1`, `X` | `ToEnd1` | same | R | walk to the right end |
| `ToEnd1` | `⊔` | `Match1` | same | L | turn left to find the last unused bit |
| `Match1` | `X` | `Match1` | same | L | pass a position already marked |
| `Match1` | `1` | `Back` | `X` | L | mark the equal last bit and rewind |
| `Match1` | `#` | `Accept` | same | R | no unused bit remains after taking the single middle bit |
| `Back` | `0`, `1`, `X` | `Back` | same | L | return to the left marker |
| `Back` | `#` | `Pick` | same | R | start another round |
| Any other nonhalting state | Any symbol with no rule for that state | `Reject` | same | R | Reject a missing or unequal match or an invalid input shape. |

The trace gives the state, head cell and tape **after** each move. Cells are numbered from 0. Blanks past the shown cells are implicit.

On `010`, move 1 leaves state `Carry0` on cell 1 because it must save the first 0 and put down the left marker. Move 2 leaves `Carry1` on cell 2 after the action to write the carried 0 and save 1 for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `010` | Initial input |
| 1 | `Carry0` | 1 | `#10` | save the first 0 and put down the left marker |
| 2 | `Carry1` | 2 | `#00` | write the carried 0 and save 1 for the next cell |
| 3 | `Carry0` | 3 | `#01⊔` | write the carried 1 and save 0 for the next cell |
| 4 | `SetupBack` | 2 | `#010` | place the last 0 in its new cell |
| 5 | `SetupBack` | 1 | `#010` | return over the shifted input |
| 6 | `SetupBack` | 0 | `#010` | return over the shifted input |
| 7 | `Pick` | 1 | `#010` | start on the first input cell after the marker |
| 8 | `ToEnd0` | 2 | `#X10` | mark the first unused 0 and remember it |
| 9 | `ToEnd0` | 3 | `#X10` | walk to the right end |
| 10 | `ToEnd0` | 4 | `#X10⊔` | walk to the right end |
| 11 | `Match0` | 3 | `#X10⊔` | turn left to find the last unused bit |
| 12 | `Back` | 2 | `#X1X⊔` | mark the equal last bit and rewind |
| 13 | `Back` | 1 | `#X1X⊔` | return to the left marker |
| 14 | `Back` | 0 | `#X1X⊔` | return to the left marker |
| 15 | `Pick` | 1 | `#X1X⊔` | start another round |
| 16 | `Pick` | 2 | `#X1X⊔` | skip an already marked position |
| 17 | `ToEnd1` | 3 | `#XXX⊔` | mark the first unused 1 and remember it |
| 18 | `ToEnd1` | 4 | `#XXX⊔` | walk to the right end |
| 19 | `Match1` | 3 | `#XXX⊔` | turn left to find the last unused bit |
| 20 | `Match1` | 2 | `#XXX⊔` | pass a position already marked |
| 21 | `Match1` | 1 | `#XXX⊔` | pass a position already marked |
| 22 | `Match1` | 0 | `#XXX⊔` | pass a position already marked |
| 23 | `Accept` | 1 | `#XXX⊔` | no unused bit remains after taking the single middle bit |

On `00`, move 1 leaves state `Carry0` on cell 1 because it must save the first 0 and put down the left marker. Move 2 leaves `Carry0` on cell 2 after the action to write the carried 0 and save 0 for the next cell.

| Move | State | Head cell | Tape | Why |
| -: | :- | -: | :- | :- |
| 0 | `Start` | 0 | `00` | Initial input |
| 1 | `Carry0` | 1 | `#0` | save the first 0 and put down the left marker |
| 2 | `Carry0` | 2 | `#0⊔` | write the carried 0 and save 0 for the next cell |
| 3 | `SetupBack` | 1 | `#00` | place the last 0 in its new cell |
| 4 | `SetupBack` | 0 | `#00` | return over the shifted input |
| 5 | `Pick` | 1 | `#00` | start on the first input cell after the marker |
| 6 | `ToEnd0` | 2 | `#X0` | mark the first unused 0 and remember it |
| 7 | `ToEnd0` | 3 | `#X0⊔` | walk to the right end |
| 8 | `Match0` | 2 | `#X0⊔` | turn left to find the last unused bit |
| 9 | `Back` | 1 | `#XX⊔` | mark the equal last bit and rewind |
| 10 | `Back` | 0 | `#XX⊔` | return to the left marker |
| 11 | `Pick` | 1 | `#XX⊔` | start another round |
| 12 | `Pick` | 2 | `#XX⊔` | skip an already marked position |
| 13 | `Pick` | 3 | `#XX⊔` | skip an already marked position |
| 14 | `Reject` | 4 | `#XX⊔⊔` | the pair has no special rule, so it rejects |

At the start of a round the unused bits form a contiguous middle block. The first bit taken from that block determines which match state to use. If the match state finds a different unused bit, the machine rejects. If it finds the same bit at the other end, the two marks preserve the middle-block property for the next round. If it reaches `#` instead, the first bit was the sole remaining bit, so the odd middle has been found. Finally, if `Pick` reaches blank, the rounds left no middle bit. This includes empty input and even palindromes. It rejects on that blank. Every completed round removes two bits, and each sweep ends at a marker, a blank or an unused bit.

**Check.** Reverse each input and test its length separately. The reverse of `010` is `010`, and $3 = 2 \cdot 1 + 1$. The reverse of `00` is `00`, but $2 = 2 \cdot 1$. A machine testing reversal alone would accept the second example incorrectly.

**Answer.** The table gives a decider for the odd-length palindromes. It accepts `010` and rejects `00`.
:::

## Quick Revision: Turing Machines {slides:none} {#tm1-rev-turing-machines}

:::recap The model {#tm1-rev-model}
- Unlike an FA or a PDA, a TM's head moves ==in both directions== and can ==write== on the tape. [The model](#tm1-model)
- The tape has a first cell and ==no last cell==; each cell holds one symbol. [The model](#tm1-model)
- A TM halts when it enters ==$q_A$ or $q_R$==, not when the input runs out. [The model](#tm1-model)
- $\delta(p, X) = (q, Y, L)$: in state $p$ reading $X$, go to ==$q$==, write ==$Y$==, move ==left==. [One move](#tm1-formal-definition)
:::

:::recap The formal definition {#tm1-rev-definition}
| Part | Meaning | Where |
| :- | :- | :- |
| $Q$ | ==the set of states== | [7-tuple](#tm1-seven-tuple) |
| $\Sigma$ | ==the input alphabet== | [7-tuple](#tm1-seven-tuple) |
| $\Gamma$ | ==the tape alphabet==, with $\Sigma \subseteq \Gamma$ | [7-tuple](#tm1-seven-tuple) |
| $\delta$ | ==$Q \times \Gamma \to Q \times \Gamma \times \{L, R\}$== | [Transition function](#tm1-delta-tape) |
| $q_0$, $q_A$, $q_R$ | start, accept and reject states, with ==$q_A \ne q_R$== | [7-tuple](#tm1-seven-tuple) |

- The blank $\sqcup$ is in ==$\Gamma$== but not in ==$\Sigma$==, so the first blank marks the end of the input. [Blank](#tm1-delta-tape)
- A move left from the leftmost cell leaves the head ==where it is==. [Left end rule](#tm1-delta-tape)
:::

:::recap The $a^nb^n$ machine {#tm1-rev-anbn}
- Each round marks the leftmost unmarked a with ==X== and the leftmost unmarked b with ==Y==. [Plan](#tm1-anbn-machine)
- When A reads a ==Y==, every a is marked and the machine enters D to ==check that only Y's are left==. [Build](#tm1-anbn-build)
- A diagram label is (read, write, move); a table cell is (==next state==, write, move). [Representation](#tm1-anbn-table)
- "Halt" in rows A to D of the table means ==no rule: the machine rejects==. [Representation](#tm1-anbn-table)
- On $aabb$ the machine accepts after ==13== moves; on $a^nb^n$ it takes ==$2n^2 + 2n + 1$== moves. [Trace](#tm1-anbn-trace)
- $aab$ is rejected when ==B reads the blank==; $abab$ when ==D reads an a==. [Rejects](#tm1-anbn-reject)
:::

:::recap Languages of Turing machines {#tm1-rev-languages}
- A run accepts, rejects or ==loops==; "does not accept" means ==rejects or loops==. [Language of a TM](#tm1-recognizable-decidable)
- $L(M)$ is the set ==$\{w \mid M \text{ accepts } w\}$==. [Language of a TM](#tm1-recognizable-decidable)
- A halting TM ==accepts or rejects every input==. [Language of a TM](#tm1-recognizable-decidable)
- Turing recognizable: $L = L(M)$ for ==some TM==; decidable: $L = L(M)$ for ==some halting TM==. [Language of a TM](#tm1-recognizable-decidable)
- Recursively enumerable means ==Turing recognizable==; recursive means ==decidable==. [Remark](#tm1-recognizable-decidable)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| Turing machine | Turing machines; TM; TMs | #tm1-model | A machine with a finite set of states and an unbounded tape that its head can read, write and move over in both directions. |
| finite control | | #tm1-beyond-pda | The fixed, finite set of states of a machine; the current state is all the control remembers. |
| tape | tapes | #tm1-model | The TM's memory: a row of cells, one symbol each, with a first cell and no last cell. The input starts on it. |
| tape head | head | #tm1-model | The pointer to the one cell a TM reads and writes in a move; it then steps one cell left or right. |
| halt | halts; halted | #tm1-model | To stop moving. A TM halts when it enters its accept state or its reject state. |
| transition rule | transition rules | #tm1-formal-definition | One move $\delta(p, X) = (q, Y, L)$: in state $p$ reading $X$, go to state $q$, write $Y$, move the head left. |
| transition function | $\delta$ | #tm1-delta-tape | The function $\delta : Q \times \Gamma \to Q \times \Gamma \times \{L, R\}$ that gives one move for each pair of state and symbol read. |
| tape alphabet | $\Gamma$ | #tm1-delta-tape | Every symbol that may stand on the tape: the input symbols, the blank and any marks the machine writes. |
| blank | blanks; blank symbol | #tm1-delta-tape | The symbol $\sqcup$ in every cell not yet written. It is in the tape alphabet but not the input alphabet. The slides also write it B. |
| 7-tuple | | #tm1-seven-tuple | The formal description $M = (Q, \Sigma, \Gamma, \delta, q_0, q_A, q_R)$ of a Turing machine. |
| start state | | #tm1-seven-tuple | The state $q_0$ in which every run of the machine begins. |
| accept state | $q_A$ | #tm1-seven-tuple | The state $q_A$: entering it ends the run with the answer yes. |
| reject state | $q_R$ | #tm1-seven-tuple | The state $q_R$: entering it ends the run with the answer no. It differs from $q_A$. |
| round | rounds | #tm1-anbn-machine | One pass of the $a^nb^n$ machine that marks the leftmost unmarked a with X and the leftmost unmarked b with Y. |
| mark | marks; marked | #tm1-anbn-machine | To write X or Y over a symbol so that it is not counted again. |
| transition diagram | transition diagrams | #tm1-anbn-table | A drawing of a TM: one circle per state and one arrow per rule, labelled read, write, move. |
| transition table | transition tables | #tm1-anbn-table | A grid of a TM's rules: row is the state, column the symbol read, and the cell gives next state, symbol written, move. |
| language of M | $L(M)$ | #tm1-recognizable-decidable | The set of strings the machine $M$ accepts. Strings it rejects or loops on are outside it. |
| recognizes | recognize; recognized | #tm1-recognizable-decidable | A machine recognizes the language $L(M)$ of all strings it accepts. A machine accepts one string; it recognizes a language. |
| halting TM | halting TMs; decider; deciders | #tm1-recognizable-decidable | A TM that accepts or rejects every input and never loops. Later parts call it a decider. |
| Turing recognizable | recursively enumerable; Turing-recognizable | #tm1-recognizable-decidable | A language $L$ with $L = L(M)$ for some TM $M$; on strings outside $L$ the machine may loop. |
| decidable | Turing decidable; Turing-decidable; recursive | #tm1-recognizable-decidable | A language $L$ with $L = L(M)$ for some halting TM $M$, which answers yes or no on every string. |
| loops | loop; looping | #tm1-recognizable-decidable | A TM loops on an input when it never enters its accept or reject state and runs forever. |
| No memory | | | hide |
| Remark | | | hide |
:::
