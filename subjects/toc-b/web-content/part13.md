# Pushdown Automaton {slides:L17-1} {#l17-pushdown-automaton}

Page A proved that $\{0^n1^n \mid n \ge 0\}$ is not regular: a finite automaton has finitely many states, so it cannot count an unbounded number of 0s and then check the 1s against them. [Part 9](#l12-designing-cfgs) gave a grammar that generates this language easily. This chapter builds the matching machine: a finite automaton with one extra piece of memory, a stack.

## The Pushdown Automaton Model {slides:L17-2} {#l17-pda-formal-definition}

A finite automaton remembers only which state it is in. To check $0^n1^n$ it would need a separate state for every possible count of 0s, and there are infinitely many counts. The fix is to give the automaton memory that can grow.

[Slide 2](#slide:L17-2) describes the idea in three steps.

- **Add a memory device.** The slide writes: **We can augment a finite automaton by adding in a memory device for the automaton to store extra information.** The memory is unbounded, so it can hold a count of any size.
- **Let moves depend on it.** The automaton bases each move on **both the current symbol being read and values stored in memory**, not on the input symbol alone.
- **Let moves change it.** With each move the automaton can **issue commands to the memory device**, for example add new data or change existing data.

The kind of memory decides what the new machine can do. A pushdown automaton uses a stack as its unbounded memory.

### A Stack Added to an NFA {slides:L17-3} {#l17-stack}

A **stack** is a pile of symbols. To **push** is to put a symbol on top, and to **pop** is to take the top symbol off; you may also look at the top symbol. The symbol put on last is the first one taken off, like a pile of plates. The symbols below the top cannot be read until everything above them is popped.

A **pushdown automaton** (PDA) is a nondeterministic finite automaton (NFA) from page A, with its states, its nondeterministic choices and its ε moves, plus a stack. The slide writes: **PDAs are like NFAs but have an extra component known as stack.** It is nondeterministic like an NFA: from one situation it may have several moves, and it accepts when some sequence of choices accepts.

The slide gives the reason the stack matters: **The unbounded stack provides additional memory beyond the finite amount available in the control.** So **the stack allows PDA to recognize some non-regular languages**. For $0^n1^n$, the PDA pushes one symbol for each 0 and pops one for each 1. The stack height is the count, and it can grow as large as the input needs. "Some" is the slide's word: a stack helps with matching counts in this nested way, but not with every language.

### One Move of a PDA {slides:L17-4} {#l17-one-move}

[Slide 4](#slide:L17-4) lists the parts: **A PDA has an input tape, a finite set of states and an unbounded stack.** At any point of a run, the PDA:

- is in some state $p$;
- reads some input symbol $a_i$, the $i$-th symbol of the input;
- can access the topmost element of the stack, and only that one.

{slides:L17-5}

[Slide 5](#slide:L17-5) adds that the stack has an alphabet of its own: **We allow the stack to have a different alphabet (usually denoted as Γ).** $\Gamma$ (capital gamma) is the **stack alphabet**; $\Sigma$ stays the input alphabet. They may differ: a PDA for $0^n1^n$ might read 0s and 1s but push a marker $X$. Given an input $w$, one move of the PDA does three things:

1. **Reads** $a_i$ from $w$, where $a_i \in \Sigma \cup \{\varepsilon\}$. Reading $\varepsilon$ means reading nothing: the move does not use up an input symbol. (The slides write the empty string as ∈; it is $\varepsilon$ throughout these notes.)
2. **Goes** from state $p$ to state $q$.
3. **Replaces** the topmost element of the stack, $X$, with $Y$, where $X$ and $Y$ are stack symbols.

{slides:L17-6}

[Slide 6](#slide:L17-6) writes such a move as $(p, a_i, X) \to (q, Y)$: in state $p$, reading $a_i$, with $X$ on top of the stack, go to state $q$ and put $Y$ in place of $X$. The left triple is what the PDA looks at; the right pair is what it does.

### Transitions and Their Labels {slides:L17-7} {#l17-transitions}

A move has to be written down precisely, both as mathematics and on a drawing. [Slide 7](#slide:L17-7) splits it into an input and an output.

- **The input is a triple** (state, input symbol, stack symbol): a state $p$, a symbol $a_i \in \Sigma_\varepsilon$, and a symbol $X \in \Gamma_\varepsilon$. Here $\Sigma_\varepsilon$ means $\Sigma \cup \{\varepsilon\}$ and $\Gamma_\varepsilon$ means $\Gamma \cup \{\varepsilon\}$.
- **The output is a pair** (state, stack string): a state $q$ and a string $Y \in \Gamma^*$, so $Y$ may be several stack symbols or none.

These notes write one transition as $\delta(p, a, X) = (q, \gamma)$, or, since a PDA may have several moves from one triple, as $(q, \gamma) \in \delta(p, a, X)$. The pushed string $\gamma$ is written with its leftmost symbol on top of the stack. On a diagram, the edge from $p$ to $q$ carries the label "$a, X \mid \gamma$": read $a$, pop $X$, push $\gamma$. {{fig:l17-label}} reads one label.

:::diagram l17-label
One PDA edge from $p$ to $q$ labelled $a, X \mid \gamma$: read $a$ from the input, pop $X$ from the stack, push the string $\gamma$, leftmost symbol on top.
:::

:::explain
The edge goes from state $p$ to state $q$. Read its label in three parts: before the comma is the input symbol read, between the comma and the bar is the stack symbol popped, after the bar is the string pushed. The example below the edge, "$0, z_0 \mid 0z_0$", pops $z_0$ and pushes $0z_0$, so $0$ ends on top of $z_0$. Find the part of that label that leaves the stack one symbol taller.
:::

{slides:L17-8}

[Slide 8](#slide:L17-8) explains what the empty string means in each place.

- **$X = \varepsilon$: pushing $Y$ onto the stack.** The move pops nothing, so $Y$ is simply placed on top. For example "$\varepsilon, \varepsilon \mid z_0$" pushes $z_0$ without reading or popping anything.
- **$Y = \varepsilon$: popping $X$ from the stack.** The move pushes nothing back, so $X$ is removed. For example "$1, 0 \mid \varepsilon$" reads a 1 and removes a 0 from the top.

Two more cases follow from these, and the example machine uses both. If $Y = X$, the move pops $X$ and pushes it back: the stack is unchanged ("$c, 0 \mid 0$"). If $Y$ is longer, such as $Y = 0X$, the move pops $X$ and pushes $0X$: one $0$ is added on top of $X$ ("$0, 0 \mid 00$").

### The Picture of a Move {slides:L17-9} {#l17-move-picture}

[Slide 9](#slide:L17-9) draws one move as a before and after picture, redrawn in {{fig:l17-move}}.

:::diagram l17-move
One move of a PDA (L17-9): before, the finite control is in state $p$, the head reads $a_i$ and $X$ is on top of the stack; after, the control is in $q$, the head is on $a_{i+1}$ and $Y$ has replaced $X$.
:::

:::explain
The left half is before the move and the right half after it. Start at the finite control: the state is $p$ on the left and $q$ on the right. Then follow the head: it reads $a_i$ on the left and has moved on to $a_{i+1}$ on the right. Last, look at the blue top cell of the stack: $X$ before, $Y$ after. Find the one part of the machine that the move cannot look at: every stack cell below the top.
:::

The slide draws a small double arrow marked $t$ beside each stack. It shows that the top, and only the top, moves up and down as symbols are pushed and popped.

{slides:L17-10}

[Slide 10](#slide:L17-10) sums up. Each transition:

- **is based on the current input symbol and the top of the stack**, as in the left half of {{fig:l17-move}};
- **optionally pops the top of the stack**, which is the case $X \ne \varepsilon$;
- **optionally pushes new symbols onto the stack**, which is the case $Y \ne \varepsilon$.

The slide adds: **Initially, the stack holds a special symbol $z_0$ that indicates the bottom of the stack.** The **bottom marker** $z_0$ lets a machine notice an empty stack: when $z_0$ is on top, nothing else is left. In the slides' example the stack starts empty and the first move, "$\varepsilon, \varepsilon \mid z_0$", puts $z_0$ there before any input is read. So "initially" means from the first move on, and every machine in this chapter starts that way.

### The Formal Definition {slides:L17-11} {#l17-six-tuple}

The pieces above make a precise definition. The slide writes: **A PDA consist of 6 tuple $(Q, \Sigma, \Gamma, \delta, q_0, F)$**, where:

- $Q$ is the finite set of states;
- $\Sigma$ is the input alphabet;
- $\Gamma$ is the stack alphabet;
- $\delta \subseteq (Q \times (\Sigma \cup \{\varepsilon\}) \times \Gamma_\varepsilon) \times (Q \times \Gamma^*)$ is the **transition relation**;
- $q_0$ is the start state;
- $F \subseteq Q$ is the set of accept states.

$\delta$ is a relation, a set of pairs (input triple, output pair), and not a function. One input triple may be paired with several outputs, which is the nondeterminism of an NFA. Each member $((p, a, X), (q, \gamma))$ of $\delta$ is one edge "$a, X \mid \gamma$" from $p$ to $q$. The 6 tuple has no separate entry for $z_0$: here the machine pushes $z_0$ itself with its first move. Part 15 uses a 7 tuple that lists $z_0$ as a seventh entry, with the same meaning.

## Example: A PDA for 0^n c^2 1^n {slides:L17-12} {#l17-example}

Here is the slides' worked design problem, from [Slide 12](#slide:L17-12). It asks for a PDA for

$$
L = \{0^n c^2 1^n \mid n \ge 1\}
$$

the strings with $n$ zeros, then exactly two $c$s, then $n$ ones, for some $n \ge 1$. For example $0cc1$ and $000cc111$ are in $L$. $00cc1$ is not, because its counts differ, and $0c1$ is not, because it has one $c$.

The plan in words: push one $0$ onto the stack for every input $0$, and check the two $c$s without touching the count. Then pop one $0$ for every input $1$, and accept when the 0s on the stack and the 1s of the input run out together.

This build uses **acceptance by empty stack**. After at least one move, a run accepts if it has read the whole input and reached an empty stack. The state at that point can be any state. On empty input, the PDA takes its first move and pushes $z_0$. It then needs a 0 to proceed, so the run stops with $z_0$ on the stack.

{slides:L17-13..18}

:::steps Building the PDA, slide by slide {#l17-build}
Each step adds the edges that one slide adds. The names are the slides' own: the start state is $S$, and the states after it are $q_0$, $q_1$, $q_3$ and $q_4$.

1. **Put the bottom marker down** ([Slide 13](#slide:L17-13)). An edge $S \to q_0$ labelled "$\varepsilon, \varepsilon \mid z_0$": read nothing, pop nothing, push $z_0$. The stack, empty at the start, now holds $z_0$.
2. **Count the first 0** ([Slide 14](#slide:L17-14)). A loop on $q_0$ labelled "$0, z_0 \mid 0z_0$": with $z_0$ on top, read a $0$, pop $z_0$ and push $0z_0$. One $0$ now sits on $z_0$.
3. **Count every further 0** ([Slide 15](#slide:L17-15)). A second loop on $q_0$, "$0, 0 \mid 00$": with a $0$ on top, read a $0$ and push one more. The two loops differ only in what they find on top.
4. **Read the first c** ([Slide 16](#slide:L17-16)). An edge $q_0 \to q_1$ labelled "$c, 0 \mid 0$": read a $c$, pop the top $0$ and push it back. The stack is unchanged, but the move needs a $0$ on top, so at least one $0$ must have been read.
5. **Read the second c** ([Slide 17](#slide:L17-17)). An edge $q_1 \to q_3$ labelled "$c, 0 \mid 0$", again leaving the stack unchanged. $q_1$ has no other move, so the input must have exactly two $c$s here.
6. **Match the first 1** ([Slide 17](#slide:L17-17)). An edge $q_3 \to q_4$ labelled "$1, 0 \mid \varepsilon$": read a $1$ and pop one $0$.
7. **Match every further 1** ([Slide 18](#slide:L17-18)). A loop on $q_4$ labelled "$1, 0 \mid \varepsilon$": each further $1$ pops one more $0$.
8. **Finish** ([Slide 20](#slide:L17-20)). When the 0s are used up, $z_0$ is on top. The empty stack version adds a loop on $q_4$ labelled "$\varepsilon, z_0 \mid \varepsilon$", which pops $z_0$ and leaves the stack empty.
:::

[Slide 17](#slide:L17-17) draws the state after $q_1$ twice: its left panel calls it $q_2$, and its right panel and every later slide call it $q_3$. It is one state, and these notes use $q_3$; there is no state $q_2$. {{fig:l17-machine}} shows the finished machine of [Slide 20](#slide:L17-20), empty stack version.

:::diagram l17-machine
The PDA for $0^n c^2 1^n$ accepting by empty stack (L17-20, left), with a numbered badge on each edge for the step that adds it.
:::

:::explain
Start at $S$, where the arrow from nowhere enters, and follow the states to the right and down: $S$, $q_0$, $q_1$, $q_3$, $q_4$. Each label reads "input, pop $\mid$ push". The two loops on $q_0$ push, the two $c$ edges leave the stack as it is, and the edges into and around $q_4$ pop. Find the only edge that reads nothing and pops $z_0$: the loop with badge 8 on $q_4$, which empties the stack.
:::

As a 6 tuple, the machine is

$$
(\{S, q_0, q_1, q_3, q_4\},\ \{0, c, 1\},\ \{0, z_0\},\ \delta,\ S,\ \emptyset)
$$

The start state is $S$ here: in the definition $q_0$ names the start state, but this machine calls its second state $q_0$, so its start state is $S$. $F$ is empty because this version accepts by empty stack. $\delta$ has eight members, one per edge:

| Edge | Member of $\delta$ |
| :- | :- |
| $S \to q_0$ | $((S, \varepsilon, \varepsilon), (q_0, z_0))$ |
| loop on $q_0$ | $((q_0, 0, z_0), (q_0, 0z_0))$ |
| loop on $q_0$ | $((q_0, 0, 0), (q_0, 00))$ |
| $q_0 \to q_1$ | $((q_0, c, 0), (q_1, 0))$ |
| $q_1 \to q_3$ | $((q_1, c, 0), (q_3, 0))$ |
| $q_3 \to q_4$ | $((q_3, 1, 0), (q_4, \varepsilon))$ |
| loop on $q_4$ | $((q_4, 1, 0), (q_4, \varepsilon))$ |
| loop on $q_4$ | $((q_4, \varepsilon, z_0), (q_4, \varepsilon))$ |

### Running 000cc111 {slides:L17-13} {pin:l17-machine} {#l17-run}

The slides animate the machine on $000cc111$, one picture per move. To write a run down without pictures we need a snapshot of everything that matters. A **configuration** is a triple $(q, w, \gamma)$: the state $q$, the part $w$ of the input not yet read, and the stack $\gamma$ written top first. One move from configuration $C$ to configuration $C'$ is written $C \vdash C'$. Keep {{fig:l17-machine}} in view: each row of the run uses one of its edges.

**Given.** The machine of {{fig:l17-machine}}; the input $000cc111$; the start configuration $(S, 000cc111, \varepsilon)$: state $S$, nothing read, empty stack.

**Find.** The run of the machine until it stops, and whether it accepts by empty stack.

**Method.** In each configuration, find the edge whose input symbol matches the next unread symbol (or is $\varepsilon$) and whose pop symbol matches the top of the stack; apply it.

Read the first two rows like this. Move 1 uses the edge $S \to q_0$, "$\varepsilon, \varepsilon \mid z_0$": nothing is read, and $z_0$ is pushed on the empty stack. Move 2 uses the loop "$0, z_0 \mid 0z_0$": the first $0$ is read, $z_0$ is popped and $0z_0$ pushed, so the stack is $0z_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_0, 000cc111, z_0)$ | $\varepsilon, \varepsilon \mid z_0$: push $z_0$ |
| 2 | $(q_0, 00cc111, 0z_0)$ | $0, z_0 \mid 0z_0$: first $0$ counted |
| 3 | $(q_0, 0cc111, 00z_0)$ | $0, 0 \mid 00$: second $0$ counted |
| 4 | $(q_0, cc111, 000z_0)$ | $0, 0 \mid 00$: third $0$ counted |
| 5 | $(q_1, c111, 000z_0)$ | $c, 0 \mid 0$: first $c$, stack unchanged |
| 6 | $(q_3, 111, 000z_0)$ | $c, 0 \mid 0$: second $c$, stack unchanged |
| 7 | $(q_4, 11, 00z_0)$ | $1, 0 \mid \varepsilon$: first $1$ pops a $0$ |
| 8 | $(q_4, 1, 0z_0)$ | $1, 0 \mid \varepsilon$: second $1$ pops a $0$ |
| 9 | $(q_4, \varepsilon, z_0)$ | $1, 0 \mid \varepsilon$: third $1$ pops the last $0$ |
| 10 | $(q_4, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$: pop the bottom marker |

So the run is $(S, 000cc111, \varepsilon) \vdash \dots \vdash (q_4, \varepsilon, \varepsilon)$ in 10 moves: the whole input is read and the stack is empty. {{fig:l17-run-stack}} shows the stack after every move, as the slides' animation does.

:::diagram l17-run-stack
The stack of the PDA after each of the 10 moves on 000cc111 (L17-13 to L17-18), with the input symbol read by each move written below its column.
:::

:::explain
Each column is the stack after one move, top at the top, and the symbol under the column is what that move read. Follow the height: it grows by one for each $0$, stays flat across the two $c$s, and shrinks by one for each $1$. The amber column is the last move, which pops $z_0$ and leaves nothing. Find the two columns that are equal to the column before them: they belong to the two $c$ moves.
:::

**Check.** Count the moves by the structure of the machine instead of by rows: 1 move to push $z_0$, 3 pushes for the three 0s, 2 moves for the two $c$s, 3 pops for the three 1s and 1 move to pop $z_0$. That is $1 + 3 + 2 + 3 + 1 = 10$ moves. The stack height also checks out: after move 6 it holds 3 zeros and $z_0$, and 3 pops leave $z_0$ alone.

**Answer.** The PDA **accepts $000cc111$ by empty stack** after 10 moves.

On [Slide 18](#slide:L17-18) the right panel shows the stack as $z_0$ alone while the head still points at the third $1$. By the slides' own pictures, the head points at the next symbol to read, so before the third $1$ is read the stack is still $0z_0$, as in move 8. The panel shows the stack one move early.

:::widget pda-run preset=l17-0nc21n-stack input=000cc111
Step through the ten moves and name the edge of the figure before each one fires; then try 0000cc1111 and watch the stack reach four 0s.
:::

## Acceptance by Empty Stack and by Final State {slides:L17-19} {#l17-acceptance}

An NFA accepts when it ends in an accept state. A PDA has a second thing that can signal "done": its stack. The slides define two ways to accept, and each gives a different machine for the same language.

[Slide 19](#slide:L17-19) defines both.

- **Acceptance by empty stack.** The slide writes: **While reading the entire string, if the stack becomes empty, then the string is accepted, else invalid.** Apply the [rule used in the build](#l17-example): once a run has made a move and read all the input, check its stack.
- **Acceptance by final state.** The slide writes: **While reading the entire string, if the PDA reaches to one of the accept states, then the string is accepted, else invalid.** The PDA accepts $w$ when some run reads all of $w$ and ends in a state of $F$. The stack does not matter.

In both modes the test is made **after the whole input is read**. If the stack empties or the run reaches an accept state with input left, it still has to read the rest. [Slide 10](#slide:L17-10) starts with $z_0$ on the stack. The build and the `pda-run` widget follow [Slide 13](#slide:L17-13), where the first move pushes $z_0$ onto an empty stack.

"Accept" here is said of a PDA and one string. A PDA **recognizes** a language: the set of strings it accepts, in its one acceptance mode. A grammar does neither: it **generates** its language.

### Two Machines for One Language {slides:L17-20} {#l17-two-machines}

[Slide 20](#slide:L17-20) shows the $0^nc^21^n$ PDA both ways. The two machines share every edge up to $q_4$ and differ only in how they finish, as {{fig:l17-endings}} shows.

:::diagram l17-endings
The two endings of the $0^n c^2 1^n$ PDA (L17-20): by empty stack, a loop on $q_4$ that pops $z_0$; by final state, an edge from $q_4$ to the accept state $A$ that leaves $z_0$ in place.
:::

:::explain
Both halves start at $q_4$ with its loop "$1, 0 \mid \varepsilon$". On the left, follow the second loop "$\varepsilon, z_0 \mid \varepsilon$": it pops the bottom marker, and the empty stack accepts. On the right, follow the edge "$\varepsilon, z_0 \mid z_0$" to the double circle $A$: it pops $z_0$ and pushes it back, so the stack keeps $z_0$, and the green accept state accepts. Find the one part of the stack the right half never removes.
:::

- **Empty stack version.** At $q_4$, the move $\delta(q_4, \varepsilon, z_0) = (q_4, \varepsilon)$ pops $z_0$. On $000cc111$ this is move 10 of the run, and the stack is empty after it.
- **Final state version.** The machine adds a state $A$ with $F = \{A\}$, and the move $\delta(q_4, \varepsilon, z_0) = (A, z_0)$. On $000cc111$, move 10 becomes $(q_4, \varepsilon, z_0) \vdash (A, \varepsilon, z_0)$: the input is read and the state is $A$, so it accepts, with $z_0$ still on the stack.

Both moves fire only when $z_0$ is on top, that is, when every pushed $0$ has been popped by a $1$. So both versions accept exactly the strings with as many 1s as 0s, as $L$ requires. They are two machines for one language, and they must never be mixed in one answer: the empty stack machine has no accept state, and the final state machine does not empty its stack.

The same two moves give a general way to turn one kind of machine into the other, for machines that push $z_0$ first and pop it only at the very end. This conversion is an addition to the slides.

:::steps Switching between the two acceptance modes {#l17-convert-steps}
The machine pushes $z_0$ with its first move and touches $z_0$ again only in its finishing moves.

1. **Empty stack to final state.** Add a new state $A$ and make $F = \{A\}$. Replace every finishing move $\delta(q, \varepsilon, z_0) = (q', \varepsilon)$ by $\delta(q, \varepsilon, z_0) = (A, z_0)$.
2. **Final state to empty stack.** Add a new state $E$ and make $F$ empty. From every accept state $f$, add $\delta(f, \varepsilon, \varepsilon) = (E, \varepsilon)$. At $E$, add one popping loop $\delta(E, \varepsilon, X) = (E, \varepsilon)$ for every stack symbol $X$, $z_0$ included, so $E$ can empty any stack.
:::

Step 2 empties the stack only after an accept state is reached, so it accepts exactly when the original machine reached $F$ with the input read. The condition matters: if the original machine could pop $z_0$ in the middle of a run, the new machine could empty its stack too early. The textbooks avoid this by first giving the machine a fresh bottom marker below $z_0$.

:::widget pda-run preset=l17-0nc21n-final input=0cc1
Run the final state version on 0cc1 and watch the last move go to A with z0 still on the stack; then switch the preset to l17-0nc21n-stack and compare the last move.
:::

:::pitfall Mistakes with acceptance
- **Accepting when the stack empties early.** It is tempting to stop as soon as the stack is empty. On $0cc111$ the empty stack machine pops $z_0$ after $0cc1$, but $11$ is still unread and no move reads a $1$ with an empty stack, so $0cc111$ is rejected.
- **Mixing the two modes.** It is tempting to say the final state machine "accepts because the stack is empty". Its stack still holds $z_0$ in state $A$. Name the mode, and check the one condition that mode uses.
- **Forgetting $z_0$ in a pop.** It is tempting to write the 1 loop as "$1, \varepsilon \mid \varepsilon$". That reads a $1$ without popping anything, so the machine would accept $0cc111$ by reading the extra 1s with an unchanged stack.
:::

## Questions on Pushdown Automata {slides:L17-12} {#l17-questions}

These questions trace the slides' machine on rejected strings, design PDAs for new languages, and switch between the two acceptance modes.

:::question Three rejected strings {#l17-q-rejects}
Run the PDA of Slide 20 on each string, in both acceptance modes, and say where each run stops and why the string is rejected.

- **(a)** $00cc1$.
- **(b)** $0c1$.
- **(c)** $0cc111$.
:::

:::solution
**Given.** The PDA of Slide 20: $S \to q_0$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $q_0$ "$0, z_0 \mid 0z_0$" and "$0, 0 \mid 00$"; $q_0 \to q_1$ and $q_1 \to q_3$ on "$c, 0 \mid 0$"; $q_3 \to q_4$ and a loop on $q_4$ on "$1, 0 \mid \varepsilon$". Empty stack version: loop on $q_4$ "$\varepsilon, z_0 \mid \varepsilon$". Final state version: $q_4 \to A$ on "$\varepsilon, z_0 \mid z_0$", $F = \{A\}$. A configuration is $(q, w, \gamma)$, stack top first; the machine has at most one move in each configuration.

**Find.** (a), (b), (c): where each run stops, and the reason for rejection.

**Method.** Apply the one move that fits until no move fits; a run accepts only if it has read all the input and then meets its mode's condition.

**(a) $00cc1$.** Read the first two rows like this. Move 1 pushes $z_0$ without reading. Move 2 reads the first $0$ with $z_0$ on top, using "$0, z_0 \mid 0z_0$".

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_0, 00cc1, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, 0cc1, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_0, cc1, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_1, c1, 00z_0)$ | $c, 0 \mid 0$ |
| 5 | $(q_3, 1, 00z_0)$ | $c, 0 \mid 0$ |
| 6 | $(q_4, \varepsilon, 0z_0)$ | $1, 0 \mid \varepsilon$ |

The input is read, but a $0$ is on top. The loop "$1, 0 \mid \varepsilon$" needs a $1$, and the finishing move needs $z_0$ on top, so no move fits. The run stops in $(q_4, \varepsilon, 0z_0)$: the stack is not empty and the state is not $A$. Rejected in both modes.

**(b) $0c1$.**

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_0, 0c1, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, c1, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, 1, 0z_0)$ | $c, 0 \mid 0$ |

$q_1$ has one move, which reads a $c$. The next symbol is $1$, so no move fits, and the run stops in $(q_1, 1, 0z_0)$ with input unread. Rejected in both modes.

**(c) $0cc111$.**

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(q_0, 0cc111, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, cc111, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, c111, 0z_0)$ | $c, 0 \mid 0$ |
| 4 | $(q_3, 111, 0z_0)$ | $c, 0 \mid 0$ |
| 5 | $(q_4, 11, z_0)$ | $1, 0 \mid \varepsilon$ |
| 6 | $(q_4, 11, \varepsilon)$ in the empty stack version, $(A, 11, z_0)$ in the final state version | the finishing move, the only one that fits with $z_0$ on top |

In both versions $11$ is still unread. With an empty stack no move can fire, and $A$ has no moves at all. The run stops before reading the whole input. Rejected in both modes.

**Check.**

- (a): $00cc1$ has two 0s and one 1, so one $0$ must stay on the stack: the run ends with $0z_0$.
- (b): the language needs exactly two $c$s, and the machine has one edge per $c$; with one $c$ the run cannot reach $q_3$.
- (c): $0cc111$ has one 0 and three 1s, so the 0s run out after the first $1$; two 1s are left with nothing to pop.

**Answer.** (a) **Rejected**: stuck in $(q_4, \varepsilon, 0z_0)$, a $0$ left on the stack. (b) **Rejected**: stuck in $q_1$ reading a $1$. (c) **Rejected**: the stack empties, or $A$ is reached, with $11$ still unread.
:::

:::question A PDA for a^n b^2n {#l17-q-anb2n}
Design a PDA, accepting by empty stack, for $\{a^nb^{2n} \mid n \ge 1\}$. Draw it as a list of edges in the "$a, X \mid \gamma$" form, then trace it on $aabbbb$ and on $aabbb$, and say whether each is accepted.
:::

:::solution
**Given.** The language $\{a^nb^{2n} \mid n \ge 1\}$: $n$ $a$s followed by twice as many $b$s. Acceptance by empty stack; the stack starts empty.

**Find.** A PDA, and its runs on $aabbbb$ and $aabbb$.

**Method.** Push two stack symbols $A$ for every $a$, and pop one $A$ for every $b$; pop $z_0$ when the $A$s run out.

1. **The edges.**
   - $S \to p$: "$\varepsilon, \varepsilon \mid z_0$", push the bottom marker.
   - loop on $p$: "$a, z_0 \mid AAz_0$" and "$a, A \mid AAA$", two $A$s per $a$.
   - $p \to r$: "$b, A \mid \varepsilon$", the first $b$ pops one $A$.
   - loop on $r$: "$b, A \mid \varepsilon$", each further $b$ pops one $A$.
   - loop on $r$: "$\varepsilon, z_0 \mid \varepsilon$", pop $z_0$ when every $A$ is gone.
2. **The run on $aabbbb$.** Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads the first $a$ with $z_0$ on top, pops $z_0$ and pushes $AAz_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, aabbbb, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, abbbb, AAz_0)$ | $a, z_0 \mid AAz_0$ |
| 3 | $(p, bbbb, AAAAz_0)$ | $a, A \mid AAA$: pop one $A$, push three, net two more |
| 4 | $(r, bbb, AAAz_0)$ | $b, A \mid \varepsilon$ |
| 5 | $(r, bb, AAz_0)$ | $b, A \mid \varepsilon$ |
| 6 | $(r, b, Az_0)$ | $b, A \mid \varepsilon$ |
| 7 | $(r, \varepsilon, z_0)$ | $b, A \mid \varepsilon$ |
| 8 | $(r, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$ |

The input is read and the stack is empty: accepted.

3. **The run on $aabbb$.**

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, aabbb, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, abbb, AAz_0)$ | $a, z_0 \mid AAz_0$ |
| 3 | $(p, bbb, AAAAz_0)$ | $a, A \mid AAA$ |
| 4 | $(r, bb, AAAz_0)$ | $b, A \mid \varepsilon$ |
| 5 | $(r, b, AAz_0)$ | $b, A \mid \varepsilon$ |
| 6 | $(r, \varepsilon, Az_0)$ | $b, A \mid \varepsilon$ |

Now an $A$ is on top and no input is left. "$b, A \mid \varepsilon$" needs a $b$, and "$\varepsilon, z_0 \mid \varepsilon$" needs $z_0$ on top. No move fits: rejected.

**Check.** After the $a$s the stack holds $2 \times 2 = 4$ $A$s. $aabbbb$ has 4 $b$s, so $4 - 4 = 0$ $A$s remain and $z_0$ is exposed; $aabbb$ has 3 $b$s, so $4 - 3 = 1$ $A$ remains, which blocks the finishing move.

**Answer.** The PDA of step 1 **accepts $aabbbb$** in 8 moves by empty stack and **rejects $aabbb$**, stuck in $(r, \varepsilon, Az_0)$.
:::

:::question A PDA that must guess: ww^R {#l17-q-wwr}
Design a PDA, accepting by final state, for $\{ww^R \mid w \in \{0, 1\}^*\}$, where $w^R$ is $w$ written backwards. Trace it on $0110$ and explain why it rejects $010$.
:::

:::solution
**Given.** The language $\{ww^R \mid w \in \{0,1\}^*\}$: even-length palindromes such as $0110$, and the empty string. Acceptance by final state.

**Find.** A PDA, an accepting run on $0110$, and the reason $010$ is rejected.

**Method.** Push every symbol of the first half; guess the middle with an $\varepsilon$ move; then pop one matching symbol for each symbol of the second half; accept when $z_0$ is on top again. The machine cannot see where the middle is, so it guesses, as an NFA guesses.

1. **The edges.**
   - $S \to p$: "$\varepsilon, \varepsilon \mid z_0$".
   - loops on $p$: "$0, X \mid 0X$" and "$1, X \mid 1X$" for each $X \in \{z_0, 0, 1\}$: push what is read, whatever is on top.
   - $p \to r$: "$\varepsilon, \varepsilon \mid \varepsilon$", the guess "the middle is here".
   - loops on $r$: "$0, 0 \mid \varepsilon$" and "$1, 1 \mid \varepsilon$": pop a matching symbol.
   - $r \to A$: "$\varepsilon, z_0 \mid z_0$", with $F = \{A\}$.
2. **The accepting run on $0110$.** Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads $0$ and pushes it on $z_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, 0110, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, 110, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(p, 10, 10z_0)$ | $1, 0 \mid 10$ |
| 4 | $(r, 10, 10z_0)$ | guess the middle: $\varepsilon, \varepsilon \mid \varepsilon$ |
| 5 | $(r, 0, 0z_0)$ | $1, 1 \mid \varepsilon$ |
| 6 | $(r, \varepsilon, z_0)$ | $0, 0 \mid \varepsilon$ |
| 7 | $(A, \varepsilon, z_0)$ | $\varepsilon, z_0 \mid z_0$ |

The input is read and the state is $A$: accepted. Other branches guess the middle elsewhere and get stuck, which does not matter, since one accepting run is enough.

3. **Why $010$ is rejected.** A branch that guesses the middle after $k$ symbols pushes $k$ symbols and must then pop exactly $k$ symbols to reach $z_0$ before $A$. So it needs $3 - k = k$ symbols after the guess, that is $2k = 3$. No whole number $k$ satisfies this, so every branch either has input left when it reaches $z_0$ or never reaches $z_0$. No branch accepts.

**Check.** In the run on $0110$ the two popped symbols, $1$ then $0$, are the pushed symbols $0$, $1$ in reverse order: the second half $10$ is the first half $01$ backwards.

**Answer.** The PDA of step 1 **accepts $0110$** by the branch that guesses the middle after two symbols, and **rejects $010$** because a string of odd length cannot be split into $w$ and $w^R$ of equal length.
:::

:::question A PDA for equal numbers of 0s and 1s {#l17-q-equal}
The PDA below accepts by empty stack. Its edges: $S \to p$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $p$: "$0, z_0 \mid 0z_0$", "$0, 0 \mid 00$", "$0, 1 \mid \varepsilon$", "$1, z_0 \mid 1z_0$", "$1, 1 \mid 11$", "$1, 0 \mid \varepsilon$", "$\varepsilon, z_0 \mid \varepsilon$".

- **(a)** Write it as a 6 tuple.
- **(b)** Trace it on $1001$ and on $100$, and say what the stack holds in words.
:::

:::solution
**Given.** The edges listed in the question; states $S$ (start) and $p$; acceptance by empty stack.

**Find.** (a) The 6 tuple. (b) The runs on $1001$ and $100$, and the meaning of the stack.

**Method.** The tuple lists states, input alphabet, stack alphabet, the transition relation, the start state and the accept states; the runs apply the edges whose read and pop symbols fit.

**(a) The 6 tuple.** $(\{S, p\}, \{0, 1\}, \{0, 1, z_0\}, \delta, S, \emptyset)$, with $F$ empty because the machine accepts by empty stack, and $\delta$ the 8 members:

1. $((S, \varepsilon, \varepsilon), (p, z_0))$
2. $((p, 0, z_0), (p, 0z_0))$ and $((p, 0, 0), (p, 00))$
3. $((p, 0, 1), (p, \varepsilon))$
4. $((p, 1, z_0), (p, 1z_0))$ and $((p, 1, 1), (p, 11))$
5. $((p, 1, 0), (p, \varepsilon))$
6. $((p, \varepsilon, z_0), (p, \varepsilon))$

**(b) The runs.** The stack holds the surplus: $k$ copies of $0$ when $k$ more 0s than 1s have been read, $k$ copies of $1$ in the opposite case, and only $z_0$ when the counts are equal. A symbol that differs from the top cancels one surplus symbol.

Run on $1001$. Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads $1$ with $z_0$ on top and pushes $1z_0$: one more 1 than 0s.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, 1001, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, 001, 1z_0)$ | $1, z_0 \mid 1z_0$ |
| 3 | $(p, 01, z_0)$ | $0, 1 \mid \varepsilon$: cancels the 1 |
| 4 | $(p, 1, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 5 | $(p, \varepsilon, z_0)$ | $1, 0 \mid \varepsilon$: cancels the 0 |
| 6 | $(p, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$ |

The input is read and the stack is empty: accepted.

Run on $100$:

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, 100, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, 00, 1z_0)$ | $1, z_0 \mid 1z_0$ |
| 3 | $(p, 0, z_0)$ | $0, 1 \mid \varepsilon$: cancels the 1 |
| 4 | $(p, \varepsilon, 0z_0)$ | $0, z_0 \mid 0z_0$ |

Now a $0$ is on top and no input is left. The only move that reads nothing, "$\varepsilon, z_0 \mid \varepsilon$", needs $z_0$ on top, so the run stops with $0z_0$. One other branch exists: in configuration 3 it pops $z_0$ instead, reaching $(p, 0, \varepsilon)$, and then no move can read the last $0$ from an empty stack. No branch accepts: rejected.

**Check.**

- (a): $\delta$ has one member per edge, and the question lists $1 + 6 + 1 = 8$ edges.
- (b): $1001$ has $2 - 2 = 0$ surplus, matching $z_0$ alone after move 5. $100$ has two 0s and one 1, a surplus of $2 - 1 = 1$, matching the one $0$ above $z_0$ after move 4.

**Answer.** (a) $(\{S, p\}, \{0, 1\}, \{0, 1, z_0\}, \delta, S, \emptyset)$ with the 8 members listed. (b) It **accepts $1001$** in 6 moves and **rejects $100$**, stuck with $0z_0$. The stack holds the surplus of the more frequent symbol, so the language is all strings with equal numbers of 0s and 1s, the empty string included.
:::

:::question Switching acceptance modes {#l17-q-convert}
The PDA for $\{a^nb^{2n} \mid n \ge 1\}$ has the edges $S \to p$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $p$ "$a, z_0 \mid AAz_0$" and "$a, A \mid AAA$"; $p \to r$ and a loop on $r$, both "$b, A \mid \varepsilon$"; and a loop on $r$ "$\varepsilon, z_0 \mid \varepsilon$". It accepts by empty stack.

- **(a)** Convert it into a PDA that accepts the same language by final state, and run the new machine on $ab$.
- **(b)** Convert your answer to (a) back into an empty stack machine with the general recipe (a new state $E$ that empties the stack), and say which move empties the stack on $abb$.
:::

:::solution
**Given.** The empty stack PDA of the question. Its only move that touches $z_0$ after the first is the finishing loop $\delta(r, \varepsilon, z_0) = (r, \varepsilon)$.

**Find.** (a) A final state version and its run on $ab$. (b) An empty stack version built back from (a), and the emptying move on $abb$.

**Method.** Empty stack to final state: replace each finishing pop of $z_0$ by a move to a new accept state that keeps $z_0$. Final state to empty stack: from each accept state, an $\varepsilon$ move to a new state $E$ that pops every stack symbol.

**(a) To final state.**

1. Add the state $F_a$ and set $F = \{F_a\}$.
2. Replace the loop "$\varepsilon, z_0 \mid \varepsilon$" on $r$ by the edge $r \to F_a$ labelled "$\varepsilon, z_0 \mid z_0$".
3. Run on $ab$. Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads $a$ and turns $z_0$ into $AAz_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, ab, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, b, AAz_0)$ | $a, z_0 \mid AAz_0$ |
| 3 | $(r, \varepsilon, Az_0)$ | $b, A \mid \varepsilon$ |

An $A$ is on top with no input left, so the edge to $F_a$, which needs $z_0$ on top, cannot fire. The run stops in $r$, not in $F_a$: rejected, which is right, since $ab$ has one $b$ and needs two.

**(b) Back to empty stack.**

1. Add the state $E$ and make $F$ empty.
2. From the accept state $F_a$ add the edge $F_a \to E$ labelled "$\varepsilon, \varepsilon \mid \varepsilon$".
3. At $E$ add the popping loops "$\varepsilon, z_0 \mid \varepsilon$" and "$\varepsilon, A \mid \varepsilon$", one per stack symbol.
4. On $abb$: after the three moves of (a) with one more $b$, the machine is in $(r, \varepsilon, z_0)$. It moves to $(F_a, \varepsilon, z_0)$, then to $(E, \varepsilon, z_0)$, and the loop "$\varepsilon, z_0 \mid \varepsilon$" at $E$ gives $(E, \varepsilon, \varepsilon)$. That last move empties the stack.

**Check.**

- (a): $ab$ is not in the language, since $1 \ne 2 \times 1$, so the final state machine must not reach $F_a$; it stops in $r$ with $Az_0$.
- (b): $abb$ is in the language, since $2 = 2 \times 1$; the run reaches $F_a$ with the input read, and then $E$ empties the stack, so both versions accept it.

**Answer.** (a) Replace the loop "$\varepsilon, z_0 \mid \varepsilon$" by $r \to F_a$ on "$\varepsilon, z_0 \mid z_0$" with $F = \{F_a\}$; on $ab$ the machine **stops in $r$ with $Az_0$ and rejects**. (b) Add $F_a \to E$ on "$\varepsilon, \varepsilon \mid \varepsilon$" and popping loops at $E$; on $abb$ the stack is emptied by **the loop "$\varepsilon, z_0 \mid \varepsilon$" at $E$**, after the original machine has reached $F_a$.
:::

{slides:L17-12}

:::question A PDA for 0^n 1^n {#l17-q-0n1n}
Design a PDA, accepting by empty stack, for $\{0^n1^n \mid n \ge 1\}$. Trace it on $0011$ and on $0010$, and say whether each is accepted.
:::

:::solution
**Given.** The language $\{0^n1^n \mid n \ge 1\}$: some 0s, then the same number of 1s, at least one of each. Acceptance by empty stack; the stack starts empty.

**Find.** A PDA, and its runs on $0011$ and $0010$.

**Method.** Push one $0$ for every input $0$; pop one $0$ for every input $1$; once the first $1$ is read, never accept another $0$; pop $z_0$ when the 0s run out.

1. **The edges.**
   - $S \to p$: "$\varepsilon, \varepsilon \mid z_0$".
   - loops on $p$: "$0, z_0 \mid 0z_0$" and "$0, 0 \mid 00$".
   - $p \to r$: "$1, 0 \mid \varepsilon$", the first $1$.
   - loop on $r$: "$1, 0 \mid \varepsilon$", each further $1$.
   - loop on $r$: "$\varepsilon, z_0 \mid \varepsilon$", finish.
2. **The run on $0011$.** Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads the first $0$ with $z_0$ on top and pushes $0z_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, 0011, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, 011, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(p, 11, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(r, 1, 0z_0)$ | $1, 0 \mid \varepsilon$ |
| 5 | $(r, \varepsilon, z_0)$ | $1, 0 \mid \varepsilon$ |
| 6 | $(r, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$ |

The input is read and the stack is empty: accepted.

3. **The run on $0010$.**

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, 0010, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, 010, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(p, 10, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(r, 0, 0z_0)$ | $1, 0 \mid \varepsilon$ |

In $r$ every move reads a $1$ or pops $z_0$. The next symbol is $0$ and a $0$ is on top, so no move fits, and the run stops with $0$ unread: rejected. The state $r$ is what remembers that a $1$ has been seen, so a $0$ after a $1$ is refused.

**Check.** $0011$ has $2 - 2 = 0$ zeros left over, matching $z_0$ alone after move 5. $0010$ is not of the form $0^n1^n$ at all, because a $0$ follows a $1$; the machine stops exactly at that $0$.

**Answer.** The PDA of step 1 **accepts $0011$** in 6 moves and **rejects $0010$**, stuck in $r$ at the $0$ that follows a $1$.
:::

:::question A PDA that compares: a^i b^j with i > j {#l17-q-more-a}
Design a PDA, accepting by final state, for $\{a^ib^j \mid i > j \ge 0\}$: some $a$s followed by strictly fewer $b$s. Trace it on $aab$ and on $aabb$.
:::

:::solution
**Given.** The language $\{a^ib^j \mid i > j \ge 0\}$; for example $a$, $aab$ and $aaab$ are in it, while $ab$, $aabb$ and $b$ are not. Acceptance by final state.

**Find.** A PDA, and its runs on $aab$ and $aabb$.

**Method.** Push one $A$ per $a$ and pop one $A$ per $b$. After the input, at least one $A$ is left exactly when $i > j$, so move to the accept state only when an $A$ is on top.

1. **The edges.**
   - $S \to p$: "$\varepsilon, \varepsilon \mid z_0$".
   - loops on $p$: "$a, z_0 \mid Az_0$" and "$a, A \mid AA$".
   - $p \to r$ and a loop on $r$: "$b, A \mid \varepsilon$".
   - $p \to F_a$ and $r \to F_a$: "$\varepsilon, A \mid A$", with $F = \{F_a\}$. The move looks at an $A$ and puts it back.
2. **The run on $aab$.** Read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads $a$ with $z_0$ on top and pushes $Az_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, aab, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, ab, Az_0)$ | $a, z_0 \mid Az_0$ |
| 3 | $(p, b, AAz_0)$ | $a, A \mid AA$ |
| 4 | $(r, \varepsilon, Az_0)$ | $b, A \mid \varepsilon$ |
| 5 | $(F_a, \varepsilon, Az_0)$ | $\varepsilon, A \mid A$: an $A$ is left |

The input is read and the state is $F_a$: accepted.

3. **The run on $aabb$.** Moves 1 to 4 are the same with one more $b$ unread, ending in $(r, b, Az_0)$. Move 5 is "$b, A \mid \varepsilon$", giving $(r, \varepsilon, z_0)$. Now $z_0$ is on top: "$\varepsilon, A \mid A$" needs an $A$, so it cannot fire, and $r$ has no other move. The run stops in $r$. A branch could also take "$\varepsilon, A \mid A$" earlier, from $(r, b, Az_0)$ to $(F_a, b, Az_0)$, but $F_a$ has no moves and the last $b$ is unread. No branch accepts: rejected.

**Check.** For $aab$, $i - j = 2 - 1 = 1 > 0$, one $A$ left, so the move to $F_a$ fires. For $aabb$, $i - j = 2 - 2 = 0$, no $A$ left after all input, so it cannot.

**Answer.** The PDA of step 1 **accepts $aab$** in 5 moves and **rejects $aabb$**: with equal counts the stack shows only $z_0$ at the end, and the accept state can be entered only above an $A$.
:::

{{fig:l17-mystery}} draws a PDA without saying what it is for; the next question asks for its language.

:::diagram l17-mystery
A PDA accepting by final state, with states S, p, q, r and the accept state A.
:::

:::explain
Start at $S$ and follow the states to the right: $S$, $p$, $q$, $r$, then the double circle $A$. Each edge label reads "input, pop $\mid$ push". Look at what each state does to the stack: one state only pushes, one leaves the stack unchanged, one only pops. Find the edge into $A$ and the stack symbol it needs on top.
:::

:::question What language does this PDA accept {#l17-q-mystery}
The PDA of {{fig:l17-mystery}} has the edges $S \to p$ on "$\varepsilon, \varepsilon \mid z_0$"; loops on $p$ "$a, z_0 \mid Xz_0$" and "$a, X \mid XX$"; $p \to q$ on "$\varepsilon, X \mid X$"; a loop on $q$ "$b, X \mid X$"; $q \to r$ on "$c, X \mid \varepsilon$"; a loop on $r$ "$c, X \mid \varepsilon$"; and $r \to A$ on "$\varepsilon, z_0 \mid z_0$", with $F = \{A\}$.

- **(a)** Describe the language it accepts by final state, and explain why.
- **(b)** Run it on $aabcc$ and on $aabc$.
:::

:::solution
**Given.** The edges of the question, acceptance by final state with $F = \{A\}$, and the stack starting empty.

**Find.** (a) The language. (b) The runs on $aabcc$ and $aabc$.

**Method.** Follow what each state reads and does to the stack, then ask which condition the edge into $A$ checks.

**(a) The language.**

1. **State $p$** reads $a$s and pushes one $X$ per $a$. It must read at least one $a$, because the only way out, "$\varepsilon, X \mid X$", needs an $X$ on top.
2. **State $q$** reads any number of $b$s, none included, and leaves the stack as it is: "$b, X \mid X$" pops $X$ and pushes it back.
3. **State $r$** is entered by the first $c$ and pops one $X$ per $c$.
4. **The edge to $A$** needs $z_0$ on top, so every $X$ is gone: the number of $c$s equals the number of $a$s. It must also happen with the input read, so nothing follows the $c$s.

So the language is $\{a^nb^mc^n \mid n \ge 1, m \ge 0\}$: $n$ $a$s, any number of $b$s, then $n$ $c$s.

**(b) The runs.** On $aabcc$, read the first two rows like this. Move 1 pushes $z_0$. Move 2 reads the first $a$ and pushes $Xz_0$.

| Move | Configuration after the move | Why |
| :- | :- | :- |
| 1 | $(p, aabcc, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(p, abcc, Xz_0)$ | $a, z_0 \mid Xz_0$ |
| 3 | $(p, bcc, XXz_0)$ | $a, X \mid XX$ |
| 4 | $(q, bcc, XXz_0)$ | $\varepsilon, X \mid X$ |
| 5 | $(q, cc, XXz_0)$ | $b, X \mid X$ |
| 6 | $(r, c, Xz_0)$ | $c, X \mid \varepsilon$ |
| 7 | $(r, \varepsilon, z_0)$ | $c, X \mid \varepsilon$ |
| 8 | $(A, \varepsilon, z_0)$ | $\varepsilon, z_0 \mid z_0$ |

Accepted. On $aabc$, moves 1 to 6 are the same with input $aabc$, ending in $(r, \varepsilon, Xz_0)$ after the only $c$. An $X$ is on top, so the edge to $A$ cannot fire, and "$c, X \mid \varepsilon$" needs a $c$. The run stops in $r$: rejected.

**Check.** $aabcc$ has 2 $a$s and 2 $c$s, so $2 - 2 = 0$ $X$s are left, exposing $z_0$. $aabc$ has 2 $a$s and 1 $c$, so $2 - 1 = 1$ $X$ is left.

**Answer.** (a) The PDA accepts **$\{a^nb^mc^n \mid n \ge 1, m \ge 0\}$**: the $b$s are free and the $c$s must match the $a$s. (b) It **accepts $aabcc$** in 8 moves and **rejects $aabc$**, stuck in $r$ with one $X$ left.
:::

## Practice sheet problems {slides:none} {#l17-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Match the outside zero blocks {#l17-q-t8-1a}
From Tutorial 8, Question 1a. $\{0^n1^m0^n\mid m,n\ge1\}$. Design a PDA. You may accept by final state or empty stack.
:::

:::solution
**Given.** $\{0^n1^m0^n\mid m,n\ge1\}$.

**Find.** Design a PDA. You may accept by final state or empty stack.

**Method.** Push for the first zeros, skip the middle ones, and pop for the last zeros.

The move out of $s$ requires the first zero. The first 1 shifts to $r$, so the middle block is also nonempty. The first trailing 0 enters $t$. At that point no more 1 is possible. With the input exhausted you reach $f$ just when the last zero has removed the final $X$. Any target word follows these phases because its two positive zero counts match.

Start in $s$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $s$ | $0$ | $Z$ | $p$ | $XZ$ |
| $p$ | $0$ | $X$ | $p$ | $XX$ |
| $p$ | $1$ | $X$ | $r$ | $X$ |
| $r$ | $1$ | $X$ | $r$ | $X$ |
| $r$ | $0$ | $X$ | $t$ | $\varepsilon$ |
| $t$ | $0$ | $X$ | $t$ | $\varepsilon$ |
| $t$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |

Start in $s$ with $010$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $p$, $10$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $010$ | $Z$ | Start | Initial configuration |
| $p$ | $10$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $0$ | $XZ$ | $1, X / X$ | Read next symbol, stack held |
| $t$ | $\varepsilon$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $s$ with $0010$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $p$, $010$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $0010$ | $Z$ | Start | Initial configuration |
| $p$ | $010$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $p$ | $10$ | $XXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $r$ | $0$ | $XXZ$ | $1, X / X$ | Read next symbol, stack held |
| $t$ | $\varepsilon$ | $XZ$ | $0, X / \varepsilon$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance.

**Check.** Counting the exterior runs gives $(1,1)$ for $010$ and $(2,1)$ for $0010$. The latter leaves one $X$ after the match.

**Answer.** Use the displayed PDA with final state $f$.
:::

:::question Match two nested pairs of blocks {#l17-q-t8-1b}
From Tutorial 8, Question 1b. $\{0^n1^m0^m1^n\mid m,n\ge1\}$. Design a PDA. You may accept by final state or empty stack.
:::

:::solution
**Given.** $\{0^n1^m0^m1^n\mid m,n\ge1\}$.

**Find.** Design a PDA. You may accept by final state or empty stack.

**Method.** Place middle-block markers above the exterior markers so the middle counts are checked first.

$p$ records the first zero run in $X$ symbols. Starting the second block puts a $Y$ above them. The third block pops $Y$ symbols and has to finish exactly when $X$ becomes exposed. Then the fourth block pops $X$ symbols. The state changes require one symbol from each run. Full input and final state force both matches, and the stated positive counts permit each phase.

Start in $s$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $s$ | $0$ | $Z$ | $p$ | $XZ$ |
| $p$ | $0$ | $X$ | $p$ | $XX$ |
| $p$ | $1$ | $X$ | $r$ | $YX$ |
| $r$ | $1$ | $Y$ | $r$ | $YY$ |
| $r$ | $0$ | $Y$ | $t$ | $\varepsilon$ |
| $t$ | $0$ | $Y$ | $t$ | $\varepsilon$ |
| $t$ | $1$ | $X$ | $u$ | $\varepsilon$ |
| $u$ | $1$ | $X$ | $u$ | $\varepsilon$ |
| $u$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |

Start in $s$ with $0101$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $p$, $101$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $0101$ | $Z$ | Start | Initial configuration |
| $p$ | $101$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $01$ | $YXZ$ | $1, X / YX$ | Read next symbol, with stack change |
| $t$ | $1$ | $XZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $u$ | $\varepsilon$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $s$ with $01101$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $p$, $1101$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $01101$ | $Z$ | Start | Initial configuration |
| $p$ | $1101$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $101$ | $YXZ$ | $1, X / YX$ | Read next symbol, with stack change |
| $r$ | $01$ | $YYXZ$ | $1, Y / YY$ | Read next symbol, with stack change |
| $t$ | $1$ | $YXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance.

**Check.** $0101$ has one symbol in each run. The rejected word $01101$ has two middle ones and one middle zero. At the next 1 it still exposes a $Y$.

**Answer.** Use the displayed PDA with final state $f$.
:::

:::question Track twice the zero count {#l17-q-t8-1c}
From Tutorial 8, Question 1c. All binary words with twice as many 1s as 0s. Design a PDA. You may accept by final state or empty stack.
:::

:::solution
**Given.** All binary words with twice as many 1s as 0s.

**Find.** Design a PDA. You may accept by final state or empty stack.

**Method.** Treat the symbol on the smaller side of the required ratio as worth two units.

Use the leftmost stack symbol as top. Represent balance $2\#_0-\#_1$ by copies of $X$ if positive or $Y$ if negative, above the bottom symbol $Z$. Adding one balance unit pops $Y$ if present and pushes $X$ otherwise. Subtracting one unit pops $X$ if present and pushes $Y$ otherwise. State $u$ applies the second positive unit without reading input. State $r$ reads the resulting top without consuming input and transfers to $q_+$, $q_-$ or $q_0$ according to the sign. Therefore after each complete input move and its bookkeeping, the stack represents the signed count. This invariant follows by induction on the number of processed symbols.

Start in $q_0$ with $Z$ on the stack. The final states are $q_0$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $0$ | $Z$ | $u$ | $XZ$ |
| $q_0$ | $1$ | $Z$ | $r$ | $YZ$ |
| $u$ | $\varepsilon$ | $Z$ | $r$ | $XZ$ |
| $r$ | $\varepsilon$ | $Z$ | $q_0$ | $Z$ |
| $q_+$ | $0$ | $X$ | $u$ | $XX$ |
| $q_+$ | $1$ | $X$ | $r$ | $\varepsilon$ |
| $u$ | $\varepsilon$ | $X$ | $r$ | $XX$ |
| $r$ | $\varepsilon$ | $X$ | $q_+$ | $X$ |
| $q_-$ | $0$ | $Y$ | $u$ | $\varepsilon$ |
| $q_-$ | $1$ | $Y$ | $r$ | $YY$ |
| $u$ | $\varepsilon$ | $Y$ | $r$ | $\varepsilon$ |
| $r$ | $\varepsilon$ | $Y$ | $q_-$ | $Y$ |

Start in $q_0$ with $101$ unread and $Z$ on the stack. After the first move $1, Z / YZ$, the state is $r$, $01$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $101$ | $Z$ | Start | Initial configuration |
| $r$ | $01$ | $YZ$ | $1, Z / YZ$ | Read next symbol, with stack change |
| $q_-$ | $01$ | $YZ$ | $\varepsilon, Y / Y$ | Empty move, stack held |
| $u$ | $1$ | $Z$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $r$ | $1$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_+$ | $1$ | $XZ$ | $\varepsilon, X / X$ | Empty move, stack held |
| $r$ | $\varepsilon$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $q_0$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $q_0$ with $10$ unread and $Z$ on the stack. After the first move $1, Z / YZ$, the state is $r$, $0$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $10$ | $Z$ | Start | Initial configuration |
| $r$ | $0$ | $YZ$ | $1, Z / YZ$ | Read next symbol, with stack change |
| $q_-$ | $0$ | $YZ$ | $\varepsilon, Y / Y$ | Empty move, stack held |
| $u$ | $\varepsilon$ | $Z$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $r$ | $\varepsilon$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_+$ | $\varepsilon$ | $XZ$ | $\varepsilon, X / X$ | Empty move, stack held |

This branch stops without satisfying acceptance.

**Check.** In $101$ there are two occurrences of $1$ and one of $0$. In $10$ each occurs once, giving balance $2-1=1$.

**Answer.** The displayed PDA accepts in state $q_0$, which represents a zero balance after input.
:::

:::question Choose which two blocks to match {#l17-q-t8-2a}
From Tutorial 8, Question 2a. $\{a^ib^jc^k\mid i=j\text{ or }j=k\}$ with nonnegative exponents. Design a PDA for the language.
:::

:::solution
**Given.** $\{a^ib^jc^k\mid i=j\text{ or }j=k\}$ with nonnegative exponents.

**Find.** Design a PDA for the language.

**Method.** Use an empty-input choice to select which equality to test.

On the $p$ branch, push for $a$ and pop for $b$, then allow any number of $c$ once $Z$ is exposed. On the $r$ branch, skip $a$, push for $b$, then pop for $c$. A branch may close at $Z$ when its matched counts have both finished, including zero matches. Reading a letter out of order or making an unmatched pop has no valid move. Each target word can choose the branch for an equality it satisfies.

Start in $s$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $s$ | $\varepsilon$ | $Z$ | $p$ | $Z$ |
| $s$ | $\varepsilon$ | $Z$ | $r$ | $Z$ |
| $p$ | $a$ | $Z$ | $p$ | $XZ$ |
| $r$ | $a$ | $Z$ | $r$ | $Z$ |
| $r$ | $b$ | $Z$ | $u$ | $XZ$ |
| $p$ | $a$ | $X$ | $p$ | $XX$ |
| $u$ | $b$ | $X$ | $u$ | $XX$ |
| $p$ | $b$ | $X$ | $q$ | $\varepsilon$ |
| $q$ | $b$ | $X$ | $q$ | $\varepsilon$ |
| $p$ | $c$ | $Z$ | $t$ | $Z$ |
| $q$ | $c$ | $Z$ | $t$ | $Z$ |
| $t$ | $c$ | $Z$ | $t$ | $Z$ |
| $u$ | $c$ | $X$ | $v$ | $\varepsilon$ |
| $v$ | $c$ | $X$ | $v$ | $\varepsilon$ |
| $p$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |
| $q$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |
| $r$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |
| $t$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |
| $v$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |

Start in $s$ with $abbcc$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / Z$, the state is $r$, $abbcc$ remains, and the stack is $Z$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $abbcc$ | $Z$ | Start | Initial configuration |
| $r$ | $abbcc$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |
| $r$ | $bbcc$ | $Z$ | $a, Z / Z$ | Read next symbol, stack held |
| $u$ | $bcc$ | $XZ$ | $b, Z / XZ$ | Read next symbol, with stack change |
| $u$ | $cc$ | $XXZ$ | $b, X / XX$ | Read next symbol, with stack change |
| $v$ | $c$ | $XZ$ | $c, X / \varepsilon$ | Read next symbol, with stack change |
| $v$ | $\varepsilon$ | $Z$ | $c, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $s$ with $abbc$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / Z$, the state is $r$, $abbc$ remains, and the stack is $Z$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $abbc$ | $Z$ | Start | Initial configuration |
| $r$ | $abbc$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |
| $r$ | $bbc$ | $Z$ | $a, Z / Z$ | Read next symbol, stack held |
| $u$ | $bc$ | $XZ$ | $b, Z / XZ$ | Read next symbol, with stack change |
| $u$ | $c$ | $XXZ$ | $b, X / XX$ | Read next symbol, with stack change |
| $v$ | $\varepsilon$ | $XZ$ | $c, X / \varepsilon$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance. On $abbc$, the $p$ branch goes to $p$ on $a$, then $q$ on the first $b$ with stack $Z$. It cannot consume the second $b$. On the $r$ branch, two pushes for $bb$ leave $XXZ$, and the $c$ leaves $XZ$, blocking acceptance.

**Check.** $abbcc$ has counts $(1,2,2)$, so exactly the second equality holds. $abbc$ has $(1,2,1)$, which fails both.

**Answer.** The displayed nondeterministic PDA accepts by final state.
:::

:::question Track twice the one count {#l17-q-t8-2b}
From Tutorial 8, Question 2b. All binary words with twice as many 0s as 1s. Design a PDA for the language.
:::

:::solution
**Given.** All binary words with twice as many 0s as 1s.

**Find.** Design a PDA for the language.

**Method.** Treat the symbol on the smaller side of the required ratio as worth two units.

Use the leftmost stack symbol as top. Represent balance $2\#_1-\#_0$ by copies of $X$ if positive or $Y$ if negative, above the bottom symbol $Z$. Adding one balance unit pops $Y$ if present and pushes $X$ otherwise. Subtracting one unit pops $X$ if present and pushes $Y$ otherwise. State $u$ applies the second positive unit without reading input. State $r$ reads the resulting top without consuming input and transfers to $q_+$, $q_-$ or $q_0$ according to the sign. Therefore after each complete input move and its bookkeeping, the stack represents the signed count. This invariant follows by induction on the number of processed symbols.

Start in $q_0$ with $Z$ on the stack. The final states are $q_0$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $1$ | $Z$ | $u$ | $XZ$ |
| $q_0$ | $0$ | $Z$ | $r$ | $YZ$ |
| $u$ | $\varepsilon$ | $Z$ | $r$ | $XZ$ |
| $r$ | $\varepsilon$ | $Z$ | $q_0$ | $Z$ |
| $q_+$ | $1$ | $X$ | $u$ | $XX$ |
| $q_+$ | $0$ | $X$ | $r$ | $\varepsilon$ |
| $u$ | $\varepsilon$ | $X$ | $r$ | $XX$ |
| $r$ | $\varepsilon$ | $X$ | $q_+$ | $X$ |
| $q_-$ | $1$ | $Y$ | $u$ | $\varepsilon$ |
| $q_-$ | $0$ | $Y$ | $r$ | $YY$ |
| $u$ | $\varepsilon$ | $Y$ | $r$ | $\varepsilon$ |
| $r$ | $\varepsilon$ | $Y$ | $q_-$ | $Y$ |

Start in $q_0$ with $010$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $r$, $10$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $010$ | $Z$ | Start | Initial configuration |
| $r$ | $10$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $q_-$ | $10$ | $YZ$ | $\varepsilon, Y / Y$ | Empty move, stack held |
| $u$ | $0$ | $Z$ | $1, Y / \varepsilon$ | Read next symbol, with stack change |
| $r$ | $0$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_+$ | $0$ | $XZ$ | $\varepsilon, X / X$ | Empty move, stack held |
| $r$ | $\varepsilon$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $q_0$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $q_0$ with $01$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $r$, $1$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $01$ | $Z$ | Start | Initial configuration |
| $r$ | $1$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $q_-$ | $1$ | $YZ$ | $\varepsilon, Y / Y$ | Empty move, stack held |
| $u$ | $\varepsilon$ | $Z$ | $1, Y / \varepsilon$ | Read next symbol, with stack change |
| $r$ | $\varepsilon$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_+$ | $\varepsilon$ | $XZ$ | $\varepsilon, X / X$ | Empty move, stack held |

This branch stops without satisfying acceptance.

**Check.** In $010$ there are two occurrences of $0$ and one of $1$. In $01$ each occurs once, giving balance $2-1=1$.

**Answer.** The displayed PDA accepts in state $q_0$, which represents a zero balance after input.
:::

:::question Add the empty word to an empty-stack PDA {#l17-q-t8-3}
From Tutorial 8, Question 3. $P$ accepts $L=N(P)$ by empty stack, and $\varepsilon\notin L$. Describe how to modify $P$ to accept $L\cup\{\varepsilon\}$ by empty stack.
:::

:::solution
**Given.** $P$ accepts $L=N(P)$ by empty stack, and $\varepsilon\notin L$.

**Find.** Describe how to modify $P$ to accept $L\cup\{\varepsilon\}$ by empty stack.

**Method.** Use a separate initial choice to empty a fresh stack or install the old starting stack.

Write $Z_0$ for the initial stack symbol of $P$, $q_0$ for its start, and $Z$ for a new symbol absent from $P$. Use new start $s$ and initial stack $Z$. Keep every transition of $P$. The complete set of new transitions is below. The old states have no transitions into the new start or finish.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $s$ | $\varepsilon$ | $Z$ | $t$ | $\varepsilon$ |
| $s$ | $\varepsilon$ | $Z$ | $q_0$ | $Z_0$ |

1. On $\varepsilon$, $(s,\varepsilon,Z)\vdash(t,\varepsilon,\varepsilon)$ accepts.
2. On an arbitrary nonempty $w$, the first choice yields $(t,w,\varepsilon)$. It stops with unread input. The other choice yields $(q_0,w,Z_0)$, so the rest is exactly a run of $P$.
3. For example, take $P$ with the lone transition $q_0\xrightarrow{a,Z_0/\varepsilon}q_0$. The simulation choice on $a$ leads from $(s,a,Z)$ to $(q_0,a,Z_0)$ to $(q_0,\varepsilon,\varepsilon)$. On $aa$, it instead stops at $(q_0,a,\varepsilon)$, and the first choice also leaves unread input.

**Check.** Classify every accepting run by its first transition. An accepting run through $t$ has empty input. A run through $q_0$ is exactly an old accepting computation with an initial setup step.

**Answer.** Use the displayed two new moves. Empty-stack acceptance gives $L\cup\{\varepsilon\}$.
:::

:::question Trace the given PDA on 0110 {#l17-q-t8-4a}
From Tutorial 8, Question 4a. Give an execution trace showing that $0110$ is in $L(P)$ for the following PDA.

$P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
:::

:::solution
**Given.** $P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |

**Find.** Give an execution trace showing that $0110$ is accepted by final state.

**Method.** Start with $Z$ and replace the leftmost stack symbol according to the applicable row.

Start in $q_0$ with $0110$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / XZ$, the state is $q_1$, $0110$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $0110$ | $Z$ | Start | Initial configuration |
| $q_1$ | $0110$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_1$ | $110$ | $YXZ$ | $0, X / YX$ | Read next symbol, with stack change |
| $q_2$ | $10$ | $YXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $0$ | $YXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $\varepsilon$ | $XZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $Z$ | $\varepsilon, X / \varepsilon$ | Empty move, with stack change |
| $q_3$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

**Check.** Count the $Y$ markers independently. The leading zeros create one marker and the last zero removes it. The input ones leave that count unchanged. Cleanup removes $X$ and exposes $Z$, enabling the final move.

**Answer.** **Accepted.** The final configuration is $(q_3,\varepsilon,Z)$.
:::

:::question Trace the given PDA on 00100 {#l17-q-t8-4b}
From Tutorial 8, Question 4b. Give an execution trace showing that $00100$ is in $L(P)$ for the following PDA.

$P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
:::

:::solution
**Given.** $P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |

**Find.** Give an execution trace showing that $00100$ is accepted by final state.

**Method.** Start with $Z$ and replace the leftmost stack symbol according to the applicable row.

Start in $q_0$ with $00100$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / XZ$, the state is $q_1$, $00100$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $00100$ | $Z$ | Start | Initial configuration |
| $q_1$ | $00100$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_1$ | $0100$ | $YXZ$ | $0, X / YX$ | Read next symbol, with stack change |
| $q_1$ | $100$ | $YYXZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $q_2$ | $00$ | $YYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $0$ | $YXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $XZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $Z$ | $\varepsilon, X / \varepsilon$ | Empty move, with stack change |
| $q_3$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

**Check.** Count the $Y$ markers independently. The leading zeros create two markers and the last two zeros remove them. The input ones leave that count unchanged. Cleanup removes $X$ and exposes $Z$, enabling the final move.

**Answer.** **Accepted.** The final configuration is $(q_3,\varepsilon,Z)$.
:::

:::question Stack contents at the final input read {#l17-q-t8-4c}
From Tutorial 8, Question 4c. Give the stack contents after the following PDA has read $0^31^50^3$ from its input.

$P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
:::

:::solution
**Given.** $P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ | The input is $0^31^50^3$.

**Find.** Give the stack contents after the PDA has read this input.

**Method.** Hold the stack top on the left. Stop separately at the last input-consuming step and after empty-input cleanup.

Start in $q_0$ with $00011111000$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / XZ$, the state is $q_1$, $00011111000$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $00011111000$ | $Z$ | Start | Initial configuration |
| $q_1$ | $00011111000$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_1$ | $0011111000$ | $YXZ$ | $0, X / YX$ | Read next symbol, with stack change |
| $q_1$ | $011111000$ | $YYXZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $q_1$ | $11111000$ | $YYYXZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $q_2$ | $1111000$ | $YYYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $111000$ | $YYYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $11000$ | $YYYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $1000$ | $YYYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $000$ | $YYYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $00$ | $YYXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $0$ | $YXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $XZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $Z$ | $\varepsilon, X / \varepsilon$ | Empty move, with stack change |
| $q_3$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts. The last zero has just removed the last $Y$, leaving $XZ$. The next step pops $X$ without reading input and the final step leaves $Z$ untouched.

**Check.** The three leading zeros create three $Y$ symbols. Five ones preserve them. Exactly three zero pops remove them, so the untouched suffix $XZ$ is exposed at the last read.

**Answer.** Immediately after the last input symbol the stack is $XZ$. After the empty-input cleanup it is $Z$.
:::

:::question Describe the language of the given PDA {#l17-q-t8-4d}
From Tutorial 8, Question 4d. Informally describe $L(P)$ for the following PDA.

$P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
:::

:::solution
**Given.** $P=(\{q_0,q_1,q_2,q_3\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_3\})$ with the following transition rules. The table lists precisely the moves of $\delta$.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $\varepsilon$ | $Z$ | $q_1$ | $XZ$ |
| $q_1$ | $0$ | $X$ | $q_1$ | $YX$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $1$ | $Y$ | $q_2$ | $Y$ |
| $q_2$ | $0$ | $Y$ | $q_2$ | $\varepsilon$ |
| $q_2$ | $\varepsilon$ | $X$ | $q_2$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |
| $q_2$ | $\varepsilon$ | $Z$ | $q_3$ | $Z$ |

**Find.** Informally describe $L(P)$.

**Method.** Trace when the $Y$ markers can grow, stay fixed, and shrink.

1. The initial move pushes $X$ above $Z$. In $q_1$, each leading 0 adds one $Y$. At least one 0 is needed before the first 1, which requires $Y$ and moves to $q_2$. The $q_1$ move on top $Z$ is unreachable because $X$ stays on the stack throughout that phase.
2. In $q_2$ with top $Y$, a 1 leaves the stack unchanged and a 0 pops one $Y$. Thus ones can appear between the later zeros. The zero that removes the last $Y$ must be the last input letter, since the only moves afterwards are the two empty-input cleanup moves.
3. Conversely, if the entry to $q_2$ follows $n>0$ zeros and the first 1, each of the next $n$ zeros has a marker to remove. Any intervening ones arrive before the last pop, so they are allowed. The machine can then move to $q_3$.

Start in $q_0$ with $001010$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / XZ$, the state is $q_1$, $001010$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $001010$ | $Z$ | Start | Initial configuration |
| $q_1$ | $001010$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_1$ | $01010$ | $YXZ$ | $0, X / YX$ | Read next symbol, with stack change |
| $q_1$ | $1010$ | $YYXZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $q_2$ | $010$ | $YYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $10$ | $YXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $0$ | $YXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $\varepsilon$ | $XZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $Z$ | $\varepsilon, X / \varepsilon$ | Empty move, with stack change |
| $q_3$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $q_0$ with $00101$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / XZ$, the state is $q_1$, $00101$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $00101$ | $Z$ | Start | Initial configuration |
| $q_1$ | $00101$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q_1$ | $0101$ | $YXZ$ | $0, X / YX$ | Read next symbol, with stack change |
| $q_1$ | $101$ | $YYXZ$ | $0, Y / YY$ | Read next symbol, with stack change |
| $q_2$ | $01$ | $YYXZ$ | $1, Y / Y$ | Read next symbol, stack held |
| $q_2$ | $1$ | $YXZ$ | $0, Y / \varepsilon$ | Read next symbol, with stack change |
| $q_2$ | $\varepsilon$ | $YXZ$ | $1, Y / Y$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**Check.** The accepted example has leading count 2 and two later zeros, the last at the end. The rejected example has one later zero, so one marker survives.

**Answer.** The language is $\{0^n1u0\mid n\ge1,\ u\in\{0,1\}^*,\ \#_0(u)=n-1\}$.
:::

:::question A stack for brace prefixes {#l17-q-cp-11}
From Practice Questions on CFG/PDA, Question 11. The alphabet is $\{\texttt{\{},\texttt{\}}\}$. No prefix may have more closing than opening braces. The example `{{}{}}` is legal and `{}}{` is illegal. Describe a PDA for these strings.
:::

:::solution
**Given.** The alphabet is $\{\texttt{\{},\texttt{\}}\}$. No prefix may have more closing than opening braces. The example `{{}{}}` is legal and `{}}{` is illegal.

**Find.** Describe a PDA for these strings.

**Method.** Remember the excess of opening braces on the stack.

1. The prefix condition as printed permits unmatched opening braces at the end. The term “balanced” can also require the final counts to match. For the printed condition, start in the sole final state $q$ with bottom symbol $Z$. The left end of the stack is its top. 2. Push $X$ on an opening brace and pop $X$ on a closing brace. Closing on $Z$ blocks. For the usual balanced-brace variant, add the empty-input row from $q$ popping $Z$ and use empty-stack acceptance.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $\{$ | $Z$ | $q$ | $XZ$ |
| $q$ | $\{$ | $X$ | $q$ | $XX$ |
| $q$ | $\}$ | $X$ | $q$ | $\varepsilon$ |

Start in $q$ with $\{\{\}\{\}\}$ unread and $Z$ on the stack. After the first move $\{, Z / XZ$, the state is $q$, $\{\}\{\}\}$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $\{\{\}\{\}\}$ | $Z$ | Start | Initial configuration |
| $q$ | $\{\}\{\}\}$ | $XZ$ | $\{, Z / XZ$ | Read next symbol, with stack change |
| $q$ | $\}\{\}\}$ | $XXZ$ | $\{, X / XX$ | Read next symbol, with stack change |
| $q$ | $\{\}\}$ | $XZ$ | $\}, X / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $\}\}$ | $XXZ$ | $\{, X / XX$ | Read next symbol, with stack change |
| $q$ | $\}$ | $XZ$ | $\}, X / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $\varepsilon$ | $Z$ | $\}, X / \varepsilon$ | Read next symbol, with stack change |

The run accepts.

Start in $q$ with $\{\}\}\{$ unread and $Z$ on the stack. After the first move $\{, Z / XZ$, the state is $q$, $\}\}\{$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $\{\}\}\{$ | $Z$ | Start | Initial configuration |
| $q$ | $\}\}\{$ | $XZ$ | $\{, Z / XZ$ | Read next symbol, with stack change |
| $q$ | $\}\{$ | $Z$ | $\}, X / \varepsilon$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance.

For the balanced variant the same accepting trace takes one additional move, $(q,\varepsilon,Z)\vdash(q,\varepsilon,\varepsilon)$. The rejecting trace stops on $Z$ with a close still unread. Its only extra choice would pop $Z$, after which the unread input still forces rejection.

**Check.** Running the prefix sums for the legal word gives $1,2,1,2,1,0$. The illegal word reaches $-1$ on the third symbol. On the single opening brace, the prefix PDA accepts on $XZ$, while the balanced PDA cannot empty it.

**Answer.** Use the displayed final-state PDA for the literal prefix condition. Use the extra pop and empty-stack mode for the usual balanced version.
:::

{{fig:l17-cp-13-pda}} shows the given PDA from Practice Questions on CFG/PDA, Question 13.

:::diagram l17-cp-13-pda
The given PDA from Practice Questions on CFG/PDA, Question 13.
:::

:::explain
Start at $q_0$ with an empty stack. The arrow label lists input, old top and replacement, with $\varepsilon$ in either of the first two positions meaning no read or no pop. The stack marker is $\$$ and the double circle is $q_7$. Find the two-step $ba$ cycle from $q_3$ through $q_4$. The $b$ checks that $y$ is on top and the $a$ pops it.
:::

:::question Trace the PDA from the practice bank {#l17-q-cp-13a}
From Practice Questions on CFG/PDA, Question 13a. {{fig:l17-cp-13-pda}} gives the PDA. The target input is $aaadbabacc$. Show that the machine accepts this word.
:::

:::solution
**Given.** {{fig:l17-cp-13-pda}} gives the PDA. The target input is $aaadbabacc$.

**Find.** Show that the machine accepts this word.

**Method.** Choose how to split the leading run of a symbols between the two push loops, then follow the matching cycles.

The suffix after $d$ is $(ba)^2cc$. This needs two $y$ symbols and one $x$. Use the first $a$ to push $x$ in $q_1$, move to $q_2$ without reading input, and use the next two $a$ symbols to push $y$.

Start in $q_0$ with $aaadbabacc$ unread and $\varepsilon$ on the stack. After the first move $\varepsilon, \varepsilon / \$$, the state is $q_1$, $aaadbabacc$ remains, and the stack is $\$$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $aaadbabacc$ | $\varepsilon$ | Start | Initial configuration |
| $q_1$ | $aaadbabacc$ | $\$$ | $\varepsilon, \varepsilon / \$$ | Empty move, with stack change |
| $q_1$ | $aadbabacc$ | $x\$$ | $a, \varepsilon / x$ | Read next symbol, with stack change |
| $q_2$ | $aadbabacc$ | $x\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_2$ | $adbabacc$ | $yx\$$ | $a, \varepsilon / y$ | Read next symbol, with stack change |
| $q_2$ | $dbabacc$ | $yyx\$$ | $a, \varepsilon / y$ | Read next symbol, with stack change |
| $q_3$ | $babacc$ | $yyx\$$ | $d, \varepsilon / \varepsilon$ | Read next symbol, stack held |
| $q_4$ | $abacc$ | $yyx\$$ | $b, y / y$ | Read next symbol, stack held |
| $q_3$ | $bacc$ | $yx\$$ | $a, y / \varepsilon$ | Read next symbol, with stack change |
| $q_4$ | $acc$ | $yx\$$ | $b, y / y$ | Read next symbol, stack held |
| $q_3$ | $cc$ | $x\$$ | $a, y / \varepsilon$ | Read next symbol, with stack change |
| $q_5$ | $cc$ | $x\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_6$ | $c$ | $x\$$ | $c, x / x$ | Read next symbol, stack held |
| $q_5$ | $\varepsilon$ | $\$$ | $c, x / \varepsilon$ | Read next symbol, with stack change |
| $q_7$ | $\varepsilon$ | $\varepsilon$ | $\varepsilon, \$ / \varepsilon$ | Empty move, with stack change |

The run accepts.

**Check.** Count the markers by blocks independently. Two $ba$ pairs remove the two $y$ markers first, and one $cc$ pair removes the $x$. This leaves the bottom marker available for the move into $q_7$.

**Answer.** The run consumes all input and reaches $(q_7,\varepsilon,\varepsilon)$.
:::

:::question Find the language accepted by the practice-bank PDA {#l17-q-cp-13b}
From Practice Questions on CFG/PDA, Question 13b. {{fig:l17-cp-13-pda}} gives the PDA. Which language does this PDA accept?
:::

:::solution
**Given.** {{fig:l17-cp-13-pda}} gives the PDA.

**Find.** Which language does this PDA accept?

**Method.** Follow the cycles from the beginning to the accepting state and record which markers they add and remove.

1. Leaving $q_2$ at the first $d$ fixes the stack shape $y^j x^i\$$. The leading run of $a$ symbols has length $i+j$. The machine chose which of them to count in $q_1$ and which to count in $q_2$.
2. From $q_3$ the only input loop reads $ba$ and removes one $y$. The machine must take that loop $j$ times. If it leaves any $y$, neither the $x$ check nor the bottom-marker check in $q_5$ can succeed.
3. At $q_5$ the $cc$ loop removes one $x$. Exactly $i$ repetitions expose the bottom marker for the final move. There are no further input moves from $q_7$.
4. Conversely, for any $i,j\ge0$, the indicated pushes followed by these cycles give a full accepting run.

Start in $q_0$ with $adba$ unread and $\varepsilon$ on the stack. After the first move $\varepsilon, \varepsilon / \$$, the state is $q_1$, $adba$ remains, and the stack is $\$$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $adba$ | $\varepsilon$ | Start | Initial configuration |
| $q_1$ | $adba$ | $\$$ | $\varepsilon, \varepsilon / \$$ | Empty move, with stack change |
| $q_2$ | $adba$ | $\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_2$ | $dba$ | $y\$$ | $a, \varepsilon / y$ | Read next symbol, with stack change |
| $q_3$ | $ba$ | $y\$$ | $d, \varepsilon / \varepsilon$ | Read next symbol, stack held |
| $q_4$ | $a$ | $y\$$ | $b, y / y$ | Read next symbol, stack held |
| $q_3$ | $\varepsilon$ | $\$$ | $a, y / \varepsilon$ | Read next symbol, with stack change |
| $q_5$ | $\varepsilon$ | $\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_7$ | $\varepsilon$ | $\varepsilon$ | $\varepsilon, \$ / \varepsilon$ | Empty move, with stack change |

The run accepts.

Start in $q_0$ with $adc$ unread and $\varepsilon$ on the stack. After the first move $\varepsilon, \varepsilon / \$$, the state is $q_1$, $adc$ remains, and the stack is $\$$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q_0$ | $adc$ | $\varepsilon$ | Start | Initial configuration |
| $q_1$ | $adc$ | $\$$ | $\varepsilon, \varepsilon / \$$ | Empty move, with stack change |
| $q_1$ | $dc$ | $x\$$ | $a, \varepsilon / x$ | Read next symbol, with stack change |
| $q_2$ | $dc$ | $x\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_3$ | $c$ | $x\$$ | $d, \varepsilon / \varepsilon$ | Read next symbol, stack held |
| $q_5$ | $c$ | $x\$$ | $\varepsilon, \varepsilon / \varepsilon$ | Empty move, stack held |
| $q_6$ | $\varepsilon$ | $x\$$ | $c, x / x$ | Read next symbol, stack held |

This branch stops without satisfying acceptance. To see why every branch fails on $adc$, placing the leading mark in $q_1$ demands a second $c$, while placing it in $q_2$ demands $ba$ before any $c$.

**Check.** An independent context-free grammar (CFG) for the phase constraints is $S\to aScc\mid T$, $T\to aTba\mid d$. Unwrapping first $S$ and then $T$ produces the same cycle order. It gives $adba$ and requires an extra $c$ to turn $adc$ into $adcc$.

**Answer.** $L=\{a^{i+j}d(ba)^j c^{2i}\mid i,j\ge0\}$.
:::

:::question A free prefix followed by counted a symbols {#l17-q-cp-14}
From Practice Questions on CFG/PDA, Question 14. $L=\{a^*wc^k\mid w\in\{a,b\}^*,\ k\text{ is the number of }a\text{ symbols in }w\}$. Construct a PDA that recognizes $L$.
:::

:::solution
**Given.** $L=\{a^*wc^k\mid w\in\{a,b\}^*,\ k\text{ is the number of }a\text{ symbols in }w\}$.

**Find.** Construct a PDA that recognizes $L$.

**Method.** Guess where the initial uncounted $a$ prefix ends. Push only for $a$ symbols after that choice.

$s$ skips the initial $a$ symbols, $q$ scans $w$, and $r$ pops for the suffix $c^k$. Reading a $c$ from $q$ starts the last block and pops one marker. You may finish from $q$ when $k=0$ or $r$ when all markers are consumed. Every accepted branch chooses a decomposition of the required form. Conversely, a decomposition gives the point to switch from $s$ to $q$ and the correct number of pops.

Start in $s$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $s$ | $a$ | $Z$ | $s$ | $Z$ |
| $s$ | $\varepsilon$ | $Z$ | $q$ | $Z$ |
| $q$ | $a$ | $Z$ | $q$ | $XZ$ |
| $q$ | $b$ | $Z$ | $q$ | $Z$ |
| $q$ | $a$ | $X$ | $q$ | $XX$ |
| $q$ | $b$ | $X$ | $q$ | $X$ |
| $q$ | $c$ | $X$ | $r$ | $\varepsilon$ |
| $r$ | $c$ | $X$ | $r$ | $\varepsilon$ |
| $q$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |
| $r$ | $\varepsilon$ | $Z$ | $f$ | $Z$ |

Start in $s$ with $aabac$ unread and $Z$ on the stack. After the first move $a, Z / Z$, the state is $s$, $abac$ remains, and the stack is $Z$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $aabac$ | $Z$ | Start | Initial configuration |
| $s$ | $abac$ | $Z$ | $a, Z / Z$ | Read next symbol, stack held |
| $s$ | $bac$ | $Z$ | $a, Z / Z$ | Read next symbol, stack held |
| $q$ | $bac$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |
| $q$ | $ac$ | $Z$ | $b, Z / Z$ | Read next symbol, stack held |
| $q$ | $c$ | $XZ$ | $a, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $\varepsilon$ | $Z$ | $c, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

The run accepts.

Start in $s$ with $bacc$ unread and $Z$ on the stack. After the first move $\varepsilon, Z / Z$, the state is $q$, $bacc$ remains, and the stack is $Z$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $s$ | $bacc$ | $Z$ | Start | Initial configuration |
| $q$ | $bacc$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |
| $q$ | $acc$ | $Z$ | $b, Z / Z$ | Read next symbol, stack held |
| $q$ | $cc$ | $XZ$ | $a, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $c$ | $Z$ | $c, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $c$ | $Z$ | $\varepsilon, Z / Z$ | Empty move, stack held |

This branch stops without satisfying acceptance. On $bacc$, a successful branch must leave $s$ before the initial $b$. Then $w=ba$ provides only one $X$, and the second $c$ cannot be read.

**Check.** For $aabac$ the split $aa\cdot ba\cdot c$ has one counted $a$. For $bacc$, the free prefix has length zero and the middle has one $a$ but the suffix has two $c$ symbols.

**Answer.** Use the displayed PDA with final state $f$.
:::

## Quick Revision: Pushdown Automata {slides:none} {#l17-rev-pda}

:::recap The model {#l17-rev-model}
- A PDA is ==an NFA with a stack==; its moves depend on the input symbol and ==the top of the stack==. [Model](#l17-stack)
- An edge label "$a, X \mid \gamma$" means read $a$, ==pop $X$==, ==push $\gamma$== with its leftmost symbol on top. [Transitions](#l17-transitions)
- $X = \varepsilon$ means ==push only==; $\gamma = \varepsilon$ means ==pop only==. [Transitions](#l17-transitions)
- The 6 tuple is $(Q, \Sigma, \Gamma, \delta, q_0, F)$ with $\delta \subseteq$ ==$(Q \times \Sigma_\varepsilon \times \Gamma_\varepsilon) \times (Q \times \Gamma^*)$==, a ==relation==, not a function. [Definition](#l17-six-tuple)
- The bottom marker ==$z_0$== is pushed by the first move and shows that ==nothing else is on the stack== when it is on top. [Picture of a move](#l17-move-picture)
:::

:::recap The example and acceptance {#l17-rev-accept}
| Item | Value | Where |
| :- | :- | :- |
| Moves to accept $000cc111$ by empty stack | ==10== | [Run](#l17-run) |
| Stack after the two $c$s on $000cc111$ | ==$000z_0$== | [Run](#l17-run) |
| Empty stack acceptance needs | ==all input read and the stack empty== | [Acceptance](#l17-acceptance) |
| Final state acceptance needs | ==all input read and the state in $F$== | [Acceptance](#l17-acceptance) |
| Finishing move by empty stack | ==$\delta(q_4, \varepsilon, z_0) = (q_4, \varepsilon)$== | [Two machines](#l17-two-machines) |
| Finishing move by final state | ==$\delta(q_4, \varepsilon, z_0) = (A, z_0)$== | [Two machines](#l17-two-machines) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| stack | stacks | #l17-stack | A memory where symbols are added and removed only at the top: the last symbol pushed is the first popped. |
| push | pushes; pushing | #l17-stack | Put a symbol on top of the stack. |
| pop | pops; popping | #l17-stack | Take the top symbol off the stack. |
| stack alphabet | $\Gamma$ | #l17-one-move | The set $\Gamma$ of symbols a PDA may keep on its stack, which may differ from the input alphabet. |
| transition relation | | #l17-six-tuple | The set $\delta$ of a PDA's moves, each a pair of (state, input symbol or $\varepsilon$, stack symbol or $\varepsilon$) and (state, string pushed). |
| bottom marker | $z_0$ | #l17-move-picture | The special stack symbol $z_0$ pushed first; when it is on top, nothing else is on the stack. |
| configuration | configurations | #l17-run | A snapshot $(q, w, \gamma)$ of a PDA: the state, the unread input and the stack written top first. |
| acceptance by empty stack | empty stack; by empty stack | #l17-acceptance | A PDA accepts a string when some run reads the whole string and ends with an empty stack. |
| acceptance by final state | final state; by final state; accept state | #l17-acceptance | A PDA accepts a string when some run reads the whole string and ends in an accept state. |
| Add a memory device | | | hide |
| Let moves depend on it | | | hide |
| Let moves change it | | | hide |
| Reads | | | hide |
| Goes | | | hide |
| Replaces | | | hide |
| Empty stack version | | | hide |
| Final state version | | | hide |
:::
