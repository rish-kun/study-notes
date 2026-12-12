# Determinism in Pushdown Automaton {slides:L21-1} {#l21-determinism-in-pushdown-automaton}

A [pushdown automaton](#l17-pda-formal-definition) (PDA) may have several moves to choose from, and it accepts if any sequence of choices accepts. That is easy to define but hard to run on a real computer, which would have to try every branch. This chapter asks which languages can be accepted by a PDA that never has a choice, a deterministic PDA. Unlike the finite automata of page A, where determinism costs nothing, here it does: some context-free languages need the choices.

{slides:L21-2}

[Slide L21-2](#slide:L21-2) lists the plan: deterministic PDAs (DPDAs), deterministic context-free languages (DCFLs), and the computing power of nondeterministic PDAs (NPDAs) and DPDAs.

## The Deterministic PDA {slides:L21-3} {#l21-dpda-definition}

A PDA in one state, with one input symbol to read and one symbol on top of its stack, may have several moves. A deterministic machine is one where this never happens: in every situation the next move, if there is one, is fixed.

:::keyidea At most one move
A DPDA has, in every situation, at most one move it can make. It may still use ε moves, but only where no other move competes with them.
:::

[Slide L21-3](#slide:L21-3) describes a DPDA as a PDA with an extra property. For each state, and for any combination of a current input symbol and a current stack symbol, **there is at most one transition defined**. In other words, for any input there is **at most one legal sequence of transitions**. The slide adds:

**This does not preclude ∈-transitions, as long as there is never a conflict between following the ∈-transition or some other transition.**

The slides write ε as ∈. An ε move reads no input. It is allowed in a DPDA. But if an ε move is possible in some situation, no move that reads input may be possible in that same situation, or the machine would have to choose between them.

This is a different "deterministic" from the deterministic finite automaton (DFA) of page A. A DFA has no ε moves at all and exactly one move for each state and symbol. A DPDA may have ε moves, and it may have no move at all in some situation. It then stops, and unless it has read the whole input in an accepting state, it rejects. It only forbids two moves competing.

### Two Machines Compared {slides:L21-4} {#l21-two-machines}

[Slide L21-4](#slide:L21-4) asks "Are the following automaton Deterministic?" about two machines. It marks the left one with a red cross and the right one with a green tick. Both read 0s and 1s, and both start with the bottom marker $z_0$ already on the stack.

**The left machine.** State $S$ is the start state and $D$ the accepting state. $S$ has three loops, $0, z_0 \mid 0z_0$, $0, 0 \mid 00$ and $1, 0 \mid \varepsilon$, and an edge $\varepsilon, z_0 \mid \varepsilon$ to $D$. Look at $S$ with $z_0$ on top. Two moves are possible there: the input move $0, z_0 \mid 0z_0$, if the next symbol is 0, and the ε move $\varepsilon, z_0 \mid \varepsilon$, which needs no input. The machine has to choose between reading the 0 and leaving for $D$, so it is **not deterministic**.

**The right machine.** $S$ is both the start state and the accepting state. $S$ has one edge, $0, \varepsilon \mid 0$, to $D$: read 0, pop nothing, push 0. $D$ has two loops, $0, 0 \mid 00$ and $1, 0 \mid \varepsilon$, and an edge $\varepsilon, z_0 \mid z_0$ back to $S$. Check each situation:

- In $S$ there is only one move.
- In $D$ with 0 on top, the two moves read different symbols, 0 and 1, so the next input symbol picks one.
- In $D$ with $z_0$ on top, only the ε move exists.

No two moves ever compete, so the right machine is **deterministic**. It accepts strings such as $01$ and $0011$: blocks of 0s followed by as many 1s, and an ε move back to $S$ after each block.

{{fig:l21-two-machines}} redraws both machines and marks the conflict.

:::diagram l21-two-machines
The two machines of L21-4: the left one has a conflict in $S$ with $z_0$ on top (marked in red), the right one has at most one move in every situation.
:::

:::explain
On the left, the two red labels are the competing moves of state $S$: both can fire when $z_0$ is on top, one reading 0 and one reading nothing. On the right, each state's moves are separated either by the input symbol they read or by the stack symbol they need. Find the move on the right whose label reads nothing from the input, and say which stack symbol it needs on top.
:::

### The Formal Conditions {slides:L21-5} {#l21-conditions}

[Slide L21-5](#slide:L21-5) makes "at most one move" precise. A DPDA is a PDA $M = (Q, \Sigma, \Gamma, \delta, q_0, F)$, the 6-tuple of [part 13](#l17-pda-formal-definition), such that two conditions hold for every state $q$, every $a \in \Sigma \cup \{\varepsilon\}$ and every $X \in \Gamma$:

1. **$\delta(q, a, X)$ has at most one element.** For one input symbol (or ε) and one top symbol there is at most one move.
2. **If $\delta(q, \varepsilon, X) \ne \emptyset$, then $\delta(q, a, X) = \emptyset$ for every $a \in \Sigma$.** If an ε move exists for a top symbol, no input move exists for that same top symbol.

Condition 1 rules out two moves on the same input; condition 2 rules out an ε move next to an input move. In the left machine of L21-4, condition 1 holds everywhere, and condition 2 fails: $\delta(S, \varepsilon, z_0) = \{(D, \varepsilon)\}$ is not empty and $\delta(S, 0, z_0) = \{(S, 0z_0)\}$ is not empty either.

The slide's conditions name a top symbol $X \in \Gamma$. A move that pops nothing, such as $0, \varepsilon \mid 0$, can fire whatever is on top. So it counts as a move for every top symbol, and it must be the only move for its input symbol in that state, as it is in state $S$ of the right machine. This point is an addition; the slide does not discuss moves that pop nothing.

### At Most One Move, and the End Marker {slides:L21-6} {#l21-end-marker}

The next slide restates the two conditions as one rule and then adds something new, an end marker for the input. [Slide L21-6](#slide:L21-6) says the same in one line: for any state $p$, input symbol $a$ and top symbol $X$, at most one move of the form $(p, a, X) \to (q, \gamma)$ or $(p, \varepsilon, X) \to (q, \gamma)$ exists. The slide writes "a ∈ A" where it means the input alphabet $\Sigma$.

It then adds: **In addition, we need a right-end marker (let's say "#") for the input.** Every input is written with # after it, and the machine reads # as one more symbol. The reason is the clash of the left machine of L21-4. A machine that accepts when the input is over must, at some point, take a move that says "the input has ended". As an ε move, such a move competes with reading more input, which a DPDA forbids. As a move that reads #, it competes with nothing, because no input symbol is #. The examples below use the marker; they accept by [final state](#l17-acceptance).

## Example: A DPDA for 0^p 1^p {slides:L21-7} {#l21-dpda-0p1p}

The language $\{0^p1^p \mid p \ge 0\}$, as many 1s after as many 0s, needs a stack. It can be checked without any guessing, because the 0s come first and the 1s after. The slides build a DPDA for it, with the end marker, one edge at a time.

[Slide L21-7](#slide:L21-7) writes $L = \{0^p1^p \mid p \ge 0\}$ (its opening brace is missing) and draws the first edge: from the start state $S$ to $q_0$, labelled $\varepsilon, \varepsilon \mid z_0$, which pushes the bottom marker.

{slides:L21-8}

[Slide L21-8](#slide:L21-8) adds the two loops on $q_0$ that push one 0 for each 0 read: $0, z_0 \mid 0z_0$ for the first 0 and $0, 0 \mid 00$ for the rest.

{slides:L21-9}

[Slide L21-9](#slide:L21-9) adds the edge $1, 0 \mid \varepsilon$ from $q_0$ to $q_1$: the first 1 pops one 0. Once in $q_1$ no more 0s are accepted, because $q_1$ has no move for 0.

{slides:L21-10}

[Slide L21-10](#slide:L21-10) adds the loop $1, 0 \mid \varepsilon$ on $q_1$: each further 1 pops one more 0.

{slides:L21-11}

[Slide L21-11](#slide:L21-11) adds the edge $\#, z_0 \mid z_0$ from $q_1$ to the accepting state $A$: when the marker is read and only $z_0$ is left, the 0s and 1s matched.

### The Finished Machine and Its Runs {slides:L21-12} {pin:l21-dpda-0p1p-fig} {#l21-dpda-0p1p-runs}

One edge is still missing: the one for the empty string, which has no 1 to lead into $q_1$. [Slide L21-12](#slide:L21-12) adds it, $\#, z_0 \mid z_0$ from $q_0$ to $A$, for $p = 0$: the empty string, written as $\#$ alone. {{fig:l21-dpda-0p1p-fig}} draws the finished machine.

:::diagram l21-dpda-0p1p-fig
The DPDA of L21-12 for $\{0^p1^p \mid p \ge 0\}$ with the end marker $\#$, accepting in state $A$.
:::

:::explain
Start at $S$; the first edge pushes $z_0$. The two loops on $q_0$ push one 0 per 0 read. The edge to $q_1$ and the loop on $q_1$ pop one 0 per 1 read. The two edges into $A$, the double circle, read # with only $z_0$ left. Find the edge used for the input # alone, and check that no state has two moves for the same input and top symbol.
:::

Check determinism state by state: $S$ has one move; $q_0$ has $0, z_0$, $0, 0$, $1, 0$ and $\#, z_0$, four different pairs of input and top; $q_1$ has $1, 0$ and $\#, z_0$. No ε move except at $S$, where it is alone. So the machine is a DPDA.

**Given.** The DPDA of the figure, accepting in $A$ after the whole input is read. The inputs are $0011\#$, which is in the language, and $001\#$, which is not.

**Find.** The run on each, configuration by configuration.

**Method.** At each step there is at most one move; take it if it exists, stop if not. A configuration is $(q, w, \gamma)$: state, unread input, stack top first.

The first row: the only move from $S$ pushes $z_0$. The second row: in $q_0$ with $z_0$ on top and 0 next, the move $0, z_0 \mid 0z_0$ pushes a 0.

| Step | Configuration | Why |
| :- | :- | :- |
| 0 | $(S, 0011\#, \varepsilon)$ | start |
| 1 | $(q_0, 0011\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, 011\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_0, 11\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_1, 1\#, 0z_0)$ | $1, 0 \mid \varepsilon$ to $q_1$ |
| 5 | $(q_1, \#, z_0)$ | $1, 0 \mid \varepsilon$ |
| 6 | $(A, \varepsilon, z_0)$ | $\#, z_0 \mid z_0$: input read, $A$ accepting |

$0011\#$ is **accepted** in 6 moves. On $001\#$ the run is the same up to $(q_0, 1\#, 00z_0)$, then $1, 0 \mid \varepsilon$ gives $(q_1, \#, 0z_0)$. Now $q_1$ reads # with 0 on top, and it has no such move: the run stops, and $001\#$ is **rejected**. A leftover 0 means more 0s than 1s.

**Check.** Count pushes and pops on $0011\#$: 2 pushes of 0 and 2 pops, so only $z_0$ is left when # is read, as the edge into $A$ needs. The run on $\#$ alone is $(S, \#, \varepsilon) \vdash (q_0, \#, z_0) \vdash (A, \varepsilon, z_0)$: accepted, for $p = 0$. And $011\#$ stops at $(q_1, 1\#, z_0)$, a 1 with nothing to pop: rejected, more 1s than 0s.

:::widget pda-run preset=l21-0p1p input=0011#
Step through 0011# and watch that only one move is ever listed; then try 001# and find the configuration where no move exists.
:::

## Deterministic Context-Free Languages {slides:L21-13} {#l21-dcfl}

Some context-free languages have a deterministic machine and some do not. The ones that do get their own name.

[Slide L21-13](#slide:L21-13) writes: **The class of languages accepted by DPDAs are known as Deterministic Context-Free Languages (or in short, DCFLs).** A language $L$ is a DCFL if there is a DPDA $M$ with $L = L(M)$. The machine of L21-12 shows that $\{0^p1^p \mid p \ge 0\}$ is a DCFL. It is not regular (page A's pumping lemma), so the DCFLs include more than the regular languages.

### Why DPDAs Matter {slides:L21-14} {#l21-why-dpda}

A nondeterministic PDA may branch at every step, and a program that imitates it has to follow every branch, which can take exponential time. A DPDA has one branch.

[Slide L21-14](#slide:L21-14) writes: **Since, DPDAs are deterministic, they can be simulated efficiently.** A program follows the one run and reads the input once, plus the ε moves between symbols. Now take a context-free language (CFL), a language generated by some context-free grammar. The slide writes: **if we can find a DPDA for a CFL, then we can recognize the strings in that language efficiently.** The slide ends with the question the next slides answer: can we always find a DPDA for a context-free language?

### The Power of Nondeterminism {slides:L21-15} {#l21-power}

For finite automata the answer would be yes: page A's subset construction turns every nondeterministic finite automaton (NFA) into a DFA for the same language. [Slide L21-15](#slide:L21-15) writes: **When dealing with finite automata, there is no difference in the power of NFAs and DFAs.** **However, when dealing with PDAs, there are CFLs that can be recognized by NPDAs that cannot be recognized by DPDAs.**

The slide's example is the language of palindromes, strings that read the same forwards and backwards, such as $abba$ and $abbba$. A machine can push the first half and pop while matching the second half. But **how do we know when we have read half of the string?** Nothing in the input marks the middle. A nondeterministic machine can guess it; a deterministic one cannot. The slide concludes that NPDAs are more powerful than DPDAs.

### The Palindrome NPDA {slides:L21-16} {pin:l21-pal-npda} {#l21-palindrome-npda}

[Slide L21-16](#slide:L21-16), headed "Recap", designs the NPDA for $L = \{x \mid x \in \{a, b\}^* \text{ and } x = reverse(x)\}$. It draws the machine beside an input tape holding $abbba$ and an empty stack with $z_0$ at the bottom. {{fig:l21-pal-npda}} redraws the machine.

:::diagram l21-pal-npda
The palindrome NPDA of L21-16: $q_1$ pushes the first half, an edge to $q_2$ guesses the middle ($\varepsilon$ for even length, one skipped letter for odd), $q_2$ pops while matching, and $q_3$ accepts.
:::

:::explain
The upper and lower loops on $q_1$ push each letter read, whatever is on top. The three edges from $q_1$ to $q_2$ are the guess of the middle: $\varepsilon, \varepsilon \mid \varepsilon$ for an even-length string, and $a, \varepsilon \mid \varepsilon$ or $b, \varepsilon \mid \varepsilon$ to skip the middle letter of an odd one. The loops on $q_2$ pop a letter only when it matches the input. Find the edge that ends the run in $q_3$, and the stack symbol it needs.
:::

The moves:

- $q_0 \to q_1$: $\varepsilon, \varepsilon \mid z_0$, push the bottom marker.
- Loops on $q_1$: for each letter $x \in \{a, b\}$ and each top $Y \in \{z_0, a, b\}$, the move $x, Y \mid xY$ pushes $x$. That is $2 \times 3 = 6$ loops.
- $q_1 \to q_2$: $\varepsilon, \varepsilon \mid \varepsilon$ marks the middle of an even string; $a, \varepsilon \mid \varepsilon$ and $b, \varepsilon \mid \varepsilon$ skip the middle letter of an odd string.
- Loops on $q_2$: $a, a \mid \varepsilon$ and $b, b \mid \varepsilon$, pop a matching letter.
- $q_2 \to q_3$: $\varepsilon, z_0 \mid z_0$, accept when only $z_0$ is left.

The machine is not deterministic: in $q_1$, the guess $\varepsilon, \varepsilon \mid \varepsilon$ competes with every push move.

**Given.** The NPDA above, accepting in $q_3$ after the whole input is read. Input $abbba$.

**Find.** An accepting branch.

**Method.** The branch that guesses the middle correctly: $abbba$ has length 5, so the middle letter is the third, $b$, and it is skipped.

The first row: the start move pushes $z_0$. The second row: $a$ is pushed by $a, z_0 \mid az_0$.

| Step | Configuration | Why |
| :- | :- | :- |
| 0 | $(q_0, abbba, \varepsilon)$ | start |
| 1 | $(q_1, abbba, z_0)$ | push $z_0$ |
| 2 | $(q_1, bbba, az_0)$ | $a, z_0 \mid az_0$ |
| 3 | $(q_1, bba, baz_0)$ | $b, a \mid ba$ |
| 4 | $(q_2, ba, baz_0)$ | guess: skip the middle $b$, $b, \varepsilon \mid \varepsilon$ |
| 5 | $(q_2, a, az_0)$ | $b, b \mid \varepsilon$ |
| 6 | $(q_2, \varepsilon, z_0)$ | $a, a \mid \varepsilon$ |
| 7 | $(q_3, \varepsilon, z_0)$ | $\varepsilon, z_0 \mid z_0$: accept |

So $abbba$ is **accepted**, in 7 moves on this branch.

**Check.** The two letters pushed, $a$ then $b$, come off in the opposite order, $b$ then $a$, which is what the second half $ba$ needs: the stack reverses the first half.

Now $abab$, which is not a palindrome. To reject, **every** branch must fail. The branches differ only in where they guess the middle: after $k$ letters with the even guess, or by skipping letter $k + 1$ with the odd guess.

| Branch | Pushed | Matched against | Where it fails |
| :- | :- | :- | :- |
| even, $k = 0$ | nothing | $abab$ | $z_0$ on top, goes to $q_3$ with input left |
| odd, skip $a$ | nothing | $bab$ | $z_0$ on top, goes to $q_3$ with input left |
| even, $k = 1$ | $a$ | $bab$ | $b$ against $a$ on top |
| odd, skip $b$ | $a$ | $ab$ | $a$ matches; then $b$ against $z_0$ |
| even, $k = 2$ | $ab$ | $ab$ | $a$ against $b$ on top |
| odd, skip $a$ | $ab$ | $b$ | $b$ matches; input over with $a$ on top |
| even, $k = 3$ | $aba$ | $b$ | $b$ against $a$ on top |
| odd, skip $b$ | $aba$ | nothing | input over with $a$ on top |
| even, $k = 4$ | $abab$ | nothing | input over with $b$ on top |

All 9 branches fail, so $abab$ is **rejected**.

:::widget pda-run preset=l21-pal input=abbba
Step through abbba and watch the branches multiply in $q_1$; find the step where the branch that skips the middle b leaves $q_1$, then try abab and watch every branch die.
:::

{slides:L21-17}

[Slide L21-17](#slide:L21-17) states the consequence: **Not all context-free languages have a DPDA.** Its example is the language of palindromes. **Intuitively this is because the automaton inherently requires the use of non-determinism to guess the middle position of a string.** The slide says "intuitively": it gives the reason, not a proof, and a full proof is beyond this course. So the palindromes are a context-free language that is not a DCFL, and $DCFL \subsetneq CFL$.

## Example: A DPDA for 0^n 1^m with n ≠ m {slides:L21-18} {#l21-dpda-neq}

Some languages look as though they need a guess but do not. $\{0^n1^m \mid n, m \ge 1, n \ne m\}$ asks for unequal counts, and a deterministic machine can tell which count is larger by matching them off.

[Slide L21-18](#slide:L21-18) writes $L_1 = \{0^n1^m \mid n, m \ge 1, n \ne m\}$ (its braces are missing) and asks: **Can we design a deterministic PDA assuming that end of input string is #.** The slides answer yes, one edge group at a time.

{slides:L21-19}

[Slide L21-19](#slide:L21-19) starts with $q_0 \to q_1$: $\varepsilon, \varepsilon \mid z_0$.

{slides:L21-20}

[Slide L21-20](#slide:L21-20) adds the loops on $q_1$ that push the 0s: $0, z_0 \mid 0z_0$ and $0, 0 \mid 00$.

{slides:L21-21}

[Slide L21-21](#slide:L21-21) adds $q_1 \to q_2$ on $1, 0 \mid \varepsilon$ and the loop $1, 0 \mid \varepsilon$ on $q_2$: each 1 pops one 0.

{slides:L21-22}

[Slide L21-22](#slide:L21-22) handles more 0s than 1s. If # comes while 0s are left, $q_2 \to q_3$ on $\#, 0 \mid \varepsilon$, and $q_3$ pops the remaining 0s by the loop $\varepsilon, 0 \mid \varepsilon$.

{slides:L21-23}

[Slide L21-23](#slide:L21-23) adds $q_3 \to q_4$ on $\varepsilon, z_0 \mid \varepsilon$: when only $z_0$ is left, pop it and accept in $q_4$.

{slides:L21-24}

[Slide L21-24](#slide:L21-24) handles more 1s than 0s. If a 1 comes when only $z_0$ is left, $q_2 \to q_5$ on $1, z_0 \mid z_0$, and $q_5$ reads the remaining 1s by the loop $1, z_0 \mid z_0$.

### The Finished Machine and Its Runs {slides:L21-25} {pin:l21-dpda-neq-fig} {#l21-dpda-neq-runs}

The machine still needs a way to accept when the extra 1s end. [Slide L21-25](#slide:L21-25) adds the last edge, $q_5 \to q_6$ on $\#, z_0 \mid \varepsilon$, and marks $q_4$ and $q_6$ as accepting. {{fig:l21-dpda-neq-fig}} draws the finished machine.

:::diagram l21-dpda-neq-fig
The DPDA of L21-25 for $\{0^n1^m \mid n, m \ge 1, n \ne m\}$ with the end marker $\#$: the path through $q_3$ to $q_4$ accepts more 0s, the path through $q_5$ to $q_6$ accepts more 1s.
:::

:::explain
Follow the top row from $q_0$: $q_1$ pushes the 0s and $q_2$ pops one 0 per 1. From $q_2$ there are two ways out. Down, on #, with 0s left: $q_3$ pops them by ε moves and $q_4$ accepts. Right, on a 1, with only $z_0$ left: $q_5$ reads the extra 1s and $q_6$ accepts on #. Find the situation in which $q_2$ has no move at all, and say which input it rejects.
:::

Check determinism state by state:

- $q_0$: one move.
- $q_1$: $0, z_0$; $0, 0$; $1, 0$: three different pairs.
- $q_2$: $1, 0$; $1, z_0$; $\#, 0$: three different pairs, and no ε move.
- $q_3$: only ε moves, $\varepsilon, 0$ and $\varepsilon, z_0$, for two different tops, and no input move to compete with them.
- $q_5$: $1, z_0$ and $\#, z_0$: different inputs.

So the machine is a DPDA, and $L_1$ is a DCFL.

**Given.** The DPDA of the figure, accepting in $q_4$ or $q_6$ after the whole input is read. Inputs $0001\#$ ($n = 3$, $m = 1$) and $0111\#$ ($n = 1$, $m = 3$).

**Find.** The run on each.

**Method.** At each step take the one move that fits, if any.

The first row: $q_0$ pushes $z_0$. The second row: $q_1$ reads the first 0 with $z_0$ on top and pushes it.

| Step | $0001\#$ | Why |
| :- | :- | :- |
| 0 | $(q_0, 0001\#, \varepsilon)$ | start |
| 1 | $(q_1, 0001\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_1, 001\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, 01\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_1, 1\#, 000z_0)$ | $0, 0 \mid 00$ |
| 5 | $(q_2, \#, 00z_0)$ | $1, 0 \mid \varepsilon$ |
| 6 | $(q_3, \varepsilon, 0z_0)$ | $\#, 0 \mid \varepsilon$: more 0s |
| 7 | $(q_3, \varepsilon, z_0)$ | $\varepsilon, 0 \mid \varepsilon$ |
| 8 | $(q_4, \varepsilon, \varepsilon)$ | $\varepsilon, z_0 \mid \varepsilon$: accept |

$0001\#$ is **accepted** in 8 moves, two of them ε moves after the whole input is read.

| Step | $0111\#$ | Why |
| :- | :- | :- |
| 0 | $(q_0, 0111\#, \varepsilon)$ | start |
| 1 | $(q_1, 0111\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_1, 111\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_2, 11\#, z_0)$ | $1, 0 \mid \varepsilon$ |
| 4 | $(q_5, 1\#, z_0)$ | $1, z_0 \mid z_0$: more 1s |
| 5 | $(q_5, \#, z_0)$ | $1, z_0 \mid z_0$ |
| 6 | $(q_6, \varepsilon, \varepsilon)$ | $\#, z_0 \mid \varepsilon$: accept |

$0111\#$ is **accepted** in 6 moves.

Three short rejections: on $01\#$ the run reaches $(q_2, \#, z_0)$, and $q_2$ has no move for # with $z_0$ on top: equal counts, rejected. On $0\#$ it reaches $(q_1, \#, 0z_0)$, and $q_1$ has no move for #: no 1 at all, rejected. On $1\#$ it reaches $(q_1, 1\#, z_0)$, and $q_1$ has no move for 1 with $z_0$ on top: no 0 at all, rejected.

**Check.** For $0001\#$: 3 pushes, 1 pop by the 1, 1 pop by #, 1 pop by ε, and the last ε move pops $z_0$: $3 - 1 - 1 - 1 = 0$ zeros left when $z_0$ goes. A program checked the machine against the language on every string up to length 8.

:::widget pda-run preset=l21-neq input=0001#
Step through 0001# and watch the two ε moves after the input is read; then try 0111# and 0011#, and say why only one move is ever offered.
:::

:::pitfall Mistakes with DPDAs
- **Treating any ε move as forbidden.** It is tempting to carry over the DFA rule. A DPDA may use ε moves, like those of $q_3$; it only must not offer an input move in the same situation.
- **Checking only condition 1.** The left machine of L21-4 has at most one move per input symbol and top, so condition 1 holds. It fails condition 2, because an ε move and an input move share the top $z_0$.
- **Forgetting the end marker in a trace.** The DPDAs of this chapter accept only after reading #. A run on $0001$ without # stops in $q_2$ with $00z_0$ on the stack and is not accepted.
:::

## The Hierarchy So Far {slides:L21-26} {#l21-hierarchy}

Three classes of languages have now appeared, each inside the next. [Slide L21-26](#slide:L21-26), headed "Chomsky Hierarchy of Languages Discussed So Far", draws them as nested circles, with one example in each ring:

| Class | Example on the slide | Why it is in this ring and not the one inside |
| :- | :- | :- |
| regular languages | $\{0^x1^y \mid x, y \ge 0\}$ | the regular expression $0^*1^*$ describes it |
| DCFLs | $\{0^x1^y \mid x = y\}$ | the DPDA of L21-12 accepts it; it is not regular (page A) |
| CFLs | $\{w \mid w = w^R\}$ | the palindrome NPDA accepts it; it has no DPDA (L21-17) |

Here $w^R$ is $w$ reversed. Every regular language is a DCFL, because a DFA is a DPDA that never uses its stack. Every DCFL is a CFL, because a DPDA is a PDA. {{fig:l21-hierarchy}} redraws the picture.

:::diagram l21-hierarchy
The classes of L21-26: regular languages inside DCFLs inside CFLs, each ring with the slide's example.
:::

:::explain
The green inner circle is the regular languages, the red ring the DCFLs that are not regular, and the blue outer ring the CFLs that are not DCFLs. Each arrow points from a ring to the example the slide gives for it. Find the ring of $\{0^n1^m \mid n \ne m\}$ from this chapter.
:::

## Questions on Determinism {slides:L21-16} {#l21-questions}

These questions check machines for determinism, design and trace DPDAs, and place languages in the hierarchy.

:::question Is the palindrome NPDA deterministic? {#l21-q-is-det}
For the palindrome NPDA of L21-16, find one violation of each of the two conditions of L21-5, naming the state, the input and the top symbol.
:::

:::solution
**Given.** The NPDA of L21-16: in $q_1$, the push loops $x, Y \mid xY$ for $x \in \{a, b\}$, $Y \in \{z_0, a, b\}$, and the edges to $q_2$: $\varepsilon, \varepsilon \mid \varepsilon$, $a, \varepsilon \mid \varepsilon$, $b, \varepsilon \mid \varepsilon$.

**Find.** A violation of condition 1 and one of condition 2.

**Method.** A move that pops nothing fires for every top symbol, so compare it with the moves for each top.

1. **Condition 1 (one move per input and top).** In $q_1$ with $a$ on top and input $a$, two moves fit: $a, a \mid aa$, which pushes, and $a, \varepsilon \mid \varepsilon$, which pops nothing and goes to $q_2$. So $\delta(q_1, a, a)$ has 2 elements.
2. **Condition 2 (no ε move next to an input move).** In $q_1$ with $z_0$ on top, the ε move $\varepsilon, \varepsilon \mid \varepsilon$ fits, so $\delta(q_1, \varepsilon, z_0) \ne \emptyset$. But $\delta(q_1, a, z_0)$ contains $a, z_0 \mid az_0$, so it is not empty.

**Check.** Both conflicts are the guess of the middle. Each puts "keep pushing" beside "the middle is here", which is exactly the choice L21-15 says a machine must make.

**Answer.** Condition 1 fails in $q_1$ with input $a$ and top $a$ ($a, a \mid aa$ and $a, \varepsilon \mid \varepsilon$). Condition 2 fails in $q_1$ with top $z_0$ ($\varepsilon, \varepsilon \mid \varepsilon$ beside $a, z_0 \mid az_0$). So the machine is **not deterministic**.
:::

:::question A DPDA for 0^n 1^{2n} {#l21-q-design}
Design a DPDA with end marker # for $\{0^n1^{2n} \mid n \ge 0\}$, accepting by final state. Trace it on $011\#$ and on $01\#$.
:::

:::solution
**Given.** The language $\{0^n1^{2n} \mid n \ge 0\}$: twice as many 1s as 0s, the 0s first. The marker #.

**Find.** A DPDA, and its runs on $011\#$ and $01\#$.

**Method.** Push two 0s for each 0 read, pop one 0 for each 1, and accept on # when only $z_0$ is left. This is the L21-12 machine with a double push.

**The machine.** States $S$, $q_0$, $q_1$, $A$ (accepting).

- $S \to q_0$: $\varepsilon, \varepsilon \mid z_0$.
- $q_0$ loops: $0, z_0 \mid 00z_0$ and $0, 0 \mid 000$, two 0s pushed per 0.
- $q_0 \to q_1$: $1, 0 \mid \varepsilon$. $q_1$ loop: $1, 0 \mid \varepsilon$.
- $q_1 \to A$ and $q_0 \to A$: $\#, z_0 \mid z_0$.

Each state's moves have different pairs of input and top, and the only ε move is alone in $S$: a DPDA.

**Run on $011\#$.** The first row pushes $z_0$; the second reads 0 with $z_0$ on top and pushes two 0s.

| Step | Configuration | Why |
| :- | :- | :- |
| 0 | $(S, 011\#, \varepsilon)$ | start |
| 1 | $(q_0, 011\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_0, 11\#, 00z_0)$ | $0, z_0 \mid 00z_0$ |
| 3 | $(q_1, 1\#, 0z_0)$ | $1, 0 \mid \varepsilon$ |
| 4 | $(q_1, \#, z_0)$ | $1, 0 \mid \varepsilon$ |
| 5 | $(A, \varepsilon, z_0)$ | $\#, z_0 \mid z_0$: accept |

**Run on $01\#$.** Steps 0 to 3 are the same with input $01\#$, ending at $(q_1, \#, 0z_0)$. $q_1$ has no move for # with 0 on top: the run stops and $01\#$ is rejected.

**Check.** On $011\#$: 2 pushes and 2 pops leave $z_0$, so the counts are $1 \times 2 = 2$ ones for 1 zero. On $01\#$ one 0 is left, because $1 < 2$. A program checked the machine against the language for every string up to length 8.

**Answer.** The DPDA above; it **accepts** $011\#$ in 5 moves and **rejects** $01\#$, stuck at $(q_1, \#, 0z_0)$.
:::

:::question Equal counts in the n ≠ m machine {#l21-q-trace-neq}
Trace the DPDA of L21-25 on $0011\#$ and on $00111\#$, and say which edge decides each.
:::

:::solution
**Given.** The DPDA of L21-25. Inputs $0011\#$ ($n = m = 2$) and $00111\#$ ($n = 2$, $m = 3$).

**Find.** Both runs and their outcomes.

**Method.** Take the one move that fits at each step.

**$0011\#$.** The first row pushes $z_0$; the second pushes the first 0.

| Step | Configuration | Why |
| :- | :- | :- |
| 0 | $(q_0, 0011\#, \varepsilon)$ | start |
| 1 | $(q_1, 0011\#, z_0)$ | $\varepsilon, \varepsilon \mid z_0$ |
| 2 | $(q_1, 011\#, 0z_0)$ | $0, z_0 \mid 0z_0$ |
| 3 | $(q_1, 11\#, 00z_0)$ | $0, 0 \mid 00$ |
| 4 | $(q_2, 1\#, 0z_0)$ | $1, 0 \mid \varepsilon$ |
| 5 | $(q_2, \#, z_0)$ | $1, 0 \mid \varepsilon$ |

In $q_2$ with # next and $z_0$ on top there is no move: $\#, 0 \mid \varepsilon$ needs a 0 and $1, z_0 \mid z_0$ needs a 1. **Rejected**.

**$00111\#$.** The same six moves, with one more 1 still unread, end at $(q_2, 1\#, z_0)$: two pushes of 0, then two pops by the first two 1s. Then $1, z_0 \mid z_0$ gives $(q_5, \#, z_0)$, and $\#, z_0 \mid \varepsilon$ gives $(q_6, \varepsilon, \varepsilon)$. **Accepted** in 7 moves.

**Check.** $0011\#$ has $n = m$, which the language excludes, and the machine has no edge for "# with nothing left to pop": that missing edge is the rejection. $00111\#$ has $m - n = 3 - 2 = 1$ extra 1, read in $q_5$.

**Answer.** $0011\#$ is **rejected**, because $q_2$ has no move for # with $z_0$ on top. $00111\#$ is **accepted**, decided by $1, z_0 \mid z_0$, the edge into $q_5$.
:::

:::question An even palindrome {#l21-q-pal-even}
Give an accepting branch of the palindrome NPDA on $abba$, and say which edge to $q_2$ it uses and why the odd guesses fail.
:::

:::solution
**Given.** The NPDA of L21-16. Input $abba$, of length 4.

**Find.** An accepting branch; the middle edge used; why odd guesses fail.

**Method.** The length is even, so the middle is between the second and third letters: push 2 letters, guess with $\varepsilon, \varepsilon \mid \varepsilon$, then pop 2.

The first row pushes $z_0$; the second pushes $a$.

| Step | Configuration | Why |
| :- | :- | :- |
| 0 | $(q_0, abba, \varepsilon)$ | start |
| 1 | $(q_1, abba, z_0)$ | push $z_0$ |
| 2 | $(q_1, bba, az_0)$ | $a, z_0 \mid az_0$ |
| 3 | $(q_1, ba, baz_0)$ | $b, a \mid ba$ |
| 4 | $(q_2, ba, baz_0)$ | guess: $\varepsilon, \varepsilon \mid \varepsilon$ |
| 5 | $(q_2, a, az_0)$ | $b, b \mid \varepsilon$ |
| 6 | $(q_2, \varepsilon, z_0)$ | $a, a \mid \varepsilon$ |
| 7 | $(q_3, \varepsilon, z_0)$ | $\varepsilon, z_0 \mid z_0$: accept |

An odd guess skips one letter, so it compares a first part and a second part whose lengths add up to 3, not 4. The two parts differ in length by 1, and the shorter one runs out first. For example, after pushing $ab$, skipping the third letter $b$ leaves $a$ to match against $b$ on top: it fails.

**Check.** The pushed $ab$ comes off as $b$, $a$, matching the second half $ba$. The guess moved no input: step 4 keeps the unread input $ba$.

**Answer.** The branch above **accepts** $abba$ in 7 moves, using the even guess **$\varepsilon, \varepsilon \mid \varepsilon$** after 2 letters. Every odd guess leaves halves of different lengths, so it fails.
:::

:::question Why the palindromes need a guess {#l21-q-why-guess}
A classmate claims that a DPDA could accept the palindromes over $\{a, b\}$ by pushing letters and starting to pop "at the right moment". Using the inputs $abba$ and $abbaabba$, explain why no fixed rule can choose that moment.
:::

:::solution
**Answer.** A deterministic machine that has read the same letters must be in the same situation, whatever comes next. But for $abba$ the popping must start after 2 letters, and for $abbaabba$, which begins with the same 2 letters, it must not.

**Why.**

1. Both inputs start with $ab$. After reading $ab$, a DPDA has done the same moves on both, so it is in the same state with the same stack.
2. For $abba$ the middle is after 2 letters: the machine must now start popping to match $ba$ against the pushed $ab$.
3. For $abbaabba$ the middle is after 4 letters. If the machine starts popping after $ab$, it compares $baabba$ with a stack of 2 letters and fails on a string that is a palindrome.
4. So any rule that pops after $ab$ is wrong on $abbaabba$. Any rule that keeps pushing is wrong on $abba$, unless it can later undo the choice, and a deterministic machine has no second branch to fall back on.
5. This is the intuition of L21-17, shown on two strings; the full proof that no DPDA exists is longer and not part of the course.

**Common wrong answer.** "Pop when the next letter equals the top of the stack." On $abba$ that starts popping at the second $b$, which is right. But on the palindrome $aabaa$ it starts popping at the second $a$, after 1 letter, while the middle is the $b$ at position 3; the run then fails on a string it should accept.
:::

:::question Where does each language sit? {#l21-q-hierarchy}
Place each language in the hierarchy of L21-26 (regular, DCFL but not regular, CFL but not DCFL), with a reason: **(a)** $\{0^n \mid n \ge 0\}$; **(b)** $\{0^n1^m \mid n, m \ge 1, n \ne m\}$; **(c)** the palindromes over $\{a, b\}$ of even length.
:::

:::solution
**Given.** The three classes and the machines of this chapter.

**Find.** The ring of each language and the reason.

**Method.** Find a machine of the smallest kind that accepts the language, and a reason it does not fit the ring inside.

1. **(a)** The regular expression $0^*$ describes it, so it is **regular**.
2. **(b)** The DPDA of L21-25 accepts it, so it is a DCFL. It is not regular. Suppose it were. Regular languages are closed under complement and intersection (page A), so the strings of $0^+1^+$ outside it, $\{0^n1^n \mid n \ge 1\}$, would be regular too. Page A's pumping lemma shows they are not. So it is **DCFL but not regular**.
3. **(c)** The NPDA of L21-16 without the two odd guesses accepts it, so it is a CFL. A DPDA would face the same problem as for all palindromes. The inputs $abba$ and $abbaabba$ agree on their first 2 letters but need the middle at different places. So it is **CFL but not DCFL**, at the level of the slides' intuition.

**Check.** The rings nest: (a) is also a DCFL and a CFL, as every regular language is; only its smallest ring is asked for.

**Answer.** (a) **Regular**. (b) **DCFL, not regular**. (c) **CFL, not a DCFL**.
:::

:::question Why the end marker removes the conflict {#l21-q-end-marker}
Suppose the DPDA of L21-12 had no end marker, and the edge from $q_0$ to $A$ were $\varepsilon, z_0 \mid z_0$ instead of $\#, z_0 \mid z_0$. Is the machine still deterministic? What does the marker change?
:::

:::solution
**Answer.** No. In $q_0$ with $z_0$ on top, the new ε edge competes with the input move $0, z_0 \mid 0z_0$, which breaks condition 2. With the marker, that edge reads #, a symbol no other move of $q_0$ reads, so the conflict disappears.

**Why.**

1. In $q_0$ with $z_0$ on top, the original machine has $0, z_0 \mid 0z_0$ and $\#, z_0 \mid z_0$: different inputs, no conflict.
2. With $\varepsilon, z_0 \mid z_0$ in place of the second, $\delta(q_0, \varepsilon, z_0) \ne \emptyset$ while $\delta(q_0, 0, z_0) \ne \emptyset$: condition 2 fails.
3. This is exactly the left machine of L21-4, whose edge $\varepsilon, z_0 \mid \varepsilon$ in $S$ clashed with $0, z_0 \mid 0z_0$.
4. On input $00\#$, say, the original machine at $(q_0, 00\#, z_0)$ has one move, reading 0; the changed machine would also be offered the jump to $A$ there.

**Common wrong answer.** "The marker is only there to make traces easier to read." It is what lets the machine say "the input has ended" without an ε move that would compete with reading more input.
:::

## Practice sheet problems {slides:none} {#l21-practice-sheets}

These problems apply the chapter’s methods to the tutorial sheets and practice banks.

:::question Does the first PDA have conflicting moves? {#l21-q-t9-1a}
From Tutorial 9, Question 1a. Determine whether the given PDA is deterministic. Verify the definition or identify a violating rule.

$P_1=(\{q_0,q_1,q_2\},\{0,1\},\{0,1,Z_0\},\delta,q_0,Z_0,\{q_2\})$ with the moves shown in the table.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $0$ | $Z_0$ | $q_0$ | $0Z_0$ |
| $q_0$ | $1$ | $Z_0$ | $q_0$ | $1Z_0$ |
| $q_0$ | $0$ | $0$ | $q_0$ | $00$ |
| $q_0$ | $1$ | $0$ | $q_0$ | $10$ |
| $q_0$ | $0$ | $1$ | $q_0$ | $01$ |
| $q_0$ | $1$ | $1$ | $q_0$ | $11$ |
| $q_0$ | $\varepsilon$ | $Z_0$ | $q_1$ | $Z_0$ |
| $q_0$ | $\varepsilon$ | $0$ | $q_1$ | $0$ |
| $q_0$ | $\varepsilon$ | $1$ | $q_1$ | $1$ |
| $q_1$ | $0$ | $0$ | $q_1$ | $\varepsilon$ |
| $q_1$ | $1$ | $1$ | $q_1$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z_0$ | $q_2$ | $Z_0$ |
:::

:::solution
**Given.** $P_1=(\{q_0,q_1,q_2\},\{0,1\},\{0,1,Z_0\},\delta,q_0,Z_0,\{q_2\})$ with the moves shown in the table.

**Find.** Determine whether the PDA is deterministic. Verify the definition or identify a violating rule.

**Method.** First look for two destinations on the same state, input and top. Then check for a choice between an empty-input move and a reading move for the same state and top.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $0$ | $Z_0$ | $q_0$ | $0Z_0$ |
| $q_0$ | $1$ | $Z_0$ | $q_0$ | $1Z_0$ |
| $q_0$ | $0$ | $0$ | $q_0$ | $00$ |
| $q_0$ | $1$ | $0$ | $q_0$ | $10$ |
| $q_0$ | $0$ | $1$ | $q_0$ | $01$ |
| $q_0$ | $1$ | $1$ | $q_0$ | $11$ |
| $q_0$ | $\varepsilon$ | $Z_0$ | $q_1$ | $Z_0$ |
| $q_0$ | $\varepsilon$ | $0$ | $q_1$ | $0$ |
| $q_0$ | $\varepsilon$ | $1$ | $q_1$ | $1$ |
| $q_1$ | $0$ | $0$ | $q_1$ | $\varepsilon$ |
| $q_1$ | $1$ | $1$ | $q_1$ | $\varepsilon$ |
| $q_1$ | $\varepsilon$ | $Z_0$ | $q_2$ | $Z_0$ |

1. Each same-input entry has one result.
2. From $q_0$ with top $Z_0$ and next symbol 0, one move reads 0 and pushes $0Z_0$. The other move reads nothing, moves to $q_1$ and leaves $Z_0$. There are conflicts for the other two stack tops at $q_0$ as well, since each has a pop-free empty move and both reading moves.

**Check.** On input $00$, the initial configuration offers both choices. One gives $(q_0,0,0Z_0)$ and the other gives $(q_1,00,Z_0)$.

**Answer.** **Nondeterministic.** At the initial stack top a reading move competes with an empty-input move.
:::

:::question Check the two-state PDA for determinism {#l21-q-t9-1b}
From Tutorial 9, Question 1b. Determine whether the given PDA is deterministic. Verify the definition or identify a violating rule.

$P_2=(\{q_0,q_1\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_1\})$ with the moves shown in the table.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $0$ | $Z$ | $q_1$ | $Z$ |
| $q_0$ | $1$ | $Z$ | $q_0$ | $XZ$ |
| $q_0$ | $0$ | $X$ | $q_0$ | $\varepsilon$ |
| $q_0$ | $1$ | $X$ | $q_0$ | $XX$ |
| $q_1$ | $0$ | $Z$ | $q_1$ | $YZ$ |
| $q_1$ | $1$ | $Z$ | $q_0$ | $Z$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_1$ | $\varepsilon$ |
:::

:::solution
**Given.** $P_2=(\{q_0,q_1\},\{0,1\},\{X,Y,Z\},\delta,q_0,Z,\{q_1\})$ with the moves shown in the table.

**Find.** Determine whether the PDA is deterministic. Verify the definition or identify a violating rule.

**Method.** First look for two destinations on the same state, input and top. Then check for a choice between an empty-input move and a reading move for the same state and top.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q_0$ | $0$ | $Z$ | $q_1$ | $Z$ |
| $q_0$ | $1$ | $Z$ | $q_0$ | $XZ$ |
| $q_0$ | $0$ | $X$ | $q_0$ | $\varepsilon$ |
| $q_0$ | $1$ | $X$ | $q_0$ | $XX$ |
| $q_1$ | $0$ | $Z$ | $q_1$ | $YZ$ |
| $q_1$ | $1$ | $Z$ | $q_0$ | $Z$ |
| $q_1$ | $0$ | $Y$ | $q_1$ | $YY$ |
| $q_1$ | $1$ | $Y$ | $q_1$ | $\varepsilon$ |

1. The defined state-top pairs are $(q_0,Z)$, $(q_0,X)$, $(q_1,Z)$ and $(q_1,Y)$. Each has one move on 0 and one on 1. The other state-top pairs have no moves.
2. No row has empty input, so the empty-versus-read conflict is impossible.

**Check.** At $(q_0,01,Z)$, only the move on 0 applies, giving $(q_1,1,Z)$. Taking the next letter then gives $(q_0,\varepsilon,Z)$. The two different arrows from a state-top pair require different next symbols.

**Answer.** **Deterministic.** Both conditions hold for all state-top pairs.
:::

:::question Check a PDA with empty-input moves {#l21-q-t9-1c}
From Tutorial 9, Question 1c. Determine whether the given PDA is deterministic. Verify the definition or identify a violating rule.

$P_3=(\{p,q\},\{0,1\},\{X,Z_0\},\delta,q,Z_0)$ with the moves shown in the table. The sheet omits a final-state set, which the determinism test does not need.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $1$ | $Z_0$ | $q$ | $XZ_0$ |
| $q$ | $1$ | $X$ | $q$ | $XX$ |
| $q$ | $0$ | $X$ | $p$ | $X$ |
| $q$ | $\varepsilon$ | $X$ | $q$ | $\varepsilon$ |
| $p$ | $1$ | $X$ | $p$ | $\varepsilon$ |
| $p$ | $0$ | $Z_0$ | $q$ | $Z_0$ |
:::

:::solution
**Given.** $P_3=(\{p,q\},\{0,1\},\{X,Z_0\},\delta,q,Z_0)$ with the moves shown in the table. The sheet omits a final-state set, which the determinism test does not need.

**Find.** Determine whether the PDA is deterministic. Verify the definition or identify a violating rule.

**Method.** First look for two destinations on the same state, input and top. Then check for a choice between an empty-input move and a reading move for the same state and top.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $1$ | $Z_0$ | $q$ | $XZ_0$ |
| $q$ | $1$ | $X$ | $q$ | $XX$ |
| $q$ | $0$ | $X$ | $p$ | $X$ |
| $q$ | $\varepsilon$ | $X$ | $q$ | $\varepsilon$ |
| $p$ | $1$ | $X$ | $p$ | $\varepsilon$ |
| $p$ | $0$ | $Z_0$ | $q$ | $Z_0$ |

1. Each same-input entry has a single outcome.
2. In state $q$ with top $X$, however, the machine may pop on empty input. With that same state and top it may instead read 0 or 1. Either reading rule exhibits the conflict.

**Check.** Reading the first 1 of $10$ reaches $(q,0,XZ_0)$. It can go to $(p,\varepsilon,XZ_0)$ by reading 0, or to $(q,0,Z_0)$ by the empty-input pop.

**Answer.** **Nondeterministic.** The empty move at $(q,X)$ competes with a reading move.
:::

:::question Match then check parity {#l21-q-t9-2a}
From Tutorial 9, Question 2a. $\{0^n1^{m+n}1^m\mid m,n\ge0\}$. Give a deterministic pushdown automaton for the language.
:::

:::solution
**Given.** $\{0^n1^{m+n}1^m\mid m,n\ge0\}$.

**Find.** Give a deterministic pushdown automaton for the language.

**Method.** Use a marker after the binary word to finish in a separate decision state.

The two runs of 1 are adjacent, so their combined length is $n+2m$. In $q$ stack markers count the leading zeros. In $r$ each matching 1 pops a marker. A first surplus 1 puts the run in $o$ for odd surplus. Further ones toggle $o$ and $e$. In $q$ or $r$ an exposed $Z$ permits an end with zero surplus. In $e$ the positive surplus is even. There are no zero moves after any 1. The displayed machine reads the binary word followed by $\#$. Its input rows are single-valued. The only empty moves, when present, are bookkeeping states with no reading rows.

Start in $q$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $0$ | $Z$ | $q$ | $XZ$ |
| $q$ | $0$ | $X$ | $q$ | $XX$ |
| $q$ | $1$ | $X$ | $r$ | $\varepsilon$ |
| $r$ | $1$ | $X$ | $r$ | $\varepsilon$ |
| $q$ | $1$ | $Z$ | $o$ | $Z$ |
| $r$ | $1$ | $Z$ | $o$ | $Z$ |
| $o$ | $1$ | $Z$ | $e$ | $Z$ |
| $e$ | $1$ | $Z$ | $o$ | $Z$ |
| $q$ | $\#$ | $Z$ | $f$ | $Z$ |
| $r$ | $\#$ | $Z$ | $f$ | $Z$ |
| $e$ | $\#$ | $Z$ | $f$ | $Z$ |

Start in $q$ with $0111\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $q$, $111\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $0111\#$ | $Z$ | Start | Initial configuration |
| $q$ | $111\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $11\#$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $o$ | $1\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |
| $e$ | $\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |
| $f$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $011\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $q$, $11\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $011\#$ | $Z$ | Start | Initial configuration |
| $q$ | $11\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $r$ | $1\#$ | $Z$ | $1, X / \varepsilon$ | Read next symbol, with stack change |
| $o$ | $\#$ | $Z$ | $1, Z / Z$ | Read next symbol, stack held |

This branch stops without satisfying acceptance.

**Check.** $0111$ has $n=1$ and surplus $3-1=2$. In $011$ the surplus is $2-1=1$.

**Answer.** The displayed DPDA accepts the requested words under the end-marker convention.
:::

:::question Compare zero count with twice the one count {#l21-q-t9-2b}
From Tutorial 9, Question 2b. $\{w\in\{0,1\}^*\mid \#_0(w)<2\#_1(w)\}$. Give a deterministic pushdown automaton for the language.
:::

:::solution
**Given.** $\{w\in\{0,1\}^*\mid \#_0(w)<2\#_1(w)\}$.

**Find.** Give a deterministic pushdown automaton for the language.

**Method.** Use a marker after the binary word to finish in a separate decision state.

Positive balance means $2\#_1(w)-\#_0(w)>0$. Above $Z$, copies of $X$ store positive units and copies of $Y$ store negative units. A 0 subtracts one unit. A 1 adds a unit on its reading move and a second unit on the forced empty-input move from $u$. Addition cancels $Y$ or pushes $X$ and subtraction cancels $X$ or pushes $Y$. The end marker checks for top $X$ once the update has finished. The displayed machine reads the binary word followed by $\#$. Its input rows are single-valued. The only empty moves, when present, are bookkeeping states with no reading rows.

Start in $q$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $q$ | $1$ | $Z$ | $u$ | $XZ$ |
| $q$ | $0$ | $Z$ | $q$ | $YZ$ |
| $u$ | $\varepsilon$ | $Z$ | $q$ | $XZ$ |
| $q$ | $1$ | $X$ | $u$ | $XX$ |
| $q$ | $0$ | $X$ | $q$ | $\varepsilon$ |
| $u$ | $\varepsilon$ | $X$ | $q$ | $XX$ |
| $q$ | $1$ | $Y$ | $u$ | $\varepsilon$ |
| $q$ | $0$ | $Y$ | $q$ | $YY$ |
| $u$ | $\varepsilon$ | $Y$ | $q$ | $\varepsilon$ |
| $q$ | $\#$ | $X$ | $f$ | $X$ |

Start in $q$ with $0101\#$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $q$, $101\#$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $0101\#$ | $Z$ | Start | Initial configuration |
| $q$ | $101\#$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $u$ | $01\#$ | $Z$ | $1, Y / \varepsilon$ | Read next symbol, with stack change |
| $q$ | $01\#$ | $XZ$ | $\varepsilon, Z / XZ$ | Empty move, with stack change |
| $q$ | $1\#$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $u$ | $\#$ | $XZ$ | $1, Z / XZ$ | Read next symbol, with stack change |
| $q$ | $\#$ | $XXZ$ | $\varepsilon, X / XX$ | Empty move, with stack change |
| $f$ | $\varepsilon$ | $XXZ$ | $\#, X / X$ | Read next symbol, stack held |

The run accepts.

Start in $q$ with $00\#$ unread and $Z$ on the stack. After the first move $0, Z / YZ$, the state is $q$, $0\#$ remains, and the stack is $YZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $q$ | $00\#$ | $Z$ | Start | Initial configuration |
| $q$ | $0\#$ | $YZ$ | $0, Z / YZ$ | Read next symbol, with stack change |
| $q$ | $\#$ | $YYZ$ | $0, Y / YY$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance.

**Check.** $0101$ has balance $4-2=2$. $00$ has balance $0-2=-2$. A tie exposes $Z$ and also rejects.

**Answer.** The displayed DPDA accepts the requested words under the end-marker convention.
:::

:::question Match the outside zeros, including an empty middle {#l21-q-t9-2c}
From Tutorial 9, Question 2c. $\{0^n1^m0^n\mid n,m\text{ are arbitrary}\}$, using nonnegative exponents. Give a deterministic pushdown automaton for the language.
:::

:::solution
**Given.** $\{0^n1^m0^n\mid n,m\text{ are arbitrary}\}$, using nonnegative exponents.

**Find.** Give a deterministic pushdown automaton for the language.

**Method.** Use a marker after the binary word to finish in a separate decision state.

In $e,o$ the machine has seen only zeros. It pushes one marker per zero and tracks their parity. If the input ends during that phase, there has been no middle block, so an even count is necessary and sufficient. If a 1 arrives, $r$ skips the middle ones. The first trailing zero starts the pop phase $t$. With a nonempty middle, exposing $Z$ at the end in $r$ or $t$ means the exterior zero counts match. In particular $r$ with $Z$ accepts a word consisting just of ones. The displayed machine reads the binary word followed by $\#$. Its input rows are single-valued. The only empty moves, when present, are bookkeeping states with no reading rows.

Start in $e$ with $Z$ on the stack. The final states are $f$. Accept by final state with input exhausted. The stack top is on the left. A row reads the indicated input and replaces the indicated top. An empty read consumes no input. Unlisted moves are unavailable.

| State | Read | Top | Next | Replacement |
| :- | :- | :- | :- | :- |
| $e$ | $0$ | $Z$ | $o$ | $XZ$ |
| $e$ | $0$ | $X$ | $o$ | $XX$ |
| $o$ | $0$ | $X$ | $e$ | $XX$ |
| $e$ | $1$ | $Z$ | $r$ | $Z$ |
| $e$ | $1$ | $X$ | $r$ | $X$ |
| $o$ | $1$ | $X$ | $r$ | $X$ |
| $r$ | $1$ | $Z$ | $r$ | $Z$ |
| $r$ | $1$ | $X$ | $r$ | $X$ |
| $r$ | $0$ | $X$ | $t$ | $\varepsilon$ |
| $t$ | $0$ | $X$ | $t$ | $\varepsilon$ |
| $e$ | $\#$ | $Z$ | $f$ | $Z$ |
| $e$ | $\#$ | $X$ | $f$ | $X$ |
| $r$ | $\#$ | $Z$ | $f$ | $Z$ |
| $t$ | $\#$ | $Z$ | $f$ | $Z$ |

Start in $e$ with $00100\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $o$, $0100\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $e$ | $00100\#$ | $Z$ | Start | Initial configuration |
| $o$ | $0100\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $e$ | $100\#$ | $XXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $r$ | $00\#$ | $XXZ$ | $1, X / X$ | Read next symbol, stack held |
| $t$ | $0\#$ | $XZ$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $t$ | $\#$ | $Z$ | $0, X / \varepsilon$ | Read next symbol, with stack change |
| $f$ | $\varepsilon$ | $Z$ | $\#, Z / Z$ | Read next symbol, stack held |

The run accepts.

Start in $e$ with $000\#$ unread and $Z$ on the stack. After the first move $0, Z / XZ$, the state is $o$, $00\#$ remains, and the stack is $XZ$.

| State | Unread input | Stack | Move just taken | Why |
| :- | :- | :- | :- | :- |
| $e$ | $000\#$ | $Z$ | Start | Initial configuration |
| $o$ | $00\#$ | $XZ$ | $0, Z / XZ$ | Read next symbol, with stack change |
| $e$ | $0\#$ | $XXZ$ | $0, X / XX$ | Read next symbol, with stack change |
| $o$ | $\#$ | $XXXZ$ | $0, X / XX$ | Read next symbol, with stack change |

This branch stops without satisfying acceptance.

**Check.** $00100$ has two zeros on each side of its 1. The all-zero word $000$ has odd length, so it cannot be written as $0^{2n}$.

**Answer.** The displayed DPDA accepts the requested words under the end-marker convention.
:::

:::question Determinism for two palindrome-related languages {#l21-q-cp-23}
From Practice Questions on CFG/PDA, Question 23. $L_1=\{ww^R\mid w\in\{a,b\}^*\}$ and $L_2=\{ww^Rx\mid w,x\in\{0,1\}^*\}$. Here $w^R$ is the reverse of $w$. Which of the languages are deterministic context-free? Give reasons.
:::

:::solution
**Given.** $L_1=\{ww^R\mid w\in\{a,b\}^*\}$ and $L_2=\{ww^Rx\mid w,x\in\{0,1\}^*\}$. Here $w^R$ is the reverse of $w$.

**Find.** Which of the languages are deterministic context-free? Give reasons.

**Method.** Use the empty choice in the second language. For the first, test a prefix and the full word with the same hypothetical deterministic machine.

1. Choose $w=\varepsilon$ in $L_2$. Every binary word $x$ is then in $L_2$, and the definition contains only binary words. A DFA with one initial final state and a loop on each binary symbol suffices.

| State | 0 | 1 |
| :- | :- | :- |
| $q$ | $q$ | $q$ |

2. Suppose a final-state DPDA $D$ accepts $L_1$. Its two determinism conditions imply that a run on a prefix agrees with the run on any extension until that prefix is consumed and any following forced empty moves taken. In particular, if a prefix accepts, the longer run can visit that final configuration before consuming its next input letter.
3. Build an NPDA that simulates $D$ on letters $a,b$ and treats one fresh separator $\#$ separately. It may consume $\#$ exactly while the simulated state is final, linking to a second copy of the same control and keeping the stack. Otherwise each copy has the old moves. Accept in the second copy under the old final-state condition. Therefore it accepts exactly $u\# v$ for which both $u$ and $uv$ are even palindromes. One direction follows by projecting both accepting prefixes. The other follows by taking the marker transition at the shared accepting configuration from step 2.
4. Restrict by the regular form $a^+bb a^+\# bb a^+$. In a word $a^i bb a^j\# bb a^k$ from this form, the prefix condition forces $i=j$. The full palindrome condition forces $i=k$. With those equalities, the full length is even exactly when the common count is even. Thus the restricted language consists of three equal positive even runs separated by the displayed markers.
5. That restricted language is not context-free. For any candidate pumping length $p$ choose an even $N>p$ and take $a^Nbb a^N\#bb a^N$. If either pumped segment contains a marker letter $b$ or $\#$, pumping down changes the fixed marker count. Otherwise the segments consist of $a$ letters. The window of length at most $p$ cannot span all three runs. Pumping down decreases a touched run and leaves at least one at $N$. This violates equality. The contradiction rules out $D$.

**Common wrong answer.** Treating $w$ as a required nonempty palindrome prefix overlooks the star in the sheet. For $L_1$, showing a nondeterministic pushdown automaton uses a choice falls short of ruling out all DPDAs.

**Check.** For the prefix/full test, $aabbaa\#bbaa$ passes both conditions. Changing only the last run to $a$ keeps the prefix even and palindromic while making the whole word nonpalindromic. For $L_2$, the DFA stays at its final state on $01$. A nonbinary symbol such as $a$ is outside its input alphabet.

**Answer.** **Only $L_2$ is deterministic context-free.**
:::

## Quick Revision: Determinism in PDAs {slides:none} {#l21-rev-dpda}

:::recap The definition {#l21-rev-def}
- A DPDA has ==at most one== move in every situation; ε moves are allowed only when no ==input move== competes. [DPDA](#l21-dpda-definition)
- Condition 1: $\delta(q, a, X)$ has ==at most one element==. Condition 2: if $\delta(q, \varepsilon, X) \ne \emptyset$ then ==$\delta(q, a, X) = \emptyset$== for every $a \in \Sigma$. [Conditions](#l21-conditions)
- The left machine of L21-4 breaks condition ==2== in $S$ with $z_0$ on top. [Two machines](#l21-two-machines)
- The end marker ==#== lets a DPDA detect the end of the input without an ε move. [End marker](#l21-end-marker)
:::

:::recap The examples {#l21-rev-examples}
| Machine | Accepts | Rejects | Where |
| :- | :- | :- | :- |
| DPDA for $0^p1^p$ | ==$0011\#$== in 6 moves, $\#$ | $001\#$, $011\#$ | [0p1p](#l21-dpda-0p1p-runs) |
| palindrome NPDA | $abbba$ in 7 moves | $abab$: all ==9== branches fail | [Palindromes](#l21-palindrome-npda) |
| DPDA for $n \ne m$ | $0001\#$ in ==8== moves, $0111\#$ in 6 | $01\#$, $0\#$, $1\#$ | [n ≠ m](#l21-dpda-neq-runs) |
:::

:::recap The classes {#l21-rev-classes}
- DCFLs are the languages of ==DPDAs==; $\{0^p1^p\}$ is a DCFL. [DCFL](#l21-dcfl)
- NFAs and DFAs have equal power; ==NPDAs== are more powerful than DPDAs. [Power](#l21-power)
- Regular ==$\subsetneq$== DCFL $\subsetneq$ CFL, with the palindromes a CFL that is not a ==DCFL==. [Hierarchy](#l21-hierarchy)
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| deterministic PDA | DPDA; DPDAs; deterministic pushdown automaton | #l21-dpda-definition | A PDA with at most one move in every situation; ε moves are allowed only when no input move competes with them. |
| nondeterministic PDA | NPDA; NPDAs | #l21-power | A PDA that may have several moves in one situation and accepts if some branch accepts. |
| ε move | ε moves; ε-transition; ε-transitions | #l21-dpda-definition | A PDA move that reads no input symbol. |
| conflict | conflicts | #l21-dpda-definition | Two moves that can both fire in the same state, with the same top symbol, one of them reading nothing or both reading the same input. |
| end marker | right-end marker; # | #l21-end-marker | The symbol # written after every input, so that a DPDA can detect the end of the input by reading it. |
| deterministic context-free language | DCFL; DCFLs | #l21-dcfl | A language accepted by some DPDA. |
| palindrome | palindromes | #l21-power | A string that reads the same forwards and backwards, such as abba. |
| guess the middle | | #l21-palindrome-npda | The nondeterministic choice of the palindrome NPDA of where the first half ends. |
| simulated efficiently | | #l21-why-dpda | Run by a program that follows the one branch of a DPDA, reading each input symbol once. |
| at most one move | | #l21-conditions | The DPDA condition that $\delta(q, a, X)$ has at most one element for every state, input or ε, and top symbol. |
| hierarchy | | #l21-hierarchy | Regular languages inside DCFLs inside CFLs, each containing languages the one inside does not. |
| odd guess | | #l21-palindrome-npda | The palindrome NPDA's move that skips one middle letter, for odd-length strings. |
| even guess | | #l21-palindrome-npda | The palindrome NPDA's ε move to the popping state, for even-length strings. |
| stuck | | #l21-dpda-0p1p-runs | A run with no move left before acceptance; for a DPDA this rejects the input. |
:::
