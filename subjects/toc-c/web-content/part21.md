# Turing Machine: Configurations and Languages {slides:TM2-1} {#tm2-turing-machine-configurations-and-langua}

In [the first Turing machine chapter](#tm1-turing-machine-a-mathematical-model) you followed a machine by watching its head move along the tape. That works for a short run. An exam answer needs more: a run written on paper, line by line, so that every step can be checked. This chapter gives that way. One line records the whole machine at one moment, and a run becomes a list of such lines. With that list, "the machine accepts the string" gets an exact meaning. The chapter ends with a second machine designed from scratch: the one on the slides for strings with as many 0s as 1s.

## Recap: The Machine from Part 20 {slides:TM2-2} {#tm2-recap}

The deck opens with three recap slides. They repeat what [the formal definition of a Turing machine](#tm1-formal-definition) already taught. So this section only reminds you of it, and adds the few points the recap slides say in a new way.

[Slide TM2-2](#slide:TM2-2) lists the three parts of a Turing machine (TM). The first is the control, the part that decides what to do next. Part 20 calls it the finite control; this slide calls it a "finite-state control". "Finite-state" means it can be in only a fixed, finite set of states, so all memory beyond the state lives on the tape. The second is an infinite tape that holds the input. The third is a head that reads and writes one cell at a time.

At each step the machine does three things together. It writes a symbol into the cell under the head, it goes to a state, and it moves the head one cell left or right. Two consequences matter when you read diagrams. First, a step always writes. So when a machine wants to leave a cell unchanged, its edge writes the same symbol back, as in the label "0, 0, R". Second, the slide says the machine "changes state", but the new state may be the old one again. That is a loop edge in a diagram.

### The Blank B and the Edge Label X, Y, D {slides:TM2-3} {#tm2-recap-notation}

[Slide TM2-3](#slide:TM2-3) fixes two pieces of notation and one picture of the tape that the rest of this chapter uses.

The tape alphabet $\Gamma$ is the set of symbols that may ever stand on the tape. The slide says it can contain any number of symbols; as with every alphabet, that number is finite. It always contains the blank, the symbol in every cell nobody has written. The slide writes the blank as **B**, as the table on [TM1-18](#slide:TM1-18) does, while [TM1-5](#slide:TM1-5) draws it as an empty-looking glyph. Both name the same symbol. These notes write it $\sqcup$ in formulas and diagrams, because the machine on [TM2-11](#slide:TM2-11) also has a state called B.

Next comes the picture of the tape at the start. The slide writes: **At startup, the Turing machine begins with an infinite tape of blank symbols with the input written at some location.** So the input sits in a run of cells with blanks on both sides. The head starts on the first input symbol, and every cell after the input is a blank. For the input $0110$ the tape reads $\dots\sqcup\sqcup 0110 \sqcup\sqcup\dots$, with the head on the first $0$.

[TM1-5](#slide:TM1-5) pictures the tape differently. There the tape has a first cell that holds the first input symbol. The slide says: "If the tape head ever tries to move left from the leftmost cell, then it stays at its current position." On that tape no blank lies to the left of the input. The two pictures differ only when the head tries to move left from the first input cell. This part follows TM2-3, because the machine on TM2-11 finds the start of the input by walking left until it reads a blank. Only TM2-3's tape has that blank. When an exam question says the tape has a left end, use TM1-5's rule instead.

Last, the edge label. The slide writes a transition as **X, Y, D**. In the slide's words, it means "upon reading X replace it with symbol Y and move the tape head in direction D (which is either Left 'L' or Right 'R')". It is the label form of $\delta(p, X) = (q, Y, D)$, drawn on the edge from state $p$ to state $q$. For example, the edge labelled "0, X, R" from state A to state B on TM2-11 means $\delta(A, 0) = (B, X, R)$. In words: in state A, reading 0, write X, move right and go to state B.

In a formula such as $\delta(p, X) = (q, Y, R)$, the letters X and Y stand for any symbols. In the machines of this chapter, X and Y are also real tape symbols that mark cells. D is also the name of a state. So from here on a move is always written L or R. An X or Y on a diagram or a tape is that machine's own symbol.

### Halting Machines and the Two Classes of Languages {slides:TM2-4} {#tm2-recap-languages}

[Slide TM2-4](#slide:TM2-4) is [TM1-19](#slide:TM1-19) again, word for word, so [halting TMs, Turing recognizable and decidable languages](#tm1-recognizable-decidable) are not taught twice here. In short: on one input a machine accepts, rejects, or runs forever. $L(M)$ is the set of strings $M$ accepts. A language is Turing recognizable when some TM has it as $L(M)$, and decidable when some halting TM does.

One point is new in this chapter. TM2-4 uses the words "accepts" and "rejects" without saying exactly what they mean. [TM2-9](#slide:TM2-9) gives the exact meaning as a list of snapshots of the machine, in [the section on sequences of configurations](#tm2-accept-reject-sequences). Keep two verbs apart while you read: a machine accepts one string, and it recognizes a language, the whole set of strings it accepts.

## Configurations: A Snapshot of the Machine {slides:TM2-5} {#tm2-configurations}

Suppose you stop a Turing machine halfway through a run and want to restart it tomorrow from exactly the same point. Writing down the state alone is not enough. The same state with different tape contents, or with the head on a different cell, leads to a different future.

:::keyidea A configuration
A configuration is a snapshot of everything that decides what the machine does next: its state, its tape and where its head is. Write those three down and you can restart the machine from that moment.
:::

[Slide TM2-5](#slide:TM2-5) starts from a machine $M = (Q, \Sigma, \Gamma, \delta, q_0, q_A, q_R)$, the 7 tuple of [the formal definition](#tm1-formal-definition). The slide writes: **A configuration of the TM M is a snapshot of the TM at a given instant.** It consists of the current state, the current tape contents and the current position of the tape head.

These three are enough, and nothing more is needed, for a simple reason. The next step depends only on the current state and the symbol under the head, because $\delta$ takes exactly those two. Later steps may read any other cell, so the whole tape matters too. The control has no memory besides its state. So two moments with the same state, the same tape and the same head position behave the same forever after.

The slide then gives a short way to write a configuration: **uqv**. Here $u$ and $v$ are strings of tape symbols, written $u, v \in \Gamma^*$, where $\Gamma^*$ is the set of all finite strings over $\Gamma$. The letter $q$ is a state, $q \in Q$. The form $uqv$ means three things:

- $q$ is the current state;
- $uv$, the two strings joined, is the current tape contents;
- the head is on the first symbol of $v$.

In words: write the tape contents as one string, then put the state's name just before the symbol the head is on. So $u$ is the part of the tape to the left of the head, and $v$ starts at the head. These notes draw a box round the state, $u\boxed{q}v$, so that you see at once where it sits. TM2-7 marks the state in green for the same reason.

For example, take a machine in state Q whose tape holds $ccabbc$, with the head on the $a$. The part left of the head is $u = cc$ and the part from the head on is $v = abbc$, so the configuration is $cc\boxed{Q}abbc$.

The tape is infinite, but only finitely many cells are not blank. This is how these notes write the tape contents (a convention; the slides do not fix one). Write every cell from the first cell that is not blank to the last such cell, blanks in between included. When the head is on a blank outside that stretch, write that blank too, so the box always has a symbol after it. For example, a machine in state A with $01$ on the tape and its head on the blank just right of the $1$ is in configuration $01\boxed{A}\sqcup$.

### Reading uqv off the Tape {slides:TM2-6} {#tm2-uqv-picture}

[Slide TM2-6](#slide:TM2-6) draws the same definition as a picture, with no text besides the label "Configuration uqv". Look first at the oval at the top: it is the finite-state control, and the small circle inside holds the current state $q$. A line runs from it down to one tape cell: the cell under the head. Below the tape, an arrow marked $u$ covers every cell left of the head. A second arrow marked $v$ starts at the head's cell and covers the cells after it. One more cell at the right end is outside $v$: it stands for the blanks that follow, which the configuration does not write.

{{fig:tm2-uqv-tape}} draws the example $cc\boxed{Q}abbc$ in the same way.

:::diagram tm2-uqv-tape
The configuration $cc\boxed{Q}abbc$ on the tape: the control holds state Q, the head is on the $a$, $u = cc$ lies left of the head and $v = abbc$ starts at it.
:::

:::explain
The figure shows one configuration as the slide draws it, filled in with symbols. Start at the box at the top: it is the control, holding state Q. Follow its arrow down to the blue cell; that is the head's cell, holding $a$. The brace under the two cells to its left is $u = cc$. The brace that starts at the blue cell and runs to the right is $v = abbc$. The grey cells at both ends are blanks, which the configuration leaves out. Find the first symbol of $v$ and check that it is the symbol the head reads.
:::

### One Step on the Slide's Machine {slides:TM2-7} {#tm2-config-example}

A configuration on its own is a still picture. [Slide TM2-7](#slide:TM2-7) shows how one step of the machine turns one configuration into the next.

On the left the slide shows part of a machine with three states named Q, S and P. Here Q is the name of one state, not the set $Q$ of all states from the 7 tuple. So these notes write "state Q" for it. Three edges are drawn:

| Edge | From | To | Label | Meaning |
| :- | :- | :- | :- | :- |
| 1 | state Q | state S | a, X, R | $\delta(Q, a) = (S, X, R)$ |
| 2 | state S | state P | b, Y, R | $\delta(S, b) = (P, Y, R)$ |
| 3 | state Q | state P | b, z, L | $\delta(Q, b) = (P, z, L)$ |

Other arrows enter and leave the three states without labels. They show that this is only a piece of a larger machine. On the right the slide shows three configurations in ovals, joined by downward arrows. In each oval the state is green, and a curved arrow sits over the symbol the head reads.

**Given.** The three edges in the table, and the first configuration $C_0 = cc\boxed{Q}abbc$.

**Find.** The next two configurations, $C_1$ and $C_2$.

**Method.** Find the edge for the boxed state and the symbol just after the box. Write the edge's new symbol in that cell, then move the box one symbol right and rename the state.

1. **From $C_0$.** The state is Q and the head reads $a$. Edge 1 is for state Q reading $a$; edge 3 is for state Q reading $b$, so it does not apply. Edge 1 writes X over the $a$, so the tape becomes $ccXbbc$. The head moves right onto the first $b$ and the state becomes S, so $C_1 = \mathbf{ccX\boxed{S}bbc}$.
2. **From $C_1$.** The state is S and the head reads $b$. Edge 2 writes Y over that $b$, so the tape becomes $ccXYbc$. The head moves right onto the second $b$ and the state becomes P, so $C_2 = \mathbf{ccXY\boxed{P}bc}$.

**Check.** Take away the box from each configuration and compare the tapes: $ccabbc$, then $ccXbbc$, then $ccXYbc$. Each step changed exactly one cell, the one the head was on before the step: the third cell, then the fourth. The three configurations are the three ovals of the slide.

{{fig:tm2-slide-step}} redraws the slide: the machine piece beside the three configurations as tapes.

:::diagram tm2-slide-step
The machine piece of TM2-7 (states Q, S and P) and the two steps $cc\boxed{Q}abbc \Rightarrow ccX\boxed{S}bbc \Rightarrow ccXY\boxed{P}bc$, each configuration drawn as a tape with the head's cell in blue.
:::

:::explain
On the left are the three states and their three labelled edges. The short grey arrows are edges of the larger machine that the slide leaves out. On the right, read the three tapes from top to bottom. In each tape the blue cell is under the head, and the state is written above it. Between two tapes, the label on the arrow names the edge that fired. Find the cell that changed between the first and second tapes, and the edge that changed it.
:::

The slide stops at $C_2$. In $C_2$ state P reads $b$, and the slide does not show the edge of state P for $b$. So the run cannot be continued from this piece of the machine.

### Yields, and the Start, Accept and Reject Configurations {slides:TM2-8} {#tm2-standard-configs}

The two steps above need a name. So do three special kinds of configuration: the one a run starts from, and the two it can stop in. [Slide TM2-8](#slide:TM2-8) gives these names.

The slide writes: **A configuration $C_1$ yields a configuration $C_2$ in one step (denoted as $C_1 \Rightarrow C_2$), if M can go from $C_1$ to $C_2$ in one transition step.** So in the slide's example $cc\boxed{Q}abbc \Rightarrow ccX\boxed{S}bbc$ and $ccX\boxed{S}bbc \Rightarrow ccXY\boxed{P}bc$. But $cc\boxed{Q}abbc$ does not yield $ccXY\boxed{P}bc$ in one step: that takes two. On page B the same arrow $\Rightarrow$ meant one step of a grammar derivation. Here it joins two configurations of a machine.

The slide does not say how the string $u\boxed{q}v$ changes in one step. The exact rules below are an addition, in the form Sipser's textbook gives them (the slides acknowledge Sipser). In them $p$ is the state before the step and $X$ the symbol under the head. The symbol just left of the head is $t$, and $u$ and $v$ are the rest of the tape.

- **Right move.** If $\delta(p, X) = (q, Y, R)$, then $u\,\boxed{p}\,X\,v \Rightarrow u\,Y\,\boxed{q}\,v$. The new symbol $Y$ takes the place of $X$, and the box jumps over it.
- **Left move.** If $\delta(p, X) = (q, Y, L)$, then $u\,t\,\boxed{p}\,X\,v \Rightarrow u\,\boxed{q}\,t\,Y\,v$. $Y$ takes the place of $X$, and the box moves back over $t$.
- **Left move with nothing to the left.** The configuration is $\boxed{p}\,X\,v$. On TM2-3's tape a blank lies to the left, so $\boxed{p}\,X\,v \Rightarrow \boxed{q}\,\sqcup\,Y\,v$. On TM1-5's tape the head stays on the first cell, so $\boxed{p}\,X\,v \Rightarrow \boxed{q}\,Y\,v$.
- **Nothing after the box.** By the writing convention of [configurations](#tm2-configurations) this does not happen: when the head is on a blank, that blank is written after the box.

Here is a left move on the slide's own machine. Edge 3 says $\delta(Q, b) = (P, z, L)$. In configuration $c\boxed{Q}bc$ state Q reads $b$, writes $z$ over it and moves left onto the $c$, so $c\boxed{Q}bc \Rightarrow \boxed{P}czc$. {{fig:tm2-yield-moves}} draws a right move and a left move side by side.

:::diagram tm2-yield-moves
One step on the tape: a right move with $\delta(p, X) = (q, Y, R)$ (left panel) and a left move with $\delta(p, X) = (q, Y, L)$ (right panel), each shown before and after.
:::

:::explain
Each panel shows the tape before the step at the top and after it at the bottom. The blue cell is under the head; the state is written above it. In both panels the cell that held X holds Y after the step. In the left panel the head ends on the first cell of $v$; in the right panel it ends on $t$. Find the cell the head is on after the left move, and say what the configuration string is.
:::

:::steps Checking whether $C_1 \Rightarrow C_2$ {#tm2-yield-steps}
1. **Read $C_1$.** The state $p$ is in the box, and the symbol $X$ right after the box is the one under the head.
2. **Find the edge for $p$ and $X$.** It gives $\delta(p, X) = (q, Y, \text{move})$.
   - *An edge exists:* take its $q$, $Y$ and move.
   - *No edge is drawn:* the machine goes to the reject state (see the convention below).
3. **Write.** Put $Y$ in place of $X$.
4. **Move the box and rename it $q$.**
   - *R:* the box goes just after $Y$. If nothing follows, write a blank after the box.
   - *L, with a symbol $t$ left of the box:* the box goes just before $t$.
   - *L, with nothing left of the box, on TM2-3's tape:* write a blank, then the box, then the rest.
   - *L, with nothing left of the box, on a tape with a left end:* the box stays at the front.
5. **Compare** the string you built with $C_2$, symbol by symbol. $C_1 \Rightarrow C_2$ exactly when the two are equal.
:::

Now the three special configurations. The slide writes: **Start configuration: $q_0w$, where w is the input to the Turing machine.** So a run starts in the start state $q_0$ with the head on the first symbol of the input $w$, and $u$ is empty. For the input $0110$ and a machine whose start state is A, the start configuration is $\boxed{A}0110$. When $w$ is the empty string the tape is all blank, so by the writing convention the start configuration is $\boxed{q_0}\sqcup$.

An **accept configuration** is any configuration $u\boxed{q_A}v$: any tape and any head position, as long as the state is the accept state $q_A$. A **reject configuration** is any configuration $u\boxed{q_R}v$, with the reject state $q_R$. [TM1-3](#slide:TM1-3) says the computation halts when the machine enters one of these two states. So an accept or reject configuration yields no configuration at all: a run ends there.

The diagrams on the TM1 and TM2 slides do not draw $q_R$. A missing edge is read as an edge into $q_R$, which is what "Halt" means in the table on [TM1-18](#slide:TM1-18). To write that last step as a configuration, these notes use a convention: the missing edge writes the same symbol back and moves right, $\delta(p, X) = (q_R, X, R)$. The symbol and the move make no difference, because the machine stops at once. For example, in the $a^nb^n$ machine of [part 20](#tm1-anbn-machine), state A has no edge for $b$, so $\boxed{A}ba \Rightarrow b\boxed{q_R}a$.

{slides:TM2-7}

:::question Does one configuration yield another? {#tm2-q-yields}
Use the three edges of the machine piece on [TM2-7](#slide:TM2-7): $\delta(Q, a) = (S, X, R)$, $\delta(S, b) = (P, Y, R)$ and $\delta(Q, b) = (P, z, L)$.

- **(a)** The machine is in state S. The tape holds $aYb$ with blanks on both sides, and the head is on the blank just right of the $b$. Write the configuration, and name $u$ and $v$.
- **(b)** Does $ab\boxed{Q}b \Rightarrow abz\boxed{P}$? If not, give the configuration that $ab\boxed{Q}b$ does yield.
- **(c)** Does $cc\boxed{Q}a \Rightarrow ccX\boxed{S}\sqcup$?
- **(d)** The tape has a left end, as on [TM1-5](#slide:TM1-5). Does $\boxed{Q}bc \Rightarrow \boxed{P}zc$? What would $\boxed{Q}bc$ yield on TM2-3's tape instead?
:::

:::solution
**Given.** The edges $\delta(Q, a) = (S, X, R)$, $\delta(S, b) = (P, Y, R)$, $\delta(Q, b) = (P, z, L)$, and the four configurations or pictures in the question.

**Find.** (a) The configuration and its $u$ and $v$. (b), (c), (d) Whether each step is a correct yield, and the correct result where it is not.

**Method.** Look up the edge for the boxed state and the symbol after the box. Write the edge's symbol, then move the box one place in the edge's direction.

**(a) Writing the configuration.** The non-blank stretch of the tape is $aYb$. The head is on a blank outside that stretch, so that blank is written after the box. The state S goes just before the symbol under the head. So the configuration is $\mathbf{aYb\boxed{S}\sqcup}$, with $u = aYb$ and $v = \sqcup$.

**(b) A step that moves the wrong way.**

1. State Q reads $b$, so the edge is $\delta(Q, b) = (P, z, L)$.
2. Write $z$ over that $b$: the tape becomes $abz$.
3. The move is L, so the head goes to the cell left of the $z$, which holds $b$. The box goes before that $b$: $\mathbf{a\boxed{P}bz}$.
4. The proposed $abz\boxed{P}$ puts the box after the $z$, as a right move would. So **no**, $ab\boxed{Q}b$ does not yield $abz\boxed{P}$.

**(c) A right move off the end of the input.**

1. State Q reads $a$, so the edge is $\delta(Q, a) = (S, X, R)$.
2. Write X over the $a$: the tape becomes $ccX$.
3. The move is R, so the head goes to the cell after the X. Nothing is written there, so it is a blank, and the blank is written after the box: $ccX\boxed{S}\sqcup$.
4. This is the proposed configuration, so **yes**.

**(d) A left move from the first cell.**

1. State Q reads $b$, so the edge is $\delta(Q, b) = (P, z, L)$.
2. Write $z$ over the $b$: the tape becomes $zc$.
3. The head is on the first cell and the move is L. On a tape with a left end the head stays where it is, now on the $z$: $\boxed{P}zc$. So **yes**.
4. On TM2-3's tape a blank lies left of the $b$, and the head moves onto it: $\boxed{Q}bc \Rightarrow \mathbf{\boxed{P}\sqcup zc}$.

**Check.**

- (a) Read the configuration back. The box stands before the blank, so the head reads that blank. And $u\,v = aYb\sqcup$ is the written stretch plus the head's cell.
- (b) Undo the step from $a\boxed{P}bz$: the head is one cell left of the written $z$, which is what a move L must give.
- (c) Without the box, $cca$ became $ccX$: one cell changed, the one the head was on.
- (d) Both answers keep the tape $zc$. They differ only in the cell the head ends on, and that is the one thing the two tape pictures disagree about.

**Answer.** (a) $aYb\boxed{S}\sqcup$, with $u = aYb$ and $v = \sqcup$. (b) **No**; it yields $a\boxed{P}bz$. (c) **Yes**. (d) **Yes** on a tape with a left end; on TM2-3's tape it yields $\boxed{P}\sqcup zc$.
:::

### Accepting and Rejecting, Written as Sequences {slides:TM2-9} {#tm2-accept-reject-sequences}

One step is now exact, so a whole run is just a list of configurations, each one yielding the next. [Slide TM2-9](#slide:TM2-9) uses such lists to say what "accepts" and "rejects" mean.

The slide writes: **M accepts a string w, if ∃ a sequence of configurations $C_0, C_1, \dots, C_k$** such that three things hold:

- $C_0$ is the start configuration of $M$ on $w$;
- for $1 \le i \le k$, $C_{i-1} \Rightarrow C_i$, so every configuration in the list yields the next one in one step;
- $C_k$ is an accept configuration.

The sign ∃ reads "there exists". The number $k$ counts the steps. The definition of **M rejects a string w** is the same, except that $C_k$ must be a reject configuration. These notes call such a list the **computation** of $M$ on $w$.

A machine **accepts** $w$ when its computation on $w$ ends in an accept configuration, and **rejects** $w$ when it ends in a reject configuration. The subscripts keep the two uses of C apart: $C_0, C_1, \dots$ are configurations, and a plain C is a state name in the machine of [TM2-11](#slide:TM2-11).

Here is an accepting computation on a machine you already know: the $a^nb^n$ machine of [part 20](#tm1-anbn-machine), run on $ab$.

**Given.** The edges of the $a^nb^n$ machine that this run uses, from the table on [TM1-18](#slide:TM1-18), with the start state A and the accept state $q_A = E$. The input is $w = ab$.

| Edge | Meaning |
| :- | :- |
| A reads a: B, X, R | $\delta(A, a) = (B, X, R)$ |
| B reads b: C, Y, L | $\delta(B, b) = (C, Y, L)$ |
| C reads X: A, X, R | $\delta(C, X) = (A, X, R)$ |
| A reads Y: D, Y, R | $\delta(A, Y) = (D, Y, R)$ |
| D reads $\sqcup$: E, $\sqcup$, R | $\delta(D, \sqcup) = (E, \sqcup, R)$ |

**Find.** The computation $C_0, C_1, \dots, C_k$ of the machine on $ab$, and whether it accepts.

**Method.** Start from $C_0 = \boxed{A}ab$ and apply the edge for the boxed state and the symbol after it, one step per row, until the state is E or $q_R$.

The first row: in $C_0$ state A reads $a$, so it writes X, moves right onto the $b$ and goes to B, giving $X\boxed{B}b$. The second row: state B reads $b$, so it writes Y and moves left onto the X, giving $\boxed{C}XY$. That is a left move, so the box jumps back over the X.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $C_0 = \boxed{A}ab$ | start configuration: state A, head on the first input symbol |
| 1 | $C_1 = X\boxed{B}b$ | A reads $a$: write X, move R, go to B |
| 2 | $C_2 = \boxed{C}XY$ | B reads $b$: write Y, move L, go to C |
| 3 | $C_3 = X\boxed{A}Y$ | C reads X: write X, move R, go to A |
| 4 | $C_4 = XY\boxed{D}\sqcup$ | A reads Y: write Y, move R onto the blank, go to D |
| 5 | $C_5 = XY\sqcup\boxed{E}\sqcup$ | D reads $\sqcup$: write $\sqcup$, move R, go to E |

So the computation is $C_0 \Rightarrow C_1 \Rightarrow C_2 \Rightarrow C_3 \Rightarrow C_4 \Rightarrow C_5$, with $k = 5$. $C_0$ is the start configuration, each row yields the next, and $C_5$ has the accept state E. So **the machine accepts $ab$**.

**Check.** $ab = a^1b^1$, so $ab$ is in $\{a^nb^n \mid n \ge 1\}$ and the machine must accept it. The run also marked one $a$ as X and one $b$ as Y: one pair for the one round the machine made.

{{fig:tm2-ab-chain}} draws the six configurations as tapes, one under the other.

:::diagram tm2-ab-chain
The computation of the $a^nb^n$ machine on $ab$: $C_0 \Rightarrow C_1 \Rightarrow \dots \Rightarrow C_5$, one tape per configuration, ending in the accept state E.
:::

:::explain
Read the tapes from top to bottom; each is one configuration, and the label on its left is its name. The blue cell is under the head and the state is written above it. Between two tapes, the label on the arrow names the edge that fired. The last tape, in green, is the accept configuration. Find the step where the head moves left, and the cell it moves onto.
:::

A rejecting computation can be very short. On the input $ba$ the start configuration is $\boxed{A}ba$. State A has no edge for $b$, so by the convention for missing edges $\boxed{A}ba \Rightarrow b\boxed{q_R}a$. That is a computation with $k = 1$ ending in a reject configuration, so the machine rejects $ba$.

There is a third possibility, which the slide's two definitions leave out. A computation may never reach $q_A$ or $q_R$ and go on forever. Then $M$ **loops** on $w$: neither an accepting nor a rejecting list exists. From a configuration whose state is not $q_A$ or $q_R$, $\delta$ gives exactly one next step. So a machine of this chapter has exactly one computation on each input. It ends in $q_A$, ends in $q_R$, or never ends, so at most one of "accepts" and "rejects" holds. The words "there exists" matter for the nondeterministic machines of [part 22](#tm3-ntm), which can have many computations on one input.

So keep three outcomes apart. "Rejects" means the computation ends in $q_R$. "Does not accept" means it rejects or loops. Only for a halting TM do "does not accept" and "rejects" mean the same thing. With these definitions, $L(M) = \{w \mid M \text{ accepts } w\}$ on [TM2-4](#slide:TM2-4) now has an exact meaning: the strings whose computation ends in an accept configuration.

:::widget tm-run preset=tm1-anbn input=ab
Step through the run on ab and write each next configuration $u\boxed{q}v$ before you press Step. The widget writes the blank as B, as the slides do. Then type aab and find the step that enters the reject state.
:::

:::pitfall Two mistakes with configurations
- **Putting the state after the symbol it reads.** It is tempting to write the state next to the last symbol you wrote. In $cc\boxed{Q}abbc$ the head reads $a$; writing $cca\boxed{Q}bbc$ instead says the head reads $b$, and then edge 3 of TM2-7 fires instead of edge 1.
- **Moving the box but forgetting to write.** Every step writes. From $\boxed{A}ab$ the next configuration is $X\boxed{B}b$, not $a\boxed{B}b$: the $a$ became X.
:::

## Designing a Machine: Equal Numbers of 0s and 1s {slides:TM2-10} {#tm2-eq01}

A finite automaton cannot check that a string has as many 0s as 1s. It would need to remember a count that grows without limit, and the pumping lemma of page A shows the language is not regular. A pushdown automaton can do it with its stack (page B). A Turing machine has neither a counter nor a stack, but it can write on its tape, and that is enough.

:::keyidea Cross off in pairs
Cross off one 0 and one 1 together, again and again. If everything gets crossed off, the counts were equal. If a symbol is left with no partner, they were not.
:::

[Slide TM2-10](#slide:TM2-10) states the task. The slide writes: **Consider this language over $\Sigma = \{0, 1\}$ and $L = \{ w \in \Sigma^* \mid$ w has the same number of 0s and 1s $\}$.** The order of the symbols does not matter, only the two counts. So $01$, $10$ and $0110$ are in $L$, and so is the empty string, with zero of each. The strings $0$ and $001$ are not.

Two small cases show the idea. For $01$, cross off the $0$ and a $1$ to go with it: nothing is left, so the string is in $L$. For $001$, cross off the first $0$ and the $1$: one $0$ is left and no $1$ remains to pair it with, so the string is not in $L$.

### The Machine on the Slide {slides:TM2-11} {#tm2-eq01-machine-sec}

A machine cannot "cross off" with a pen, so it writes a new symbol over the old one. [Slide TM2-11](#slide:TM2-11) turns the idea into five states. It uses a **mark**: the tape symbol X, written over a 0 or a 1 once it has been paired.

| State | Its job |
| :- | :- |
| A | Start state $q_0$. Walk right over marks to the first unmarked symbol and mark it. |
| B | A has just marked a 0. Walk right looking for a 1 to pair with it. |
| D | A has just marked a 1. Walk right looking for a 0 to pair with it. |
| C | A pair is complete. Walk left back to the start of the tape. |
| E | The accept state $q_A$. |

Two names need care. The accept state $q_A$ is state E; the A in $q_A$ stands for "accept" and has nothing to do with state A. And the slide writes the blank as B on the edges "B, B, R"; these notes write $\sqcup$, because B is also a state here.

{{fig:tm2-eq01-machine}} redraws the machine of TM2-11.

:::diagram tm2-eq01-machine
The machine of TM2-11 for equal numbers of 0s and 1s: start state A, accept state E, with the blank written $\sqcup$ where the slide writes B.
:::

:::explain
Start at state A, entered by the arrow from the left. Follow the upper path for a string that starts with 0. A marks the 0 and goes to B. B walks right over 0s and marks, and on a 1 it marks it and goes to C. The lower path through D is the same with 0 and 1 swapped. State C walks left until it reads a blank and then returns to A. The edge from A down to E, the double circle, is taken on a blank. Find the two states that have no edge for $\sqcup$.
:::

**Given.** The transition table of the machine, read from the diagram. A dash means no edge is drawn, so the machine goes to $q_R$.

| State | reads 0 | reads 1 | reads X | reads $\sqcup$ |
| :- | :- | :- | :- | :- |
| A | B, X, R | D, X, R | A, X, R | E, $\sqcup$, R |
| B | B, 0, R | C, X, L | B, X, R | no edge |
| D | C, X, L | D, 1, R | D, X, R | no edge |
| C | C, 0, L | C, 1, L | C, X, L | A, $\sqcup$, R |
| E | (accept state: the machine has halted) | | | |

Each pass from A, through B or D and C, back to A is called a **round**. One round marks exactly one 0 and one 1, or ends the run.

:::steps One round of the equal counts machine {#tm2-eq01-steps}
1. **A: find the first unmarked symbol.** Move right over every X.
   - *A reads 0:* mark it X, move right, go to B (step 2).
   - *A reads 1:* mark it X, move right, go to D (step 2).
   - *A reads $\sqcup$:* every symbol is marked, so accept (go to E). The run ends.
2. **B or D: find a partner.** B moves right over 0s and Xs looking for a 1; D moves right over 1s and Xs looking for a 0.
   - *The partner is found:* mark it X, move left, go to C (step 3).
   - *A blank is reached first:* the symbol marked in step 1 has no partner, so reject. The run ends.
3. **C: go back.** Move left over 0s, 1s and Xs until the head reads the blank left of the input. Then move right onto the first cell, go to A, and start the next round at step 1.
:::

Why do B and D skip 0s or 1s of their own kind? B carries a marked 0 and needs a 1, so any 0 it passes is left for a later round. Why does C walk all the way to the blank? An unmarked symbol may lie left of the partner just marked, as the second 0 of $001$ does, so C must walk back past it. The blank left of the input is the one place C can recognize as the start.

So this machine assumes TM2-3's tape, with blanks on both sides of the input. On the tape of [TM1-5](#slide:TM1-5), which has a left end, it is wrong. Take the input $01$. A marks the 0 and B marks the 1, and B's move L puts the head on the first cell, which now holds X: $\boxed{A}01 \Rightarrow X\boxed{B}1 \Rightarrow \boxed{C}XX$. C reads X and moves left, but there is no cell to the left, so the head stays on the same X. So $\boxed{C}XX \Rightarrow \boxed{C}XX \Rightarrow \boxed{C}XX \Rightarrow \dots$ forever. C turns back only on a blank, and the first cell never holds one, so the machine loops on $01$, a string in $L$. Each of the two slide machines is correct on its own lecture's tape. The $a^nb^n$ machine of TM1 walks back only as far as an X, so it never needs a left blank.

### Running the Machine on 0110 {pin:tm2-eq01-machine} {#tm2-eq01-run-0110}

The input $0110$ has two 0s and two 1s, so the machine should accept it after two rounds. Here is the full computation, step by step against {{fig:tm2-eq01-machine}}.

**Given.** The transition table above, the start state A, the accept state E, and the input $w = 0110$.

**Find.** The computation of the machine on $0110$, and whether it accepts.

**Method.** From $C_0 = \boxed{A}0110$, apply the edge for the boxed state and the symbol after it, one row per step, until the state is E or $q_R$.

The first row: in $C_0$ state A reads 0, so it marks it X, moves right and goes to B, giving $X\boxed{B}110$. The second row: state B reads 1, the partner it looks for. So it marks it X, moves left onto the first X and goes to C, giving $\boxed{C}XX10$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}0110$ | start configuration |
| 1 | $X\boxed{B}110$ | A reads 0: mark X, move R, go to B |
| 2 | $\boxed{C}XX10$ | B reads 1: partner found, mark X, move L, go to C |
| 3 | $\boxed{C}\sqcup XX10$ | C reads X: move L onto the blank left of the input |
| 4 | $\boxed{A}XX10$ | C reads $\sqcup$: move R, go to A (round 1 ends) |
| 5 | $X\boxed{A}X10$ | A reads X: move R |
| 6 | $XX\boxed{A}10$ | A reads X: move R |
| 7 | $XXX\boxed{D}0$ | A reads 1: mark X, move R, go to D |
| 8 | $XX\boxed{C}XX$ | D reads 0: partner found, mark X, move L, go to C |
| 9 | $X\boxed{C}XXX$ | C reads X: move L |
| 10 | $\boxed{C}XXXX$ | C reads X: move L |
| 11 | $\boxed{C}\sqcup XXXX$ | C reads X: move L onto the blank |
| 12 | $\boxed{A}XXXX$ | C reads $\sqcup$: move R, go to A (round 2 ends) |
| 13 | $X\boxed{A}XXX$ | A reads X: move R |
| 14 | $XX\boxed{A}XX$ | A reads X: move R |
| 15 | $XXX\boxed{A}X$ | A reads X: move R |
| 16 | $XXXX\boxed{A}\sqcup$ | A reads X: move R onto the blank after the input |
| 17 | $XXXX\sqcup\boxed{E}\sqcup$ | A reads $\sqcup$: go to E, accept |

Step 4 drops the blank in front of the box, by the writing convention: the head has left it and it is blank. The computation has $k = 17$ steps and ends in an accept configuration, so **the machine accepts $0110$**.

**Check.** Count the marks by the round that wrote them. Round 1 wrote X at steps 1 and 2, over a 0 and then a 1. Round 2 wrote X at steps 7 and 8, over a 1 and then a 0. That is four marks, one per input symbol: two 0s and two 1s. This agrees with the count of $0110$ itself: two 0s and two 1s. A step that marked the wrong cell would leave an unmarked symbol at step 16, and A would not read a blank there.

### Rejecting 001 and Accepting the Empty String {pin:tm2-eq01-machine} {#tm2-eq01-run-short}

The run on $0110$ never took an exit that rejects, and B never had to skip anything. A string with one extra 0 makes both happen.

**Given.** The same transition table and the input $w = 001$, with two 0s and one 1.

**Find.** The computation on $001$ and whether it accepts.

**Method.** From $C_0 = \boxed{A}001$, apply one edge per row until the state is E or $q_R$.

The first row: A reads 0, marks it and goes to B, giving $X\boxed{B}01$. The second row: B reads 0, which is not the partner it wants, so it writes the 0 back unchanged and moves right, giving $X0\boxed{B}1$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}001$ | start configuration |
| 1 | $X\boxed{B}01$ | A reads 0: mark X, move R, go to B |
| 2 | $X0\boxed{B}1$ | B reads 0: write 0 back, move R |
| 3 | $X\boxed{C}0X$ | B reads 1: partner found, mark X, move L, go to C |
| 4 | $\boxed{C}X0X$ | C reads 0: move L |
| 5 | $\boxed{C}\sqcup X0X$ | C reads X: move L onto the blank |
| 6 | $\boxed{A}X0X$ | C reads $\sqcup$: move R, go to A (round 1 ends) |
| 7 | $X\boxed{A}0X$ | A reads X: move R |
| 8 | $XX\boxed{B}X$ | A reads 0: mark X, move R, go to B |
| 9 | $XXX\boxed{B}\sqcup$ | B reads X: move R onto the blank |
| 10 | $XXX\sqcup\boxed{q_R}\sqcup$ | B reads $\sqcup$: no edge, go to $q_R$ |

The computation ends in a reject configuration after $k = 10$ steps, so **the machine rejects $001$**.

**Check.** $001$ has two 0s and one 1, so it is not in $L$. In the last round the 0 marked at step 8 found no 1 to its right. That is the "no partner" exit of step 2 of the round.

The empty string is a small case. The tape is all blank, so the start configuration is $\boxed{A}\sqcup$. State A reads $\sqcup$ and goes to E, so $\boxed{A}\sqcup \Rightarrow \sqcup\boxed{E}\sqcup$. That is an accepting computation with $k = 1$, and the empty string has zero 0s and zero 1s, so accepting it is right.

On all three inputs the machine stopped. In fact it stops on every input, so it is a halting TM. Each part of a round ends after finitely many moves:

1. A moves right over marks. The tape holds finitely many symbols, so A reaches an unmarked symbol or a blank.
2. B or D moves right. It reaches a partner or the blank after the input.
3. C moves left. On TM2-3's tape it reaches the blank left of the input.
4. Each round that does not end the run marks two more cells. A string of length $n$ has $n$ cells to mark, so at most $n/2$ rounds can be completed. After that, if the run has not already rejected, A reads only marks and then a blank.

The answers are also right. A always marks the first unmarked symbol, so every other unmarked symbol lies to its right. So while the unmarked 0s and 1s are equal in number, B or D always finds a partner. The run then ends only when A reads a blank, and it accepts. When the numbers differ, each round still pairs one 0 with one 1, so the extra symbols of one kind stay. In a later round A marks one of them, it finds no partner, and the run rejects. So the machine accepts every string in $L$ and rejects every other string. It is a halting TM with $L(M) = L$, and so $L$ is decidable in the sense of [TM1-19](#slide:TM1-19).

:::widget tm-run preset=tm2-eq01 input=0110
Step through 0110 and name, before each step, the step of the round the machine is in. Then type 001 and stop where B reads a blank. Last, type 01, switch Tape to Left end (TM1-5) and watch C stay on the first cell.
:::

:::pitfall Two mistakes when designing marking machines
- **Rejecting as soon as A sees a 1 first.** It is tempting to think a string must start with 0, as in $a^nb^n$. Here order does not matter: $10$ is in $L$, and the path through D handles it.
- **Letting B pair the marked 0 with any symbol.** It is tempting because it makes B shorter. Then on $00$ B would mark the second 0 as the partner, C would walk back, and A would read only marks and a blank. The machine would accept $00$, which has two 0s and no 1s.
:::

### Questions on This Machine {pin:tm2-eq01-machine} {#tm2-eq01-questions}

These questions use the machine of {{fig:tm2-eq01-machine}} and its transition table.

:::question The computation on 110 {#tm2-q-eq01-110}
Write the computation of the equal counts machine of TM2-11 on the input $110$, one configuration per step, and say whether the machine accepts or rejects.
:::

:::solution
**Given.** The machine's edges: A reads 0: B, X, R; A reads 1: D, X, R; A reads X: A, X, R; A reads $\sqcup$: E, $\sqcup$, R. B reads 0: B, 0, R; B reads 1: C, X, L; B reads X: B, X, R. D reads 0: C, X, L; D reads 1: D, 1, R; D reads X: D, X, R. C reads 0, 1 or X: same symbol, L; C reads $\sqcup$: A, $\sqcup$, R. No edge for B or D on $\sqcup$ (go to $q_R$). Start state A, accept state E, input $110$.

**Find.** The computation $C_0, \dots, C_k$ and whether it accepts.

**Method.** From $C_0 = \boxed{A}110$, apply the edge for the boxed state and the symbol after it, one row per step, until the state is E or $q_R$.

The first row: A reads 1, so it marks it X, moves right and goes to D, giving $X\boxed{D}10$. The second row: D wants a 0 but reads a 1, so it writes the 1 back and moves right, giving $X1\boxed{D}0$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}110$ | start configuration |
| 1 | $X\boxed{D}10$ | A reads 1: mark X, move R, go to D |
| 2 | $X1\boxed{D}0$ | D reads 1: write 1 back, move R |
| 3 | $X\boxed{C}1X$ | D reads 0: partner found, mark X, move L, go to C |
| 4 | $\boxed{C}X1X$ | C reads 1: move L |
| 5 | $\boxed{C}\sqcup X1X$ | C reads X: move L onto the blank |
| 6 | $\boxed{A}X1X$ | C reads $\sqcup$: move R, go to A (round 1 ends) |
| 7 | $X\boxed{A}1X$ | A reads X: move R |
| 8 | $XX\boxed{D}X$ | A reads 1: mark X, move R, go to D |
| 9 | $XXX\boxed{D}\sqcup$ | D reads X: move R onto the blank |
| 10 | $XXX\sqcup\boxed{q_R}\sqcup$ | D reads $\sqcup$: no edge, go to $q_R$ |

**Check.** $110$ has one 0 and two 1s, so it is not in $L$ and the machine must reject it. Round 1 paired the first 1 with the only 0, and the second 1, marked at step 8, had no 0 left to find.

**Answer.** The computation is the 11 configurations $C_0$ to $C_{10}$ above, $k = 10$, ending in $XXX\sqcup\boxed{q_R}\sqcup$. The machine **rejects** $110$.
:::

:::question The same machine on a tape with a left end {#tm2-q-left-end}
The equal counts machine of TM2-11 now runs on a tape with a left end, as on [TM1-5](#slide:TM1-5). A left move from the first cell leaves the head where it is.

- **(a)** Write the computation on $00$ and on $10$, far enough to see how each one ends.
- **(b)** On this tape, which strings does the machine accept, which does it reject, and on which does it loop? Is it a halting TM, and what is its language?
:::

:::solution
**Given.** The machine's edges, as in the transition table of TM2-11. A reads 0: B, X, R; A reads 1: D, X, R; A reads X: A, X, R; A reads $\sqcup$: E, $\sqcup$, R. B reads 0: B, 0, R; B reads 1: C, X, L; B reads X: B, X, R. D reads 0: C, X, L; D reads 1: D, 1, R; D reads X: D, X, R. C reads 0, 1 or X: the same symbol, L; C reads $\sqcup$: A, $\sqcup$, R. B and D have no edge for $\sqcup$. The tape has a left end. Inputs $00$ and $10$.

**Find.** (a) The two computations and their outcomes. (b) The accepted, rejected and looping strings, whether the machine halts on every input, and $L(M)$.

**Method.** Apply one edge per step. On a move L from the first cell, keep the box at the front.

**(a) The two computations.** On $00$, the first row: A reads 0, marks it and goes to B, giving $X\boxed{B}0$. The second row: B reads 0, which is not its partner, so it writes it back and moves right onto the blank, giving $X0\boxed{B}\sqcup$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}00$ | start configuration |
| 1 | $X\boxed{B}0$ | A reads 0: mark X, move R, go to B |
| 2 | $X0\boxed{B}\sqcup$ | B reads 0: write 0 back, move R |
| 3 | $X0\sqcup\boxed{q_R}\sqcup$ | B reads $\sqcup$: no edge, go to $q_R$ |

The machine **rejects** $00$ after 3 steps. It never moved left, so the left end played no part.

On $10$, the first row: A reads 1, marks it and goes to D, giving $X\boxed{D}0$. The second row: D reads 0, its partner, so it marks it and moves left onto the first cell, giving $\boxed{C}XX$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}10$ | start configuration |
| 1 | $X\boxed{D}0$ | A reads 1: mark X, move R, go to D |
| 2 | $\boxed{C}XX$ | D reads 0: mark X, move L, go to C |
| 3 | $\boxed{C}XX$ | C reads X: move L from the first cell, so the head stays |
| 4 | $\boxed{C}XX$ | C reads X: the same step again |

From step 2 on, every step repeats the one before, so the machine **loops** on $10$.

**(b) Accept, reject, loop.** The claim: on this tape the machine accepts only the empty string. It rejects the nonempty strings of one letter and loops on every string that has both a 0 and a 1. So it is not a halting TM.

**Why.**

1. The empty string: A reads $\sqcup$ and goes to E, so $\boxed{A}\sqcup \Rightarrow \sqcup\boxed{E}\sqcup$. Accepted, with no move L at all.
2. A string of 0s only: A marks the first 0, and B finds no 1 before the blank, as in the run on $00$. Rejected. A string of 1s only goes the same way through D, which finds no 0.
3. A string with both letters: whichever letter comes first, the other letter lies somewhere to its right. So B or D finds a partner, and the run reaches C.
4. A marked the first cell in step 1 of the round, so the first cell holds X. C walks left to it and then, as in the run on $10$, repeats $\boxed{C}X\dots \Rightarrow \boxed{C}X\dots$ forever. Every such string makes the machine loop.
5. A machine that loops on some input is not a halting TM. The only accepted string is the empty string, so $L(M) = \{\varepsilon\}$ on this tape, not the language of equal counts.

**Common wrong answer.** "It loops on $01$, so on this tape it loops on every input." The loop needs a run that reaches C, and a string of one letter is rejected before C is ever entered.

**Check.**

- (a) On $00$ every row uses the edge for the state and symbol in the row above, and the run ends in $q_R$. On $10$ the configuration of step 3 equals that of step 2, so no later step can differ.
- (b) Two inputs from (a) fall in two of the three groups: $00$ in "one letter, rejected" and $10$ in "both letters, loops", as the claim says.

**Answer.**

- (a) The machine **rejects** $00$ at $X0\sqcup\boxed{q_R}\sqcup$ and **loops** on $10$ at $\boxed{C}XX$.
- (b) It accepts **only the empty string**, rejects nonempty strings of one letter and loops on every string with both letters. It is **not** a halting TM on this tape, and $L(M) = \{\varepsilon\}$.
:::

:::question Twice as many 0s as 1s {#tm2-q-twice}
Change the equal counts machine so that it accepts exactly the strings over $\{0, 1\}$ with twice as many 0s as 1s. For example, $001$, $010$, $100$ and the empty string are in this language. Use TM2-3's tape.

- **(a)** Describe one round and give the transition table.
- **(b)** Write the computation on $001$.
- **(c)** Write the computation on $01$.
:::

:::solution
**Given.** The alphabet $\{0, 1\}$, the mark X, the blank $\sqcup$ and TM2-3's tape, blank on both sides of the input. Inputs $001$ and $01$.

**Find.** (a) A round and a transition table. (b) and (c) The two computations and their outcomes.

**Method.** Each round marks one 1 and two 0s, in whatever order they come; accept when A finds no unmarked symbol.

**(a) The round and the table.** A marks the first unmarked symbol. What still has to be found depends on what A marked, so each case gets a state:

| State | What it still needs |
| :- | :- |
| A | start state: mark the first unmarked symbol |
| B | A marked a 0: one more 0 and one 1 |
| D | A marked a 1: two 0s |
| F | one 1 |
| G | one 0 |
| C | the round is complete: walk back left |
| E | accept state $q_A$ |

B marks whichever needed symbol comes first. After a 0 it still needs a 1, so it goes to F. After a 1 it still needs a 0, so it goes to G. D marks the first 0 and then needs one more 0, so it goes to G. F and G mark their symbol and send the head left to C. C is the C of TM2-11.

| State | reads 0 | reads 1 | reads X | reads $\sqcup$ |
| :- | :- | :- | :- | :- |
| A | B, X, R | D, X, R | A, X, R | E, $\sqcup$, R |
| B | F, X, R | G, X, R | B, X, R | no edge |
| D | G, X, R | D, 1, R | D, X, R | no edge |
| F | F, 0, R | C, X, L | F, X, R | no edge |
| G | C, X, L | G, 1, R | G, X, R | no edge |
| C | C, 0, L | C, 1, L | C, X, L | A, $\sqcup$, R |

**(b) The computation on $001$.** The first row: A reads 0, marks it and goes to B, giving $X\boxed{B}01$. The second row: B reads 0, marks it and goes to F, which now needs a 1, giving $XX\boxed{F}1$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}001$ | start configuration |
| 1 | $X\boxed{B}01$ | A reads 0: mark X, move R, go to B |
| 2 | $XX\boxed{F}1$ | B reads 0: mark X, move R, go to F |
| 3 | $X\boxed{C}XX$ | F reads 1: mark X, move L, go to C |
| 4 | $\boxed{C}XXX$ | C reads X: move L |
| 5 | $\boxed{C}\sqcup XXX$ | C reads X: move L onto the blank |
| 6 | $\boxed{A}XXX$ | C reads $\sqcup$: move R, go to A |
| 7 | $X\boxed{A}XX$ | A reads X: move R |
| 8 | $XX\boxed{A}X$ | A reads X: move R |
| 9 | $XXX\boxed{A}\sqcup$ | A reads X: move R onto the blank |
| 10 | $XXX\sqcup\boxed{E}\sqcup$ | A reads $\sqcup$: go to E, accept |

The machine **accepts** $001$ after $k = 10$ steps.

**(c) The computation on $01$.** The first row: A reads 0, marks it and goes to B, giving $X\boxed{B}1$. The second row: B reads 1, marks it and goes to G, which still needs a 0, giving $XX\boxed{G}\sqcup$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{A}01$ | start configuration |
| 1 | $X\boxed{B}1$ | A reads 0: mark X, move R, go to B |
| 2 | $XX\boxed{G}\sqcup$ | B reads 1: mark X, move R, go to G |
| 3 | $XX\sqcup\boxed{q_R}\sqcup$ | G reads $\sqcup$: no edge, go to $q_R$ |

The machine **rejects** $01$ after $k = 3$ steps.

**Check.**

- (b) $001$ has two 0s and one 1, and $2 = 2 \times 1$, so it must be accepted. The one round marked all three cells.
- (c) $01$ has one 0 and one 1, and $1 \ne 2 \times 1$, so it must be rejected. G was still owed a 0 when the input ran out.

**Answer.**

- (a) One round marks one 1 and two 0s. The machine uses states A, B, D, F, G, C and accept state E, with the transition table worked out in (a).
- (b) The machine **accepts** $001$, ending in $XXX\sqcup\boxed{E}\sqcup$.
- (c) It **rejects** $01$, ending in $XX\sqcup\boxed{q_R}\sqcup$.
:::

### Designing Your Own Marking Machines {slides:TM2-10} {#tm2-design-questions}

The slide's title, "More Designing Examples", invites you to design machines of your own. The two questions below use the same tools, marking and walking back, on languages where the order of the symbols matters.

:::question A machine for a^n b^n c^n {#tm2-q-anbncn}
Design a Turing machine for $\{a^nb^nc^n \mid n \ge 1\}$ over the input alphabet $\{a, b, c\}$.

- **(a)** Describe one round and give the transition table.
- **(b)** Write the computation on $abc$.
- **(c)** Write the computation on $aabc$.
:::

:::solution
**Given.** The input alphabet $\{a, b, c\}$ and the blank $\sqcup$. The marks are X for an $a$, Y for a $b$ and Z for a $c$. The inputs are $abc$ and $aabc$.

**Find.** (a) A round and a transition table. (b) and (c) The two computations and their outcomes.

**Method.** Each round marks the first unmarked $a$, the first $b$ after it and the first $c$ after that. Then it walks back to the mark left of the next $a$. When no $a$ is left, check that only marks remain.

**(a) The round and the table.** The states are $q_0$ to $q_4$ and the accept state $q_A$:

| State | Its job |
| :- | :- |
| $q_0$ | start: mark an $a$ as X, or, on a Y, go to the final check |
| $q_1$ | walk right over $a$s and Ys to a $b$; mark it Y |
| $q_2$ | walk right over $b$s and Zs to a $c$; mark it Z |
| $q_3$ | walk left over $a$, $b$, Y and Z to an X, then step right |
| $q_4$ | final check: walk right over Ys and Zs to a blank |

| State | reads a | reads b | reads c | reads X | reads Y | reads Z | reads $\sqcup$ |
| :- | :- | :- | :- | :- | :- | :- | :- |
| $q_0$ | $q_1$, X, R | no edge | no edge | no edge | $q_4$, Y, R | no edge | no edge |
| $q_1$ | $q_1$, a, R | $q_2$, Y, R | no edge | no edge | $q_1$, Y, R | no edge | no edge |
| $q_2$ | no edge | $q_2$, b, R | $q_3$, Z, L | no edge | no edge | $q_2$, Z, R | no edge |
| $q_3$ | $q_3$, a, L | $q_3$, b, L | no edge | $q_0$, X, R | $q_3$, Y, L | $q_3$, Z, L | no edge |
| $q_4$ | no edge | no edge | no edge | no edge | $q_4$, Y, R | $q_4$, Z, R | $q_A$, $\sqcup$, R |

$q_3$ stops at the rightmost X, which sits just left of the next unmarked $a$, so this machine never needs a blank left of the input.

**(b) The computation on $abc$.** The first row: $q_0$ reads $a$, marks it X and goes to $q_1$, giving $X\boxed{q_1}bc$. The second row: $q_1$ reads $b$, marks it Y and goes to $q_2$, giving $XY\boxed{q_2}c$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{q_0}abc$ | start configuration |
| 1 | $X\boxed{q_1}bc$ | $q_0$ reads a: mark X, move R |
| 2 | $XY\boxed{q_2}c$ | $q_1$ reads b: mark Y, move R |
| 3 | $X\boxed{q_3}YZ$ | $q_2$ reads c: mark Z, move L |
| 4 | $\boxed{q_3}XYZ$ | $q_3$ reads Y: move L |
| 5 | $X\boxed{q_0}YZ$ | $q_3$ reads X: move R, go to $q_0$ |
| 6 | $XY\boxed{q_4}Z$ | $q_0$ reads Y: no $a$ left, go to the check |
| 7 | $XYZ\boxed{q_4}\sqcup$ | $q_4$ reads Z: move R |
| 8 | $XYZ\sqcup\boxed{q_A}\sqcup$ | $q_4$ reads $\sqcup$: accept |

The machine **accepts** $abc$ after $k = 8$ steps.

**(c) The computation on $aabc$.** The first row: $q_0$ marks the first $a$ and goes to $q_1$, giving $X\boxed{q_1}abc$. The second row: $q_1$ reads the second $a$, writes it back and moves right, giving $Xa\boxed{q_1}bc$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{q_0}aabc$ | start configuration |
| 1 | $X\boxed{q_1}abc$ | $q_0$ reads a: mark X, move R |
| 2 | $Xa\boxed{q_1}bc$ | $q_1$ reads a: move R |
| 3 | $XaY\boxed{q_2}c$ | $q_1$ reads b: mark Y, move R |
| 4 | $Xa\boxed{q_3}YZ$ | $q_2$ reads c: mark Z, move L |
| 5 | $X\boxed{q_3}aYZ$ | $q_3$ reads Y: move L |
| 6 | $\boxed{q_3}XaYZ$ | $q_3$ reads a: move L |
| 7 | $X\boxed{q_0}aYZ$ | $q_3$ reads X: move R, go to $q_0$ |
| 8 | $XX\boxed{q_1}YZ$ | $q_0$ reads a: mark X, move R |
| 9 | $XXY\boxed{q_1}Z$ | $q_1$ reads Y: move R |
| 10 | $XXYZ\boxed{q_R}\sqcup$ | $q_1$ reads Z: no edge, go to $q_R$ |

The machine **rejects** $aabc$ after $k = 10$ steps.

**Check.**

- (b) $abc = a^1b^1c^1$ is in the language and was accepted. Its one round marked one of each letter.
- (c) $aabc$ has two $a$s but one $b$, so it is not in the language. In the second round $q_1$ looked for a second $b$ and met a Z, a $c$ already used. That is the missing $b$ showing up.

**Answer.**

- (a) Each round marks one $a$, one $b$ and one $c$. The machine uses states $q_0$ to $q_4$ and $q_A$, with the transition table worked out in (a).
- (b) The machine **accepts** $abc$ in 8 steps.
- (c) It **rejects** $aabc$ in 10 steps, at $XXYZ\boxed{q_R}\sqcup$.
:::

:::question A machine for w w reversed {#tm2-q-wwr}
Let $L_{pal} = \{ww^R \mid w \in \{0, 1\}^*\}$, where $w^R$ is $w$ written backwards: the even-length strings that read the same in both directions, such as $0110$ and $11$. Design a machine for it that marks a matched symbol by writing a blank over it.

- **(a)** Describe one round and give the transition table.
- **(b)** Write the computations on $11$ and on $10$.
- **(c)** Does your machine need a blank to the left of the input, as the TM2-11 machine does?
:::

:::solution
**Given.** The alphabet $\{0, 1\}$ and the blank $\sqcup$, used here as the mark. Inputs $11$ and $10$.

**Find.** (a) A round and a table. (b) The two computations and their outcomes. (c) Whether the left blank is needed.

**Method.** Each round erases the first remaining symbol and remembers it in the state. It runs to the last remaining symbol, checks that it is the same, erases it and walks back. Accept when nothing remains.

**(a) The round and the table.** The states are $q_0$ to $q_5$ and the accept state $q_A$:

| State | Its job |
| :- | :- |
| $q_0$ | start: erase the first symbol and remember it, or accept on a blank |
| $q_1$ | the erased symbol was 0: run right to the blank after the input |
| $q_2$ | the erased symbol was 1: run right to the blank after the input |
| $q_3$ | the last symbol must be 0: erase it |
| $q_4$ | the last symbol must be 1: erase it |
| $q_5$ | walk left to the blank where the first symbol was, then step right |

| State | reads 0 | reads 1 | reads $\sqcup$ |
| :- | :- | :- | :- |
| $q_0$ | $q_1$, $\sqcup$, R | $q_2$, $\sqcup$, R | $q_A$, $\sqcup$, R |
| $q_1$ | $q_1$, 0, R | $q_1$, 1, R | $q_3$, $\sqcup$, L |
| $q_2$ | $q_2$, 0, R | $q_2$, 1, R | $q_4$, $\sqcup$, L |
| $q_3$ | $q_5$, $\sqcup$, L | no edge | no edge |
| $q_4$ | no edge | $q_5$, $\sqcup$, L | no edge |
| $q_5$ | $q_5$, 0, L | $q_5$, 1, L | $q_0$, $\sqcup$, R |

**(b) The computation on $11$.** The first row: $q_0$ reads 1, erases it and goes to $q_2$, giving $\boxed{q_2}1$. The erased cell is now a blank left of the written stretch, so it is not written. The second row: $q_2$ reads 1, keeps it and moves right onto the blank, giving $1\boxed{q_2}\sqcup$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{q_0}11$ | start configuration |
| 1 | $\boxed{q_2}1$ | $q_0$ reads 1: erase it, move R, remember 1 |
| 2 | $1\boxed{q_2}\sqcup$ | $q_2$ reads 1: move R |
| 3 | $\boxed{q_4}1$ | $q_2$ reads $\sqcup$: move L to the last symbol |
| 4 | $\boxed{q_5}\sqcup$ | $q_4$ reads 1: it matches, erase it, move L |
| 5 | $\boxed{q_0}\sqcup$ | $q_5$ reads $\sqcup$: move R, go to $q_0$ |
| 6 | $\boxed{q_A}\sqcup$ | $q_0$ reads $\sqcup$: nothing left, accept |

The tape is all blank from step 4 on, so each of those configurations is one blank with the box before it. The machine **accepts** $11$ after $k = 6$ steps.

The computation on $10$. The first row: $q_0$ reads 1, erases it and goes to $q_2$, giving $\boxed{q_2}0$. The second row: $q_2$ reads 0 and moves right onto the blank, giving $0\boxed{q_2}\sqcup$.

| Step | Configuration after the step | Why |
| :- | :- | :- |
| 0 | $\boxed{q_0}10$ | start configuration |
| 1 | $\boxed{q_2}0$ | $q_0$ reads 1: erase it, move R, remember 1 |
| 2 | $0\boxed{q_2}\sqcup$ | $q_2$ reads 0: move R |
| 3 | $\boxed{q_4}0$ | $q_2$ reads $\sqcup$: move L to the last symbol |
| 4 | $0\boxed{q_R}\sqcup$ | $q_4$ reads 0: not the 1 it needs, no edge, go to $q_R$ |

The machine **rejects** $10$ after $k = 4$ steps.

**(c) The left blank.** The claim: no, this machine works on either tape picture.

**Why.**

1. $q_5$ walks left until it reads a blank.
2. The first thing each round does is erase the first remaining symbol, so a blank always lies just left of the remaining symbols. In the run on $11$, $q_5$ stopped on the blank written at step 1.
3. So $q_5$ never needs a blank that was on the tape before the run. On a tape with a left end the first erased cell is the first cell of the tape, and $q_5$ still stops there.

**Common wrong answer.** "Every machine that walks back left needs a blank to the left of the input." The TM2-11 machine needs it only because it marks with X, so the walk back meets no blank of its own making.

**Check.** (b) $11$ is $w w^R$ with $w = 1$, so it must be accepted. $10$ reads $01$ backwards, so it must be rejected; the mismatch showed at step 4, where the remembered 1 met a 0.

**Answer.**

- (a) Each round erases a matching first and last symbol, using states $q_0$ to $q_5$ and $q_A$, with the transition table worked out in (a).
- (b) The machine **accepts** $11$ in 6 steps and **rejects** $10$ in 4 steps.
- (c) **No**. It makes its own left blank in each round, so it works on TM2-3's tape and on TM1-5's tape alike.
:::

## Quick Revision: Configurations and Languages {slides:none} {#tm2-rev-configurations}

:::recap Configurations {#tm2-rev-config-card}
- A configuration records the current ==state==, the current ==tape contents== and the current ==head position==. [Configurations](#tm2-configurations)
- In $u\boxed{q}v$ the head is on the ==first symbol of $v$==, and $uv$ is the tape contents. [Configurations](#tm2-configurations)
- State Q reading $a$ with tape $ccabbc$, head on the $a$: the configuration is ==$cc\boxed{Q}abbc$==. [The uqv picture](#tm2-uqv-picture)
- The start configuration on input $w$ is ==$\boxed{q_0}w$==; the head is on the first input symbol. [Standard configurations](#tm2-standard-configs)
- Any configuration with state $q_A$ is an ==accept configuration==; any with state $q_R$ is a ==reject configuration==. Neither yields another configuration. [Standard configurations](#tm2-standard-configs)
:::

:::recap One step {#tm2-rev-step-card}
| Edge | Before | After | Where |
| :- | :- | :- | :- |
| $\delta(p, X) = (q, Y, R)$ | $u\boxed{p}Xv$ | ==$uY\boxed{q}v$== | [Yields](#tm2-standard-configs) |
| $\delta(p, X) = (q, Y, L)$ | $ut\boxed{p}Xv$ | ==$u\boxed{q}tYv$== | [Yields](#tm2-standard-configs) |
| no edge drawn | $u\boxed{p}Xv$ | ==$uX\boxed{q_R}v$== (these notes' convention) | [Yields](#tm2-standard-configs) |
:::

:::recap Accept, reject, loop {#tm2-rev-outcomes-card}
- $M$ accepts $w$ when a list $C_0, \dots, C_k$ exists with $C_0$ the ==start configuration==, each $C_{i-1} \Rightarrow C_i$, and $C_k$ an ==accept configuration==. [Sequences](#tm2-accept-reject-sequences)
- "Does not accept" means ==rejects or loops==; only a halting TM always rejects what it does not accept. [Sequences](#tm2-accept-reject-sequences)
- The $a^nb^n$ machine accepts $ab$ in ==5== steps; on $ba$ it rejects in ==1== step. [Sequences](#tm2-accept-reject-sequences)
:::

:::recap The equal counts machine of TM2-11 {#tm2-rev-eq01-card}
- One round marks ==one 0 and one 1== with X, then C walks left to the ==blank left of the input==. [The machine](#tm2-eq01-machine-sec)
- On $0110$ it accepts after ==17== steps; on $001$ it rejects after ==10== steps; on the empty string it accepts after ==1== step. [Runs](#tm2-eq01-run-0110)
- It halts on every input on TM2-3's tape, so the language of equal counts is ==decidable==. [Runs](#tm2-eq01-run-short)
- On a tape with a left end it ==loops== on $01$, because C never reads a blank. [The machine](#tm2-eq01-machine-sec)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| configuration | configurations; uqv | #tm2-configurations | A snapshot of a Turing machine at one moment: its current state, its tape contents and its head position, written $u\boxed{q}v$ with the head on the first symbol of $v$. |
| yields | yields in one step; yield | #tm2-standard-configs | $C_1 \Rightarrow C_2$: the machine goes from configuration $C_1$ to configuration $C_2$ in one transition step. |
| start configuration | start configurations | #tm2-standard-configs | The configuration $\boxed{q_0}w$: the start state, with the head on the first symbol of the input $w$. |
| accept configuration | accept configurations | #tm2-standard-configs | Any configuration whose state is the accept state $q_A$; the machine halts there. |
| reject configuration | reject configurations | #tm2-standard-configs | Any configuration whose state is the reject state $q_R$; the machine halts there. |
| computation | computations | #tm2-accept-reject-sequences | The list of configurations $C_0, C_1, \dots$ of a machine on an input, starting from the start configuration, each yielding the next. |
| accepts | accept; M accepts a string w | #tm2-accept-reject-sequences | A machine accepts $w$ when its computation on $w$ ends in an accept configuration. |
| rejects | reject; M rejects a string w | #tm2-accept-reject-sequences | A machine rejects $w$ when its computation on $w$ ends in a reject configuration. Looping is not rejecting. |
| left end | tape with a left end | #tm2-recap-notation | A first cell of the tape, as on TM1-5: a left move from it leaves the head where it is, so no blank lies left of the input. |
| tape contents | | #tm2-configurations | The symbols written on the tape, from the first non-blank cell to the last, plus the blank under the head when it lies outside that stretch. |
| missing edge | missing transition | #tm2-standard-configs | A state and symbol with no edge in the diagram; the machine then goes to $q_R$ and halts. |
| does not accept | | #tm2-accept-reject-sequences | A machine does not accept $w$ when it rejects $w$ or loops on $w$. |
| right move | | #tm2-standard-configs | A step with move R: $u\boxed{p}Xv \Rightarrow uY\boxed{q}v$ when $\delta(p, X) = (q, Y, R)$. |
| left move | | #tm2-standard-configs | A step with move L: $ut\boxed{p}Xv \Rightarrow u\boxed{q}tYv$ when $\delta(p, X) = (q, Y, L)$. |
| edge label | X, Y, D | #tm2-recap-notation | The label "X, Y, D" on a diagram edge: on reading X, write Y and move the head in direction D, L or R. |
:::
