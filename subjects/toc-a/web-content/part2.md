# Non-Determinism in Finite Automata {slides:L4-1} {#l4-non-determinism-in-finite-automata}

A deterministic finite automaton (DFA) from [part 1](#l1-dfa-formal-definition) has exactly one move for every state and every symbol, so its run on a string is one fixed path. Designing a DFA can be hard for exactly that reason: the machine must always know, symbol by symbol, everything it will need later. This chapter relaxes the rule. A nondeterministic finite automaton (NFA) may have several moves, or none, and may even move without reading anything. It accepts a string when at least one of its possible paths ends in an accept state.

## What Non-Determinism Means {slides:L4-2} {#l4-nondeterminism}

Suppose you want a machine for "the strings over $\{0, 1\}$ whose third last symbol is 1". Reading left to right, a DFA cannot know which 1 will turn out to be the third last, so it must remember the last three symbols at all times. A guessing machine is simpler: whenever it reads a 1, it may guess "this is the third last symbol" and then check that exactly two more symbols follow.

:::keyidea Non-determinism
A nondeterministic machine may have several possible moves at once. It runs all of them side by side, and it accepts when any one of them leads to an accept state.
:::

[Slide 2](#slide:L4-2) lists the four changes from a DFA.

1. **Several moves, or none.** From a state $q$ on an input symbol $a$, the automaton can go to $k$ states, with $k \ge 0$. With $k = 0$ the path simply stops there; with $k = 2$ it splits in two. A DFA always has $k = 1$.
2. **Paths run side by side.** The slide writes: **computation executes simultaneously along each of these computation paths.** A **computation path** is one sequence of choices, one move at each step. Think of it like this: at every choice the machine makes copies of itself, one per choice, and each copy carries on alone.
3. **Moves on ε.** Transitions can also be labelled by the empty string $\varepsilon$. On an **ε move** the automaton changes state **without reading an input bit**: the next input symbol stays unread. (The slides draw $\varepsilon$ with the glyph ∈; on these slides it always means the empty string, never "is a member of".)
4. **Acceptance by some path.** The slide writes: **Automaton accepts its input if one of the computation paths leads to an accept state.** Other paths may stop or end in non-accept states; one good path is enough.

## An NFA with an ε Move {slides:L4-3} {#l4-abc-nfa}

[Slide 3](#slide:L4-3) draws a first NFA, with states A, B and C; A is the start state and C the only accept state. {{fig:l4-abc}} redraws it.

:::diagram l4-abc
The NFA of L4-3: A loops on 0 and 1 and goes to B on 1; B goes to C on $\varepsilon$; C loops on 0 and 1, goes back to B on 0 and to A on 1.
:::

:::explain
Start at A, where the arrow from nowhere enters. A has two moves on 1: the loop back to A and the edge to B, so reading a 1 in A splits the path. Follow the edge labelled $\varepsilon$ from B to the double circle C: a copy in B also stands in C at once, without reading anything. Find the state that has no move on 0 or 1 of its own: B, whose only edge is the $\varepsilon$ move.
:::

The slide reads off three facts.

- **Zero, one or many moves.** $\delta(A, 0) = \{A\}$ is one move. $\delta(A, 1) = \{A, B\}$ is two. $\delta(B, 0) = \emptyset$, the empty set, is none: a path that is in B and reads 0 stops. The slide writes this last one as "{} or ϕ"; both mean the empty set.
- **Labels come from $\Sigma_\varepsilon$.** Every edge label is an input symbol or $\varepsilon$. The slide writes **$\Sigma_\varepsilon = \Sigma \cup \{\varepsilon\}$**; here $\Sigma = \{0, 1\}$, so $\Sigma_\varepsilon = \{0, 1, \varepsilon\}$.
- **An ε move keeps both states.** The slide says that with an $\varepsilon$ edge from $q_i$ to $q_j$ the automaton **simultaneously moves to the states $q_i$ (i.e. stays at the same state) and $q_j$**, and writes $\delta(B, \varepsilon) \to \{B, C\}$.

That last line mixes two things. The transition function gives only the target of the edge: $\delta(B, \varepsilon) = \{C\}$, as in the formal definition of [Slide 5](#slide:L4-5). What the slide means is the set of states the machine can be in after following ε moves from B, staying put included: $\{B, C\}$. This set is called the **ε-closure** of B and is written $E(\{B\})$; part 3 uses it in the [subset construction](#l5-equivalence-of-nfa-and-dfa). These notes write $\delta(B, \varepsilon) = \{C\}$ and $E(\{B\}) = \{B, C\}$.

**Given.** The NFA of {{fig:l4-abc}} and the input $010$.

**Find.** The set of states the NFA can be in after each symbol, and whether it accepts.

**Method.** After each symbol, take every move on that symbol from every current state, then add every state reachable by ε moves.

1. **Start.** The NFA is in $\{A\}$; A has no ε move, so the set stays $\{A\}$.
2. **Read 0.** $\delta(A, 0) = \{A\}$, so the set is $\{A\}$.
3. **Read 1.** $\delta(A, 1) = \{A, B\}$. B has an ε move to C, so add C: the set is $\{A, B, C\}$.
4. **Read 0.** From A: $\{A\}$. From B: $\emptyset$, so that path stops. From C: $\{B, C\}$. Together $\{A\} \cup \emptyset \cup \{B, C\} = \{A, B, C\}$; B adds C again, which is already there. The set is $\{A, B, C\}$.

**Check.** One accepting path, written out: $A \xrightarrow{0} A \xrightarrow{1} B \xrightarrow{\varepsilon} C \xrightarrow{0} C$. It reads $0$, $1$, nothing, $0$, which is the input $010$, and it ends in the accept state C.

**Answer.** After the whole input the NFA can be in $\{A, B, C\}$, which contains the accept state C, so it **accepts** $010$.

Once a path reaches C it can stay there forever, because C loops on 0 and 1; and the only way to reach C is the edge $A \xrightarrow{1} B$ followed by the ε move. So this NFA accepts exactly the strings that contain at least one 1 (this description is an addition; the slide does not name the language).

:::widget fa-run preset=l4-abc input=010
Step through 010 and watch the lit states: after the 1, B and C light together because of the ε move. Then enter 00 and see that C never lights.
:::

## Computation of an NFA {slides:L4-4} {pin:l4-comp-tree} {#l4-computation-tree}

With several paths at once, a single line of states no longer describes a run. [Slide 4](#slide:L4-4) draws all the paths of one run as a tree: the root is the start state, each level is one symbol read, and a node with several children is a choice. Its NFA has states $q_1$ to $q_4$, drawn in {{fig:l4-tree-nfa}}.

:::diagram l4-tree-nfa
The NFA of L4-4: q1 loops on 0 and 1 and goes to q2 on 1; q2 goes to q3 on 0 or on $\varepsilon$; q3 goes to q4 on 1; q4 loops on 0 and 1 and accepts.
:::

:::explain
Start at $q_1$ and follow the chain to the right: $q_1$ to $q_2$ on 1, $q_2$ to $q_3$ on 0 or $\varepsilon$, and $q_3$ to the double circle $q_4$ on 1. The loops on $q_1$ and $q_4$ let any symbols come before and after. Find the edge with two labels, "$\varepsilon, 0$": it means $q_2$ may move to $q_3$ either by reading a 0 or by reading nothing.
:::

{{fig:l4-comp-tree}} redraws the slide's tree for the input $010110$.

:::diagram l4-comp-tree
The computation tree of the L4-4 NFA on 010110: one level per symbol read, each node a state, with the paths that reach the accept state q4 ending in green.
:::

:::explain
Start at the root $q_1$ and read the symbols down the left margin. At the first 1 the tree splits into three: $q_1$ by the loop, $q_2$ by the edge, and $q_3$ by the edge followed by the $\varepsilon$ move. A node with no child is a path that stopped, like the $q_3$ that reads 0. Find the green nodes on the bottom level: two of them are $q_4$, so two paths accept.
:::

**Given.** The NFA of {{fig:l4-tree-nfa}} and the input $010110$.

**Find.** The set of live states after each symbol, and the verdict.

**Method.** A state is **live** after a symbol when some path is in it at that point. Move every live state on the symbol, then add the ε moves; a state with no move on the symbol drops out.

Read the first two rows like this. Before any input the live set is $\{q_1\}$; $q_1$ has no ε move. Reading 0, $q_1$ loops, so the set stays $\{q_1\}$.

| Symbol read | Live states after it | Why |
| :- | :- | :- |
| none | $\{q_1\}$ | start state, no ε move |
| 0 | $\{q_1\}$ | $q_1 \xrightarrow{0} q_1$ |
| 1 | $\{q_1, q_2, q_3\}$ | $q_1 \xrightarrow{1} q_1$ and $q_1 \xrightarrow{1} q_2$; then $q_2 \xrightarrow{\varepsilon} q_3$ |
| 0 | $\{q_1, q_3\}$ | $q_1 \xrightarrow{0} q_1$; $q_2 \xrightarrow{0} q_3$; $q_3$ has no move on 0 |
| 1 | $\{q_1, q_2, q_3, q_4\}$ | $q_1 \xrightarrow{1} q_1, q_2$; $q_2 \xrightarrow{\varepsilon} q_3$; $q_3 \xrightarrow{1} q_4$ |
| 1 | $\{q_1, q_2, q_3, q_4\}$ | as the row above for $q_1$ and $q_3$; $q_2$ has no move on 1; $q_4$ loops |
| 0 | $\{q_1, q_3, q_4\}$ | $q_1 \xrightarrow{0} q_1$; $q_2 \xrightarrow{0} q_3$; $q_4$ loops; $q_3$ has no move on 0 |

After the last symbol $q_4$ is live, so the NFA **accepts** $010110$.

**Check.** Read one accepting path off the tree and test it against the diagram: $q_1 \xrightarrow{0} q_1 \xrightarrow{1} q_2 \xrightarrow{0} q_3 \xrightarrow{1} q_4 \xrightarrow{1} q_4 \xrightarrow{0} q_4$. Every step is an edge of {{fig:l4-tree-nfa}}, it reads $0, 1, 0, 1, 1, 0$, and it ends in $q_4$. A second one: $q_1 \xrightarrow{0} q_1 \xrightarrow{1} q_1 \xrightarrow{0} q_1 \xrightarrow{1} q_2 \xrightarrow{\varepsilon} q_3 \xrightarrow{1} q_4 \xrightarrow{0} q_4$.

**Answer.** The NFA **accepts $010110$**; the tree has two paths that end in $q_4$, one through $101$ and one through $11$.

A path reaches $q_4$ through $q_2 \xrightarrow{0} q_3$ when the input contains $101$, and through $q_2 \xrightarrow{\varepsilon} q_3$ when it contains $11$. So this NFA accepts the strings that contain $101$ or $11$ as a substring. The slide does not name the language; this description is an addition.

:::widget fa-run preset=l4-tree input=010110
Step through 010110 and compare the lit states with each row of the live-state table; then try 1001 and watch q4 never light.
:::

{pin:none}

:::pitfall Mistakes when tracing an NFA
- **Forgetting the ε moves after a symbol.** It is tempting to stop at the states the symbol leads to. On $011$, after the first 1 that gives $\{q_1, q_2\}$ and misses $q_3$. Then the second 1 cannot reach $q_4$, and the trace wrongly rejects $011$, which contains $11$.
- **Treating a stopped path as a reject of the whole input.** The $q_3$ that reads 0 has no move and stops. That ends one path only; the NFA still accepts if another path accepts.
:::

## The Formal Definition {slides:L4-5} {#l4-nfa-formal-definition}

The examples used three new ideas: sets of next states, ε moves and acceptance by some path. The formal definition writes them down with the same five parts as a DFA, and changes only the transition function. [Slide 5](#slide:L4-5) (repeated on [Slide 7](#slide:L4-7)) gives the 5 tuple $N = (Q, \Sigma, \delta, q_0, F)$:

- $Q$: a finite set of states;
- $\Sigma$: the input alphabet;
- $\delta: Q \times \Sigma_\varepsilon \to 2^Q$: the transition function;
- $q_0 \in Q$: the start state;
- $F \subseteq Q$: the set of accept states.

$2^Q$ is the **power set** of $Q$, the set of all subsets of $Q$. So $\delta(q, a)$ is a set of states: empty for no move, one state for one move, several for a choice. For $Q = \{A, B, C\}$ the power set has $2 \times 2 \times 2 = 8$ members, from $\emptyset$ to $\{A, B, C\}$. And $\delta$ takes a symbol of $\Sigma_\varepsilon$, so $\delta(q, \varepsilon)$ is the set of ε moves from $q$.

Unlike a DFA's $\delta: Q \times \Sigma \to Q$, which gives exactly one state for each symbol, an NFA's $\delta$ gives any number of states, and also has a column for $\varepsilon$. The NFA of {{fig:l4-abc}} is $(\{A, B, C\}, \{0, 1\}, \delta, A, \{C\})$, with $\delta$ in this table:

| $\delta$ | $0$ | $1$ | $\varepsilon$ |
| :- | :- | :- | :- |
| A | $\{A\}$ | $\{A, B\}$ | $\emptyset$ |
| B | $\emptyset$ | $\emptyset$ | $\{C\}$ |
| C | $\{B, C\}$ | $\{A, C\}$ | $\emptyset$ |

Every DFA is an NFA: take each DFA move $\delta(q, a) = p$ as the one-element set $\{p\}$, and give every $\varepsilon$ column $\emptyset$.

{slides:L4-7}

The slide states acceptance in words, here as on the repeat in [Slide 7](#slide:L4-7).

The slide writes: **A NFA N accepts a string w by one of the computation path leads to one of the accept state.** And the other side: **Hence, NFA will reject the strings only if all the computation paths ends up in any of the non-accept states.** Here a path that stops early, with no move on its next symbol, also counts as ending outside the accept states: it never reads the whole input, so it cannot accept.

### Acceptance by Some Path, Formally {slides:L4-6} {#l4-acceptance}

"Some path" needs a precise form, because ε moves let a path take more steps than the input has symbols. [Slide 6](#slide:L4-6) (repeated on [Slide 8](#slide:L4-8)) says: $N$ accepts $w = a_1a_2 \dots a_n$ if we can write $w = b_1b_2 \dots b_m$ with each $b_i \in \Sigma_\varepsilon$, and there is a sequence of states $r_0, r_1, \dots, r_m$, not necessarily distinct, such that

1. $r_0 = q_0$ (initial condition): the path starts at the start state;
2. $r_i \in \delta(r_{i-1}, b_i)$ for $i = 1, 2, \dots, m$ (transition condition): each step follows a move of the NFA;
3. $r_m \in F$ (acceptance condition): the path ends in an accept state.

{slides:L4-8}

[Slide 8](#slide:L4-8) repeats these three conditions word for word. Writing $w$ as $b_1 \dots b_m$ means inserting $\varepsilon$s between its symbols, one per ε move, so $m$ can be larger than $n$. The language of $N$ is $L(N) = \{w \in \Sigma^* \mid N \text{ accepts } w\}$.

A small case, the input $1$ on the NFA of {{fig:l4-abc}}. Write $1 = b_1b_2$ with $b_1 = 1$ and $b_2 = \varepsilon$, so $m = 2$ while $n = 1$. Take $r_0 = A$, $r_1 = B$, $r_2 = C$. Then $r_0 = A$ is the start state; $r_1 = B \in \delta(A, 1) = \{A, B\}$ and $r_2 = C \in \delta(B, \varepsilon) = \{C\}$; and $r_2 = C \in F$. All three conditions hold, so the NFA accepts $1$. With $b_1 = 1$ alone ($m = 1$) no choice of $r_1 \in \{A, B\}$ is in $F$: the ε step is what reaches C.

:::keyidea The NFA in exam words
- $N = (Q, \Sigma, \delta, q_0, F)$ with $\delta: Q \times \Sigma_\varepsilon \to 2^Q$.
- $N$ accepts $w$ when some sequence $r_0, \dots, r_m$ starts at $q_0$, follows moves on $w$ written with extra $\varepsilon$s, and ends in $F$; it rejects when no such sequence exists.
:::

## Designing NFAs {slides:L4-9} {#l4-design}

Guessing makes some machines much smaller than any DFA for the same language. The slides show two designs: one guesses where the interesting part of the string starts, the other guesses which of two conditions to check.

### The Third Last Symbol Is 1 {slides:L4-9} {#l4-third-last}

[Slide 9](#slide:L4-9) designs an NFA for $L_1 = \{w \in \{0, 1\}^* \mid \text{the 3rd last symbol of } w \text{ is a } 1\}$, drawn in {{fig:l4-third-last}}.

:::diagram l4-third-last
The NFA of L4-9 for "the third last symbol is 1": q0 loops on 0 and 1 and goes to q1 on 1; then q1 to q2 and q2 to q3 on 0 or 1; q3 accepts.
:::

:::explain
Start at $q_0$: its loop reads any prefix. Follow the edge labelled 1 out of $q_0$: this is the guess "this 1 is the third last symbol". Then two edges labelled "0, 1" read exactly two more symbols into the double circle $q_3$, which has no moves at all. Find why a path that guesses too early dies: $q_3$ has no edge, so any further symbol stops it.
:::

**Given.** The NFA of {{fig:l4-third-last}} and the input $0100$.

**Find.** The live states after each symbol, and the verdict.

**Method.** Move every live state on the symbol; there are no ε moves.

1. **Start.** $\{q_0\}$.
2. **Read 0.** $q_0 \xrightarrow{0} q_0$: $\{q_0\}$.
3. **Read 1.** $q_0 \xrightarrow{1} q_0$ and $q_0 \xrightarrow{1} q_1$: $\{q_0, q_1\}$.
4. **Read 0.** $q_0 \xrightarrow{0} q_0$; $q_1 \xrightarrow{0} q_2$: $\{q_0, q_2\}$.
5. **Read 0.** $q_0 \xrightarrow{0} q_0$; $q_2 \xrightarrow{0} q_3$: $\{q_0, q_3\}$.

$q_3$ is live at the end, so the NFA **accepts** $0100$.

**Check.** The third last symbol of $0100$ is the second symbol, a 1: the string has length 4, and $4 - 3 = 1$ symbol comes before it, so it is symbol number $1 + 1 = 2$. So $0100 \in L_1$, as the run says.

**Answer.** The NFA **accepts $0100$**: the path that guesses at the 1 reaches $q_3$ exactly at the end.

The NFA has 4 states. A DFA for the same language must remember the last three symbols read, because each of the $2 \times 2 \times 2 = 8$ possible endings needs a different future. The 8 strings of length 3 must end in 8 different DFA states. So a DFA needs 8 states. (This count is an addition; part 3 builds the DFA from the NFA.)

:::widget fa-run preset=l4-third-last input=0100
Step through 0100 and watch a new q1 light at each 1; then add one more 0 and watch q3 go dark.
:::

### Length Divisible by 2 or by 5 {slides:L4-10} {#l4-div-2-or-5}

[Slide 10](#slide:L4-10) designs an NFA for $L_2 = \{w \in \{0\}^* \mid |w| \text{ is divisible by 2 or by 5}\}$. The machine guesses at the start which of the two conditions it will check, with two ε moves, as {{fig:l4-div-2-or-5}} shows.

:::diagram l4-div-2-or-5
The NFA of L4-10: from q0, $\varepsilon$ moves to a 2-cycle q1, q3 and to a 5-cycle q2, q4, q5, q6, q7; q1 and q2 accept.
:::

:::explain
Start at $q_0$ and follow the two $\varepsilon$ edges: one into the top cycle of length 2, one into the bottom cycle of length 5. Each 0 moves one step round a cycle. The double circles $q_1$ and $q_2$ are the cycle starts, reached again after every 2 or every 5 symbols. Find the state the top branch is in after three 0s: $q_3$, because $3$ is odd.
:::

**Given.** The NFA of {{fig:l4-div-2-or-5}} and the input $00000$.

**Find.** The live states after each 0, and the verdict.

**Method.** Start with $q_0$ and its ε moves; then move every live state one step along its cycle.

| 0s read | Live states | Why |
| :- | :- | :- |
| 0 | $\{q_0, q_1, q_2\}$ | $q_0$ and its ε moves to $q_1$, $q_2$ |
| 1 | $\{q_3, q_4\}$ | $q_1 \xrightarrow{0} q_3$, $q_2 \xrightarrow{0} q_4$; $q_0$ has no move on 0 |
| 2 | $\{q_1, q_5\}$ | $q_3 \xrightarrow{0} q_1$, $q_4 \xrightarrow{0} q_5$ |
| 3 | $\{q_3, q_6\}$ | $q_1 \xrightarrow{0} q_3$, $q_5 \xrightarrow{0} q_6$ |
| 4 | $\{q_1, q_7\}$ | $q_3 \xrightarrow{0} q_1$, $q_6 \xrightarrow{0} q_7$ |
| 5 | $\{q_2, q_3\}$ | $q_1 \xrightarrow{0} q_3$, $q_7 \xrightarrow{0} q_2$ |

Read the first two rows like this. Before any input, the start state $q_0$ and its two ε targets are live. The first 0 moves $q_1$ to $q_3$ and $q_2$ to $q_4$; $q_0$ has no 0 move, so it drops out.

After five 0s $q_2$ is live, so the NFA **accepts** $00000$.

**Check.** $5$ is divisible by 5, so $00000 \in L_2$. The top branch is in $q_3$ after five 0s, as it must be, because $5 = 2 \times 2 + 1$ is odd; only the bottom branch accepts.

**Answer.** The NFA **accepts $00000$** through the 5-cycle branch.

The empty string is accepted too: with no input the live set is $\{q_0, q_1, q_2\}$, which contains accept states, and $0$ is divisible by 2. A DFA for $L_2$ would count the length modulo $2 \times 5 = 10$, with 10 states (an addition); the NFA uses $1 + 2 + 5 = 8$.

:::pitfall Mistakes with these designs
- **Putting the guess at the end of the third last machine.** It is tempting to let $q_3$ loop on 0 and 1 so that "it keeps accepting". Then $10000$ would be accepted although its third last symbol is 0.
- **Joining the two cycles in one start state.** It is tempting to drop $q_0$ and merge $q_1$ and $q_2$ into one start state. Then a path can go once round the 2-cycle and once round the 5-cycle, and the NFA accepts $0^7$, although 7 is divisible by neither 2 nor 5. The ε split makes each path commit to one test.
:::

## Board Problems and Questions {slides:L4-11} {#l4-questions}

[Slide 11](#slide:L4-11) lists four design problems solved on the lecture board; they are the first four questions below, in the slide's words. The other questions trace, tabulate and compare.

:::question From Slide L4-11: zero or more copies of qrpp {#l4-q-qrpp}
From Slide L4-11. Design a nondeterministic finite automaton for all strings of p, q and r where each string consists of zero or any occurrences of "qrpp". Trace it on $qrppqrpp$ and on $qrp$.
:::

:::solution
**Given.** The alphabet $\{p, q, r\}$ and the language $\{qrpp\}^*$: the empty string, $qrpp$, $qrppqrpp$, $qrppqrppqrpp$ and every further repetition.

**Find.** An NFA, and its runs on $qrppqrpp$ and $qrp$.

**Method.** Make the start state accepting, for zero copies, and add a cycle that reads one copy of $qrpp$ and returns to the start.

1. **States.** $s$ (start, accepting), $1$, $2$, $3$.
2. **Moves.** $s \xrightarrow{q} 1 \xrightarrow{r} 2 \xrightarrow{p} 3 \xrightarrow{p} s$; every other move is missing, so a wrong symbol stops the path.
3. **Run on $qrppqrpp$.** The live states after each symbol are $\{1\}$, $\{2\}$, $\{3\}$, $\{s\}$, $\{1\}$, $\{2\}$, $\{3\}$, $\{s\}$. It ends in $s$: accepted.
4. **Run on $qrp$.** The live states are $\{1\}$, $\{2\}$, $\{3\}$. It ends in $3$, not accepting: rejected.

**Check.** $qrppqrpp$ is two copies of $qrpp$, so it is in the language; the run passes through $s$ after 4 and after $4 + 4 = 8$ symbols. $qrp$ is three symbols, not a multiple of 4, so it cannot be copies of a 4-symbol block.

**Answer.** The NFA $s \xrightarrow{q} 1 \xrightarrow{r} 2 \xrightarrow{p} 3 \xrightarrow{p} s$ with $s$ start and accepting **accepts $qrppqrpp$** and **rejects $qrp$**. Send every missing move to a rejecting sink with loops on all input symbols to obtain a DFA.
:::

:::question From Slide L4-11: two a's with a gap divisible by 4 {#l4-q-two-a}
From Slide L4-11. Design a nondeterministic finite automaton that accepts all strings of a's and b's where each string contains two a's separated by a substring whose length is divisible by 4. Trace it on $abbbba$ and on $abba$.
:::

:::solution
**Given.** The alphabet $\{a, b\}$. These notes read the language as the strings that contain somewhere an $a$, then a substring of length $0, 4, 8, \dots$, then another $a$: $(a \cup b)^*\,a\,((a \cup b)^4)^*\,a\,(a \cup b)^*$.

**Find.** An NFA, and its runs on $abbbba$ and $abba$.

**Method.** Guess the first $a$, count the gap modulo 4 in a 4-cycle, and at gap count 0 guess the second $a$.

1. **States.** $q_0$ is the start state. $p_0, p_1, p_2, p_3$ hold the gap length so far, modulo 4. $f$ is the accepting state.
2. **Moves.** $q_0$ loops on $a$ and $b$, and $q_0 \xrightarrow{a} p_0$. Each $p_i$ goes to $p_{i+1}$ on $a$ or $b$, and $p_3$ goes back to $p_0$. $p_0 \xrightarrow{a} f$. $f$ loops on $a$ and $b$.
3. **Run on $abbbba$.** Read the first two rows like this: before input only $q_0$ is live; the first $a$ keeps $q_0$ by the loop and adds $p_0$ by the guess.

| Symbol | Live states | Why |
| :- | :- | :- |
| none | $\{q_0\}$ | start |
| $a$ | $\{q_0, p_0\}$ | loop, and the guess $q_0 \xrightarrow{a} p_0$ |
| $b$ | $\{q_0, p_1\}$ | loop; $p_0 \xrightarrow{b} p_1$ |
| $b$ | $\{q_0, p_2\}$ | loop; $p_1 \xrightarrow{b} p_2$ |
| $b$ | $\{q_0, p_3\}$ | loop; $p_2 \xrightarrow{b} p_3$ |
| $b$ | $\{q_0, p_0\}$ | loop; $p_3 \xrightarrow{b} p_0$ |
| $a$ | $\{q_0, p_0, p_1, f\}$ | loop and guess; $p_0 \xrightarrow{a} p_1$ and $p_0 \xrightarrow{a} f$ |

$f$ is live: accepted.

4. **Run on $abba$.** The live sets are $\{q_0, p_0\}$, $\{q_0, p_1\}$, $\{q_0, p_2\}$, then on the last $a$: $q_0$ gives $q_0$ and $p_0$, and $p_2$ gives $p_3$. The set $\{q_0, p_0, p_3\}$ has no $f$: rejected.

**Check.** In $abbbba$ the two $a$s enclose $bbbb$, of length 4, divisible by 4. In $abba$ the only two $a$s enclose $bb$, of length 2, not divisible by 4.

**Answer.** The NFA of step 2 **accepts $abbbba$** and **rejects $abba$**. Under a stricter reading, "exactly two $a$s", the loops on $q_0$, the $p_i$ and $f$ would read only $b$.
:::

:::question From Slide L4-11: exactly one ppp {#l4-q-one-ppp}
From Slide L4-11. Design a nondeterministic finite automaton for all strings of p and q where each string contains exactly one occurrence of the substring "ppp". Trace it on $ppqppp$ and on $pppp$.
:::

:::solution
**Given.** The alphabet $\{p, q\}$. An occurrence of $ppp$ is any position where three $p$s start, so $pppp$ has two occurrences, at positions 1 and 2.

**Find.** An NFA, and its runs on $ppqppp$ and $pppp$.

**Method.** Before the occurrence, count the current run of $p$s up to 2; the third $p$ is the occurrence; after it, the next symbol must be $q$, and later runs of $p$ may have length at most 2.

1. **States.** Before: $B_0, B_1, B_2$ (current run of $p$s is 0, 1, 2). The occurrence: $C$. After: $A_0, A_1, A_2$. Accepting: $C, A_0, A_1, A_2$.
2. **Moves.** $B_0 \xrightarrow{p} B_1 \xrightarrow{p} B_2 \xrightarrow{p} C$; each $B_i \xrightarrow{q} B_0$. $C \xrightarrow{q} A_0$, and $C$ has no move on $p$. $A_0 \xrightarrow{p} A_1 \xrightarrow{p} A_2$; each $A_i \xrightarrow{q} A_0$; $A_2$ has no move on $p$.
3. **Run on $ppqppp$.** The live states are $\{B_1\}$, $\{B_2\}$, $\{B_0\}$, $\{B_1\}$, $\{B_2\}$, $\{C\}$. It ends in $C$: accepted.
4. **Run on $pppp$.** The live states are $\{B_1\}$, $\{B_2\}$, $\{C\}$, and then $C$ has no move on $p$: the set becomes $\emptyset$. Rejected.

**Check.** $ppqppp$ has $ppp$ only at positions 4 to 6; its first run $pp$ is too short. $pppp$ has two occurrences, so it must be rejected, and the run dies at the fourth $p$, the moment the second occurrence appears.

**Answer.** The NFA of step 2 **accepts $ppqppp$** and **rejects $pppp$**. A program checked it against the definition on every string up to length 11.
:::

:::question From Slide L4-11: fragments that start and end alike {#l4-q-fragments}
From Slide L4-11. Design a nondeterministic finite automaton that accepts all strings of 0's, 1's and 2's such that each string can be broken into fragments. Each fragment starts and ends with the same symbol and has length at least 2. Trace it on $011022$ and on $012$.
:::

:::solution
**Given.** The alphabet $\{0, 1, 2\}$. A fragment is a substring like $00$, $0110$ or $212$. These notes accept the empty string as zero fragments; a stricter reading would leave it out.

**Find.** An NFA, and its runs on $011022$ and $012$.

**Method.** From a "between fragments" state, read the first symbol of a fragment and remember it; inside the fragment read anything; on a matching symbol, guess that the fragment ends here.

1. **States.** $s$ is the start state and accepting; it means "between fragments". $m_0, m_1, m_2$ mean "inside a fragment that started with 0, 1 or 2".
2. **Moves.** $s \xrightarrow{x} m_x$ for each symbol $x$. Each $m_x$ loops on 0, 1 and 2, and $m_x \xrightarrow{x} s$ (the guess "this $x$ ends the fragment"). A fragment therefore has length at least 2.
3. **Run on $011022$.** Read the first two rows like this: before input only $s$ is live; the first 0 starts a fragment, giving $m_0$.

| Symbol | Live states | Why |
| :- | :- | :- |
| none | $\{s\}$ | start |
| 0 | $\{m_0\}$ | $s \xrightarrow{0} m_0$ |
| 1 | $\{m_0\}$ | $m_0$ loops |
| 1 | $\{m_0\}$ | $m_0$ loops |
| 0 | $\{m_0, s\}$ | loop, and the guess $m_0 \xrightarrow{0} s$ |
| 2 | $\{m_0, m_2\}$ | $m_0$ loops; $s \xrightarrow{2} m_2$ |
| 2 | $\{m_0, m_2, s\}$ | loops, and the guess $m_2 \xrightarrow{2} s$ |

$s$ is live: accepted, as $0110 \cdot 22$.

4. **Run on $012$.** The live sets are $\{m_0\}$, $\{m_0\}$, $\{m_0\}$: the 2 is not a 0, so no guess returns to $s$. Rejected.

**Check.** $011022$ splits as $0110$, which starts and ends with 0 and has length 4, and $22$, of length 2. $012$ starts with 0 and contains no later 0, so its first fragment can never close.

**Answer.** The NFA of step 2 **accepts $011022$** and **rejects $012$**.
:::

:::question All branches on 1001 {#l4-q-trace-1001}
Run the NFA of Slide 4 ($q_1$ to $q_4$, accepting $q_4$) on $1001$. Give the live states after each symbol, and say whether it accepts.
:::

:::solution
**Given.** The NFA of Slide 4: $q_1$ loops on 0 and 1 and goes to $q_2$ on 1; $q_2$ goes to $q_3$ on 0 and on $\varepsilon$; $q_3$ goes to $q_4$ on 1; $q_4$ loops on 0 and 1; $F = \{q_4\}$. The input $1001$.

**Find.** The live states after each symbol and the verdict.

**Method.** Move every live state on the symbol, then add the ε move from $q_2$; drop states with no move.

Read the first two rows like this. Before input, $\{q_1\}$ is live. The first 1 keeps $q_1$ and adds $q_2$, and the ε move from $q_2$ adds $q_3$.

| Symbol | Live states | Why |
| :- | :- | :- |
| none | $\{q_1\}$ | start |
| 1 | $\{q_1, q_2, q_3\}$ | $q_1 \xrightarrow{1} q_1, q_2$; $q_2 \xrightarrow{\varepsilon} q_3$ |
| 0 | $\{q_1, q_3\}$ | $q_1$ loops; $q_2 \xrightarrow{0} q_3$; $q_3$ has no move on 0 |
| 0 | $\{q_1\}$ | $q_1$ loops; $q_3$ has no move on 0 |
| 1 | $\{q_1, q_2, q_3\}$ | as after the first 1 |

$q_4$ is not live at the end: the NFA **rejects**.

**Check.** The NFA accepts the strings containing $101$ or $11$. $1001$ contains neither: its two 1s are separated by $00$.

**Answer.** The NFA **rejects $1001$**: every path either stops on a 0 in $q_3$ or ends in $q_1$, $q_2$ or $q_3$.
:::

:::question The transition table of the L4-4 NFA {#l4-q-delta-table}
Write the NFA of Slide 4 as a 5 tuple, with $\delta$ as a table whose columns are the symbols of $\Sigma_\varepsilon$. How many members does $2^Q$ have for this NFA?
:::

:::solution
**Given.** The NFA of Slide 4 with states $q_1, q_2, q_3, q_4$, start $q_1$, accept state $q_4$, alphabet $\{0, 1\}$.

**Find.** The 5 tuple, the table of $\delta$, and the size of $2^Q$.

**Method.** One row per state and one column per symbol of $\Sigma_\varepsilon = \{0, 1, \varepsilon\}$; each cell is the set of targets, $\emptyset$ when there is no edge.

1. **The 5 tuple.** $N = (\{q_1, q_2, q_3, q_4\}, \{0, 1\}, \delta, q_1, \{q_4\})$.
2. **The table.**

| $\delta$ | $0$ | $1$ | $\varepsilon$ |
| :- | :- | :- | :- |
| $q_1$ | $\{q_1\}$ | $\{q_1, q_2\}$ | $\emptyset$ |
| $q_2$ | $\{q_3\}$ | $\emptyset$ | $\{q_3\}$ |
| $q_3$ | $\emptyset$ | $\{q_4\}$ | $\emptyset$ |
| $q_4$ | $\{q_4\}$ | $\{q_4\}$ | $\emptyset$ |

3. **Size of $2^Q$.** Each of the 4 states is either in a subset or not: $2 \times 2 \times 2 \times 2 = 16$.

**Check.** Count the edge labels of the drawing: 2 on the loop of $q_1$, 2 on the loop of $q_4$, 1 on $q_1 \to q_2$, 2 on $q_2 \to q_3$ and 1 on $q_3 \to q_4$, so $2 + 2 + 1 + 2 + 1 = 8$. The table's sets hold $1 + 2 + 1 + 1 + 1 + 1 + 1 = 8$ targets.

**Answer.** $N = (\{q_1, q_2, q_3, q_4\}, \{0, 1\}, \delta, q_1, \{q_4\})$ with the table of step 2, and $2^Q$ has **16** members.
:::

:::question NFA against DFA for the second last symbol {#l4-q-dfa-size}
A classmate says: "The NFA for 'the second last symbol is 1' has 3 states, so a DFA for it needs only 3 states too." Show that a DFA needs at least 4 states.
:::

:::solution
**Answer.** The classmate is wrong. Any DFA for this language needs at least 4 states, because the four strings $00$, $01$, $10$, $11$ must lead to four different states.

**Why.**

1. The NFA guesses: $q_0$ loops on 0 and 1, $q_0 \xrightarrow{1} q_1$, $q_1 \xrightarrow{0, 1} q_2$, $q_2$ accepting. That is 3 states. A DFA cannot guess; it must remember enough of the input to decide at the end.
2. If two strings $x$ and $y$ end in the same DFA state, then $xz$ and $yz$ end in the same state for every $z$, so they are both accepted or both rejected.
3. Compare the four strings in pairs, each with a suffix $z$ that separates them:
   - $00$ and $10$, with $z = \varepsilon$: $00$ is rejected (second last 0), $10$ accepted.
   - $00$ and $11$, with $z = \varepsilon$: rejected against accepted.
   - $00$ and $01$, with $z = 0$: $000$ rejected, $010$ accepted.
   - $01$ and $10$, with $z = \varepsilon$: rejected against accepted.
   - $01$ and $11$, with $z = \varepsilon$: rejected against accepted.
   - $10$ and $11$, with $z = 0$: $100$ rejected (second last 0), $110$ accepted.
4. All $4 \times 3 = 12$ ordered pairs, that is $12 / 2 = 6$ pairs, are separated, so the four strings end in four different states, and the DFA has at least 4. Four is enough: a DFA that remembers the last two symbols read has exactly 4 states.

**Common wrong answer.** "Each NFA state becomes one DFA state." The DFA must track the set of NFA states that are live, and here 4 different sets occur.
:::

:::question Which cycle accepts {#l4-q-div25}
Run the NFA of Slide 10 on $0^7$ and on $0^{10}$, the strings of seven and of ten 0s. For each, give the live states at the end and say which branch, if any, accepts.
:::

:::solution
**Given.** The NFA of Slide 10: $q_0$ with ε moves to $q_1$ and $q_2$; the 2-cycle $q_1 \to q_3 \to q_1$; the 5-cycle $q_2 \to q_4 \to q_5 \to q_6 \to q_7 \to q_2$, every move on 0; $F = \{q_1, q_2\}$.

**Find.** The live states after $0^7$ and after $0^{10}$, and the accepting branch.

**Method.** After $k$ zeros the top branch is $k \bmod 2$ steps round its cycle and the bottom branch $k \bmod 5$ steps round its own; $q_0$ itself drops out after the first 0.

1. **Top branch after 7.** $7 = 2 \times 3 + 1$, remainder 1: one step from $q_1$, so $q_3$.
2. **Bottom branch after 7.** $7 = 5 \times 1 + 2$, remainder 2: two steps from $q_2$, so $q_5$.
3. **After $0^7$.** The live set is $\{q_3, q_5\}$: no accept state, so rejected.
4. **Top branch after 10.** $10 = 2 \times 5 + 0$, remainder 0: $q_1$.
5. **Bottom branch after 10.** $10 = 5 \times 2 + 0$, remainder 0: $q_2$.
6. **After $0^{10}$.** The live set is $\{q_1, q_2\}$: both are accept states, so accepted.

**Check.** $7$ is divisible by neither 2 nor 5, so $0^7 \notin L_2$. $10$ is divisible by both, so both branches accept. A program ran the NFA on every length from 0 to 20 and found it accepts exactly the lengths divisible by 2 or 5.

**Answer.** On $0^7$ the live set is **$\{q_3, q_5\}$** and the NFA rejects; on $0^{10}$ it is **$\{q_1, q_2\}$**, and **both branches** accept.
:::

## NFA Practice from the Sheets {slides:none} {#l4-sheet-practice}

These problems use competing paths, paths that stop, and states that record which letters are still due.

:::question Find a 101 or 110 occurrence {#l4-q-t2-1a}
From Tutorial 2, Question 1a. Give an NFA over $\{0,1\}$ accepting strings containing either $101$ or $110$ as a substring.
:::

:::solution
**Given.** The two contiguous patterns are $101$ and $110$.

**Find.** A NFA for the specified language.

**Method.** Scan the input while guessing which 1 begins a matching occurrence.

The scan state $S$ stays live on either bit. On 1 it can also move to $A$, which has read the first bit of the pattern. A 0 from $A$ gives $B$ after $10$, so that branch requires 1 next. A 1 gives $C$ after $11$, so that branch requires 0 next. A wrong next bit stops that guess.

Either successful guess reaches $F$. Its loops consume any remaining suffix because the match has already occurred. Thus an accepting path gives an actual occurrence and an occurrence supplies an accepting path by guessing its first position.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $\{S\}$ | $\{S, A\}$ |
| $A$ | $\{B\}$ | $\{C\}$ |
| $B$ | $\emptyset$ | $\{F\}$ |
| $C$ | $\{F\}$ | $\emptyset$ |
| $F$ (accept) | $\{F\}$ | $\{F\}$ |

Before reading $11100$, the live set is $\{S\}$. On the first $1$, the live moves give $\{A, S\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $1$ | $1$ | $\{A, S\}$ | $\{S, A\}$ |
| $1$ | $11$ | $\{A, C, S\}$ | $\{C\}\cup \{S, A\}$ |
| $1$ | $111$ | $\{A, C, S\}$ | $\{C\}\cup \emptyset\cup \{S, A\}$ |
| $0$ | $1110$ | $\{B, F, S\}$ | $\{B\}\cup \{F\}\cup \{S\}$ |
| $0$ | $11100$ | $\{F, S\}$ | $\emptyset\cup \{F\}\cup \{S\}$ |

$11100$ is accepted.

Before reading $1001$, the live set is $\{S\}$. On the first $1$, the live moves give $\{A, S\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $1$ | $1$ | $\{A, S\}$ | $\{S, A\}$ |
| $0$ | $10$ | $\{B, S\}$ | $\{B\}\cup \{S\}$ |
| $0$ | $100$ | $\{S\}$ | $\emptyset\cup \{S\}$ |
| $1$ | $1001$ | $\{A, S\}$ | $\{S, A\}$ |

$1001$ is rejected.

**Check.** Inspect the length-three windows. $11100$ has $111,110,100$, so its middle window matches. $1001$ has $100,001$, neither a match.

**Answer.** **Start** $S$. **Accept set** $\{F\}$.
:::

:::question Require two zeros after each 1 {#l4-q-t2-1b}
From Tutorial 2, Question 1b. Give an NFA over $\{0,1\}$ accepting strings in which every 1 is followed immediately by $00$.
:::

:::solution
**Given.** A 1 creates an obligation to read exactly the two next positions as zeros. Additional zeros after that are allowed.

**Find.** A NFA for the specified language.

**Method.** Store the number of zeros the most recent 1 still requires.

State $S$ has no obligation. A 0 keeps it there, and a 1 moves to $U$ requiring two zeros. A 0 at $U$ leaves one required at $V$. A 0 at $V$ closes the obligation. If a 1 arrives in either waiting state the path dies. Ending there also fails because zeros are still owed.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ (accept) | $\{S\}$ | $\{U\}$ |
| $U$ | $\{V\}$ | $\emptyset$ |
| $V$ | $\{S\}$ | $\emptyset$ |

Before reading $01000$, the live set is $\{S\}$. On the first $0$, the live moves give $\{S\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $0$ | $0$ | $\{S\}$ | $\{S\}$ |
| $1$ | $01$ | $\{U\}$ | $\{U\}$ |
| $0$ | $010$ | $\{V\}$ | $\{V\}$ |
| $0$ | $0100$ | $\{S\}$ | $\{S\}$ |
| $0$ | $01000$ | $\{S\}$ | $\{S\}$ |

$01000$ is accepted.

Before reading $0101$, the live set is $\{S\}$. On the first $0$, the live moves give $\{S\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $0$ | $0$ | $\{S\}$ | $\{S\}$ |
| $1$ | $01$ | $\{U\}$ | $\{U\}$ |
| $0$ | $010$ | $\{V\}$ | $\{V\}$ |
| $1$ | $0101$ | $\emptyset$ | $\emptyset$ |

$0101$ is rejected.

**Check.** Split a valid string into isolated zeros and blocks $100$. The first input splits as $0,100,0$. The second cannot split that way because its first 1 is followed by $01$.

**Answer.** **Start** $S$. **Accept set** $\{S\}$.
:::

:::question Count exactly two occurrences of 10 {#l4-q-t2-1c}
From Tutorial 2, Question 1c. Give an NFA over $\{0,1\}$ accepting strings with exactly two occurrences of $10$.
:::

:::solution
**Given.** Count an occurrence whenever adjacent positions contain $10$.

**Find.** A NFA for the specified language.

**Method.** Store the number of completed $10$ windows and whether the latest bit is 1.

Both $A_i$ and $B_i$ have seen $i$ occurrences. At $A_i$ no earlier bit exists or the latest bit is 0, while at $B_i$ the latest bit is 1. Another 1 always enters or stays at $B_i$. A 0 at $A_i$ does not complete $10$. A 0 at $B_i$ does, so increase the count and go to $A_{i+1}$.

After two occurrences, a third completion has no move and the run dies. Ending in either state with count two is allowed.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to A_0$ | $\{A_0\}$ | $\{B_0\}$ |
| $B_0$ | $\{A_1\}$ | $\{B_0\}$ |
| $A_1$ | $\{A_1\}$ | $\{B_1\}$ |
| $B_1$ | $\{A_2\}$ | $\{B_1\}$ |
| $A_2$ (accept) | $\{A_2\}$ | $\{B_2\}$ |
| $B_2$ (accept) | $\emptyset$ | $\{B_2\}$ |

Before reading $110100$, the live set is $\{A_0\}$. On the first $1$, the live moves give $\{B_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{A_0\}$ | Initial state or start closure |
| $1$ | $1$ | $\{B_0\}$ | $\{B_0\}$ |
| $1$ | $11$ | $\{B_0\}$ | $\{B_0\}$ |
| $0$ | $110$ | $\{A_1\}$ | $\{A_1\}$ |
| $1$ | $1101$ | $\{B_1\}$ | $\{B_1\}$ |
| $0$ | $11010$ | $\{A_2\}$ | $\{A_2\}$ |
| $0$ | $110100$ | $\{A_2\}$ | $\{A_2\}$ |

$110100$ is accepted.

Before reading $101010$, the live set is $\{A_0\}$. On the first $1$, the live moves give $\{B_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{A_0\}$ | Initial state or start closure |
| $1$ | $1$ | $\{B_0\}$ | $\{B_0\}$ |
| $0$ | $10$ | $\{A_1\}$ | $\{A_1\}$ |
| $1$ | $101$ | $\{B_1\}$ | $\{B_1\}$ |
| $0$ | $1010$ | $\{A_2\}$ | $\{A_2\}$ |
| $1$ | $10101$ | $\{B_2\}$ | $\{B_2\}$ |
| $0$ | $101010$ | $\emptyset$ | $\emptyset$ |

$101010$ is rejected.

**Check.** Mark the positions where a 1 is followed by 0. They are 2 and 4 in $110100$. They are 1, 3 and 5 in $101010$, so that last 0 completes a third occurrence.

**Answer.** **Start** $A_0$. **Accept set** $\{A_2, B_2\}$.
:::

:::question Guess a symbol with an even count {#l4-q-pp-5a}
From Practice Problems, Question 5a. Design an NFA over $\Sigma=\{c_1,c_2,c_3\}$ for strings in which at least one $c_i$ for $1\le i\le3$ appears an even number of times. The appearances need not be consecutive.
:::

:::solution
**Given.** The three symbols are $c_1,c_2,c_3$. Zero is even. Count occurrences throughout the input.

**Find.** A NFA for the specified language.

**Method.** Choose a symbol with an $\varepsilon$ move and test just its parity on that branch.

Start at $S$ and branch to $E_i$ for each possible choice of $c_i$. On branch $i$, states $E_i$ and $O_i$ mean even and odd, respectively. Initially the count is zero. Reading $c_i$ swaps the two states. A different symbol leaves the chosen count alone, so it loops.

A path accepts exactly when its chosen count ends even. If at least one count is even, choose that branch. If all three counts are odd, none of the three paths ends in an accepting state.

| State | On $c_1$ | On $c_2$ | On $c_3$ | On $\varepsilon$ |
| :- | :- | :- | :- | :- |
| $\to S$ | $\emptyset$ | $\emptyset$ | $\emptyset$ | $\{E_1, E_2, E_3\}$ |
| $E_1$ (accept) | $\{O_1\}$ | $\{E_1\}$ | $\{E_1\}$ | $\emptyset$ |
| $O_1$ | $\{E_1\}$ | $\{O_1\}$ | $\{O_1\}$ | $\emptyset$ |
| $E_2$ (accept) | $\{E_2\}$ | $\{O_2\}$ | $\{E_2\}$ | $\emptyset$ |
| $O_2$ | $\{O_2\}$ | $\{E_2\}$ | $\{O_2\}$ | $\emptyset$ |
| $E_3$ (accept) | $\{E_3\}$ | $\{E_3\}$ | $\{O_3\}$ | $\emptyset$ |
| $O_3$ | $\{O_3\}$ | $\{O_3\}$ | $\{E_3\}$ | $\emptyset$ |

Before reading $c_1 c_2 c_1 c_3$, the live set is $\{E_1, E_2, E_3, S\}$. On the first $c_1$, the live moves give $\{E_2, E_3, O_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{E_1, E_2, E_3, S\}$ | Initial state or start closure |
| $c_1$ | $c_1$ | $\{E_2, E_3, O_1\}$ | $E(\{O_1\}\cup \{E_2\}\cup \{E_3\}\cup \emptyset)$ |
| $c_2$ | $c_1 c_2$ | $\{E_3, O_1, O_2\}$ | $E(\{O_2\}\cup \{E_3\}\cup \{O_1\})$ |
| $c_1$ | $c_1 c_2 c_1$ | $\{E_1, E_3, O_2\}$ | $E(\{E_3\}\cup \{E_1\}\cup \{O_2\})$ |
| $c_3$ | $c_1 c_2 c_1 c_3$ | $\{E_1, O_2, O_3\}$ | $E(\{E_1\}\cup \{O_3\}\cup \{O_2\})$ |

$c_1 c_2 c_1 c_3$ is accepted.

Before reading $c_1 c_2 c_3$, the live set is $\{E_1, E_2, E_3, S\}$. On the first $c_1$, the live moves give $\{E_2, E_3, O_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{E_1, E_2, E_3, S\}$ | Initial state or start closure |
| $c_1$ | $c_1$ | $\{E_2, E_3, O_1\}$ | $E(\{O_1\}\cup \{E_2\}\cup \{E_3\}\cup \emptyset)$ |
| $c_2$ | $c_1 c_2$ | $\{E_3, O_1, O_2\}$ | $E(\{O_2\}\cup \{E_3\}\cup \{O_1\})$ |
| $c_3$ | $c_1 c_2 c_3$ | $\{O_1, O_2, O_3\}$ | $E(\{O_3\}\cup \{O_1\}\cup \{O_2\})$ |

$c_1 c_2 c_3$ is rejected.

**Check.** Tally the three symbols independently of the branch updates. The first string has counts $(2,1,1)$ and the second has counts $(1,1,1)$. On the boundary input $c_1$, the $c_2$ and $c_3$ branches still have count zero, so it accepts under this convention. If “appears” requires a positive count, give each branch a separate rejecting zero-count start. Leave that start upon reading the chosen symbol for the first time, entering the odd state. Under that reading, $c_1$ rejects.

**Answer.** **Start** $S$. **Accept set** $\{E_1, E_2, E_3\}$.
:::

:::question Two endpoint a symbols with a gap divisible by 3 {#l4-q-pp-5b}
From Practice Problems, Question 5b. Design an NFA over $\{a,b\}$ for strings that comprise two $a$s separated by a substring whose length is a multiple of 3.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The endpoint $a$s enclose a substring of length divisible by 3. The gap can be empty and may contain either letter.

**Find.** A NFA for the specified language.

**Method.** Require an initial $a$, count gap symbols modulo 3, then guess the final $a$ at remainder zero.

The first $a$ takes $S$ to $G_0$. At $G_i$ the gap read so far has remainder $i$. Either letter can extend the gap, advancing its residue by one. A move from the last remainder returns to $G_0$. On $a$ in $G_0$, the machine can instead enter $F$, ending the gap. Since $F$ has no moves, an accepting guess makes this $a$ the last input symbol.

If the two endpoints are meant to be the only $a$s in the word, allow gap extension only on $b$. Keep the $a$ move from $G_0$ to $F$ to read the last letter. If the endpoints may occur anywhere, give the initial scan state and the accepting state loops on both symbols, while retaining the guess from $S$ to $G_0$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $\{G_0\}$ | $\emptyset$ |
| $G_0$ | $\{G_1, F\}$ | $\{G_1\}$ |
| $G_1$ | $\{G_2\}$ | $\{G_2\}$ |
| $G_2$ | $\{G_0\}$ | $\{G_0\}$ |
| $F$ (accept) | $\emptyset$ | $\emptyset$ |

Before reading $abbba$, the live set is $\{S\}$. On the first $a$, the live moves give $\{G_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{G_0\}$ | $\{G_0\}$ |
| $b$ | $ab$ | $\{G_1\}$ | $\{G_1\}$ |
| $b$ | $abb$ | $\{G_2\}$ | $\{G_2\}$ |
| $b$ | $abbb$ | $\{G_0\}$ | $\{G_0\}$ |
| $a$ | $abbba$ | $\{F, G_1\}$ | $\{G_1, F\}$ |

$abbba$ is accepted.

Before reading $abba$, the live set is $\{S\}$. On the first $a$, the live moves give $\{G_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{G_0\}$ | $\{G_0\}$ |
| $b$ | $ab$ | $\{G_1\}$ | $\{G_1\}$ |
| $b$ | $abb$ | $\{G_2\}$ | $\{G_2\}$ |
| $a$ | $abba$ | $\{G_0\}$ | $\{G_0\}$ |

$abba$ is rejected.

**Check.** Remove the outside $a$s. The first gap has length 3, a multiple of 3. The second has length 2, so its final $a$ arrives at a nonzero remainder.

**Answer.** **Start** $S$. **Accept set** $\{F\}$.
:::

:::question Does making all NFA states final give the prefix language? {#l4-q-pp-6}
From Practice Problems, Question 6. Let $N=(Q,\Sigma,\Delta,S,F)$ be an NFA and let $N\prime=(Q,\Sigma,\Delta,S,Q)$ make every state final. Prove or disprove $L(N\prime)=\operatorname{prefix}(L(N))$.
:::

:::solution
**Answer.** The equality is false in general. Every prefix of an accepted word is accepted by $N'$; $N'$ can also accept a prefix that has no accepting continuation in $N$.

**Why.**

1. Suppose $x$ is a prefix of an accepted word $xy$. Take one accepting path for $xy$ in $N$ and cut it just after it reads $x$. For $x=\varepsilon$, take the starting point. Silent moves can be left on whichever side of the cut they occur. The state at the cut is final in $N'$, so this path prefix accepts $x$ there.
2. For the reverse inclusion to hold, a path reading any word accepted in $N'$ would need some endpoint that can reach a final state of $N$. Consider an NFA with a state that has no route to a final state. Start at $S$ with alphabet $\{a,b\}$. Only $S$ is final in $N$, and both $S$ and $D$ are final in $N'$.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| $\to S$ (accept) | $\{D\}$ | $\emptyset$ | $\emptyset$ |
| $D$ | $\{D\}$ | $\emptyset$ | $\emptyset$ |

3. The empty string leaves $\{S\}$ live and accepts in both machines. Before reading $a$, the live set is $\{S\}$. The first $a$ takes it to $\{D\}$. This accepts in $N'$ and rejects in $N$. Before reading $b$ the same set $\{S\}$ is live, but its first $b$ has no move. The empty live set therefore rejects in both.
4. There is no path back to $S$ from $D$. So $N$ accepts just $\varepsilon$, whose only prefix is itself. The string $a$ lies in the difference.

**Check.** Compute which states can reach the original final state, by tracing arrows backwards from $S$. No arrow enters $S$, so only $S$ can finish an accepting path. The word $a$ reaches $D$ alone and fails this test.

**Common wrong answer.** “Any run can be completed to an accepting run.” From $D$ in the table, further $a$s stay at $D$ and a $b$ stops the path.
:::

:::question Choose an all-a word or copies of ab {#l4-q-pp-7a}
From Practice Problems, the unnumbered item (a) after Question 6. Give an NFA for strings over $\{a,b\}$ that contain either any number of $a$s or any number of repetitions of $ab$.
:::

:::solution
**Given.** Take each alternative as a form for the entire word, with zero repetitions allowed.

**Find.** A NFA for the specified language.

**Method.** Choose one alternative at the start and keep that branch throughout the word.

The start closure includes $A$ for the all-$a$ case and $R$ for the repeated-block case. At $A$, loop on $a$ and stop on $b$. At $R$, read $a$ to enter $P$, which owes a $b$. That $b$ completes a copy and returns to $R$. Both branch starts accept because either form may contain zero copies. State $P$ rejects an unfinished copy.

| State | On $a$ | On $b$ | On $\varepsilon$ |
| :- | :- | :- | :- |
| $\to S$ | $\emptyset$ | $\emptyset$ | $\{A, R\}$ |
| $A$ (accept) | $\{A\}$ | $\emptyset$ | $\emptyset$ |
| $R$ (accept) | $\{P\}$ | $\emptyset$ | $\emptyset$ |
| $P$ | $\emptyset$ | $\{R\}$ | $\emptyset$ |

Before reading $abab$, the live set is $\{A, R, S\}$. On the first $a$, the live moves give $\{A, P\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{A, R, S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{A, P\}$ | $E(\{A\}\cup \{P\}\cup \emptyset)$ |
| $b$ | $ab$ | $\{R\}$ | $E(\emptyset\cup \{R\})$ |
| $a$ | $aba$ | $\{P\}$ | $E(\{P\})$ |
| $b$ | $abab$ | $\{R\}$ | $E(\{R\})$ |

$abab$ is accepted.

Before reading $aab$, the live set is $\{A, R, S\}$. On the first $a$, the live moves give $\{A, P\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{A, R, S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{A, P\}$ | $E(\{A\}\cup \{P\}\cup \emptyset)$ |
| $a$ | $aa$ | $\{A\}$ | $E(\{A\}\cup \emptyset)$ |
| $b$ | $aab$ | $\emptyset$ | $E(\emptyset)$ |

$aab$ is rejected.

**Check.** Split $abab$ into $ab$ and $ab$. The word $aab$ is not all $a$s and its first two letters are $aa$, so it cannot start with a complete $ab$ block.

**Answer.** **Start** $S$. **Accept set** $\{A, R\}$.
:::

:::question Two endpoint a symbols with a gap divisible by 4 {#l4-q-pp-7b}
From Practice Problems, the unnumbered item (b) after Question 6. Design an NFA over $\{a,b\}$ for strings that consist of two $a$s separated by a substring whose length is a multiple of 4.
:::

:::solution
**Given.** Alphabet $\{a,b\}$. The endpoint $a$s enclose a substring of length divisible by 4. The gap can be empty and may contain either letter.

**Find.** A NFA for the specified language.

**Method.** Require an initial $a$, count gap symbols modulo 4, then guess the final $a$ at remainder zero.

The first $a$ takes $S$ to $G_0$. At $G_i$ the gap read so far has remainder $i$. Either letter can extend the gap, advancing its residue by one. A move from the last remainder returns to $G_0$. On $a$ in $G_0$, the machine can instead enter $F$, ending the gap. Since $F$ has no moves, an accepting guess makes this $a$ the last input symbol.

If the two endpoints are meant to be the only $a$s in the word, allow gap extension only on $b$. Keep the $a$ move from $G_0$ to $F$ to read the last letter. If the endpoints may occur anywhere, give the initial scan state and the accepting state loops on both symbols, while retaining the guess from $S$ to $G_0$.

| State | On $a$ | On $b$ |
| :- | :- | :- |
| $\to S$ | $\{G_0\}$ | $\emptyset$ |
| $G_0$ | $\{G_1, F\}$ | $\{G_1\}$ |
| $G_1$ | $\{G_2\}$ | $\{G_2\}$ |
| $G_2$ | $\{G_3\}$ | $\{G_3\}$ |
| $G_3$ | $\{G_0\}$ | $\{G_0\}$ |
| $F$ (accept) | $\emptyset$ | $\emptyset$ |

Before reading $abbbba$, the live set is $\{S\}$. On the first $a$, the live moves give $\{G_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{G_0\}$ | $\{G_0\}$ |
| $b$ | $ab$ | $\{G_1\}$ | $\{G_1\}$ |
| $b$ | $abb$ | $\{G_2\}$ | $\{G_2\}$ |
| $b$ | $abbb$ | $\{G_3\}$ | $\{G_3\}$ |
| $b$ | $abbbb$ | $\{G_0\}$ | $\{G_0\}$ |
| $a$ | $abbbba$ | $\{F, G_1\}$ | $\{G_1, F\}$ |

$abbbba$ is accepted.

Before reading $abbba$, the live set is $\{S\}$. On the first $a$, the live moves give $\{G_0\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $a$ | $a$ | $\{G_0\}$ | $\{G_0\}$ |
| $b$ | $ab$ | $\{G_1\}$ | $\{G_1\}$ |
| $b$ | $abb$ | $\{G_2\}$ | $\{G_2\}$ |
| $b$ | $abbb$ | $\{G_3\}$ | $\{G_3\}$ |
| $a$ | $abbba$ | $\{G_0\}$ | $\{G_0\}$ |

$abbba$ is rejected.

**Check.** Remove the outside $a$s. The first gap has length 4, a multiple of 4. The second has length 3, so its final $a$ arrives at a nonzero remainder.

**Answer.** **Start** $S$. **Accept set** $\{F\}$.
:::

:::question Keep exactly one ppp occurrence {#l4-q-pp-7c}
From Practice Problems, the unnumbered item (c) after Question 6. Give an NFA over $\{p,q\}$ for strings with exactly one occurrence of the substring $ppp$.
:::

:::solution
**Given.** Count occurrences by starting position. An overlap such as $pppp$ contributes two occurrences.

**Find.** A NFA for the specified language.

**Method.** Track the trailing run of $p$s and whether one occurrence has already formed.

In $B_i$ there has been no occurrence and the current run of $p$s has length $i$. A $q$ resets that run to zero. The third $p$ enters $C$ for the first match. From $C$, a $p$ would create a second, overlapping match, so that move is absent. A $q$ clears the run and enters $A_0$.

The $A_i$ states count a fresh trailing run after the match. A $q$ resets it and a third $p$ has no move, since it would create a second match in a new run. States $C$ and $A_i$ accept because one match has occurred.

| State | On $p$ | On $q$ |
| :- | :- | :- |
| $\to B_0$ | $\{B_1\}$ | $\{B_0\}$ |
| $B_1$ | $\{B_2\}$ | $\{B_0\}$ |
| $B_2$ | $\{C\}$ | $\{B_0\}$ |
| $C$ (accept) | $\emptyset$ | $\{A_0\}$ |
| $A_0$ (accept) | $\{A_1\}$ | $\{A_0\}$ |
| $A_1$ (accept) | $\{A_2\}$ | $\{A_0\}$ |
| $A_2$ (accept) | $\emptyset$ | $\{A_0\}$ |

Before reading $pppqp$, the live set is $\{B_0\}$. On the first $p$, the live moves give $\{B_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{B_0\}$ | Initial state or start closure |
| $p$ | $p$ | $\{B_1\}$ | $\{B_1\}$ |
| $p$ | $pp$ | $\{B_2\}$ | $\{B_2\}$ |
| $p$ | $ppp$ | $\{C\}$ | $\{C\}$ |
| $q$ | $pppq$ | $\{A_0\}$ | $\{A_0\}$ |
| $p$ | $pppqp$ | $\{A_1\}$ | $\{A_1\}$ |

$pppqp$ is accepted.

Before reading $pppqppp$, the live set is $\{B_0\}$. On the first $p$, the live moves give $\{B_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{B_0\}$ | Initial state or start closure |
| $p$ | $p$ | $\{B_1\}$ | $\{B_1\}$ |
| $p$ | $pp$ | $\{B_2\}$ | $\{B_2\}$ |
| $p$ | $ppp$ | $\{C\}$ | $\{C\}$ |
| $q$ | $pppq$ | $\{A_0\}$ | $\{A_0\}$ |
| $p$ | $pppqp$ | $\{A_1\}$ | $\{A_1\}$ |
| $p$ | $pppqpp$ | $\{A_2\}$ | $\{A_2\}$ |
| $p$ | $pppqppp$ | $\emptyset$ | $\emptyset$ |

$pppqppp$ is rejected.

**Check.** Separate runs at the $q$. The first string has run lengths three and one, yielding one occurrence. The second has two runs of length three and therefore has two occurrences.

**Answer.** **Start** $B_0$. **Accept set** $\{C, A_0, A_1, A_2\}$.
:::

:::question Repeat the block qrpp {#l4-q-pp-7d}
From Practice Problems, the unnumbered item (d) after Question 6. Give an NFA for strings over $\{p,q,r\}$ that consist of zero or any occurrences of $qrpp$.
:::

:::solution
**Given.** Read “consist of” as concatenation of whole copies of $qrpp$, with zero copies giving $\varepsilon$.

**Find.** A NFA for the specified language.

**Method.** Read one block around a cycle and accept only at its boundary.

State $S$ is at a block boundary. Read $q$ to enter $Q$, then $r$ to enter $R$. The first $p$ enters $P$ and the second returns to the boundary. A wrong symbol has no move, so every surviving path is following the block order. Ending partway round the cycle rejects.

| State | On $p$ | On $q$ | On $r$ |
| :- | :- | :- | :- |
| $\to S$ (accept) | $\emptyset$ | $\{Q\}$ | $\emptyset$ |
| $Q$ | $\emptyset$ | $\emptyset$ | $\{R\}$ |
| $R$ | $\{P\}$ | $\emptyset$ | $\emptyset$ |
| $P$ | $\{S\}$ | $\emptyset$ | $\emptyset$ |

Before reading $qrpp$, the live set is $\{S\}$. On the first $q$, the live moves give $\{Q\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $q$ | $q$ | $\{Q\}$ | $\{Q\}$ |
| $r$ | $qr$ | $\{R\}$ | $\{R\}$ |
| $p$ | $qrp$ | $\{P\}$ | $\{P\}$ |
| $p$ | $qrpp$ | $\{S\}$ | $\{S\}$ |

$qrpp$ is accepted.

Before reading $qrppq$, the live set is $\{S\}$. On the first $q$, the live moves give $\{Q\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $q$ | $q$ | $\{Q\}$ | $\{Q\}$ |
| $r$ | $qr$ | $\{R\}$ | $\{R\}$ |
| $p$ | $qrp$ | $\{P\}$ | $\{P\}$ |
| $p$ | $qrpp$ | $\{S\}$ | $\{S\}$ |
| $q$ | $qrppq$ | $\{Q\}$ | $\{Q\}$ |

$qrppq$ is rejected.

**Check.** Cut the input into four-symbol blocks. $qrpp$ is one valid block. The second input leaves a trailing $q$ after a full block, which is not a complete second copy.

**Answer.** **Start** $S$. **Accept set** $\{S\}$.
:::

:::question Begin and end with 1 and protect every 0 {#l4-q-rq-a15}
From Practice Questions on Regular Languages, first list, Question 15. Draw an NFA over $\{0,1\}$ for the strings that start and end with 1 and in which each 0 is immediately preceded by at least two 1s.
:::

:::solution
**Given.** A 0 needs the two preceding positions to be 1. A one-letter string $1$ meets both end tests.

**Find.** A NFA for the specified language.

**Method.** Keep the run of trailing 1s up to two, and remember when the most recent symbol is 0.

At $S$ the first symbol is due. Read 1 to enter $U$ with one trailing 1. Another 1 enters $V$, meaning two or more trailing 1s. A 0 is permitted only there, where it goes to $Z$ and resets the count. The next 1 from $Z$ restarts the count at $U$. Accept at $U$ and $V$, the states that end with 1.

| State | On $0$ | On $1$ |
| :- | :- | :- |
| $\to S$ | $\emptyset$ | $\{U\}$ |
| $U$ (accept) | $\emptyset$ | $\{V\}$ |
| $V$ (accept) | $\{Z\}$ | $\{V\}$ |
| $Z$ | $\emptyset$ | $\{U\}$ |

Before reading $1101$, the live set is $\{S\}$. On the first $1$, the live moves give $\{U\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $1$ | $1$ | $\{U\}$ | $\{U\}$ |
| $1$ | $11$ | $\{V\}$ | $\{V\}$ |
| $0$ | $110$ | $\{Z\}$ | $\{Z\}$ |
| $1$ | $1101$ | $\{U\}$ | $\{U\}$ |

$1101$ is accepted.

Before reading $11010$, the live set is $\{S\}$. On the first $1$, the live moves give $\{U\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{S\}$ | Initial state or start closure |
| $1$ | $1$ | $\{U\}$ | $\{U\}$ |
| $1$ | $11$ | $\{V\}$ | $\{V\}$ |
| $0$ | $110$ | $\{Z\}$ | $\{Z\}$ |
| $1$ | $1101$ | $\{U\}$ | $\{U\}$ |
| $0$ | $11010$ | $\emptyset$ | $\emptyset$ |

$11010$ is rejected.

**Check.** Check the endpoints and the two positions before every 0. In $1101$ the only 0 is at position three after $11$. In $11010$ the 0 at position five follows $01$, and it also makes the word end in 0.

**Answer.** **Start** $S$. **Accept set** $\{U, V\}$.
:::

{{fig:l4-rq-a15}} draws the transitions in the solution.

:::diagram l4-rq-a15
NFA for Practice Questions on Regular Languages, first list, Question 15.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{U, V\}$, and double circles mark its members. Follow the live paths on $11010$ and look for an accepting endpoint.
:::

:::question Unary length divisible by two or three {#l4-q-rq-a16}
From Practice Questions on Regular Languages, first list, Question 16. Draw an NFA over $\{0\}$ for the sheet’s language $L=\{0^k\mid k\bmod 2=0\text{ or }k\bmod={}3\}$.
:::

:::solution
**Given.** The second condition is incomplete as printed. Read it as $k\bmod 3=0$, parallel to the divisibility test for 2. The unary input $0^k$ has length $k$.

**Find.** A NFA for the specified language.

**Method.** Choose one of two cycles by a silent move and return to the selected start at multiples of its length.

From $S$ two silent choices start the remainder counters. The $P$ cycle alternates $P_0$ and $P_1$ on 0, so it returns to $P_0$ at even lengths. The $Q$ cycle visits $Q_0,Q_1,Q_2$ in order and returns to $Q_0$ at lengths divisible by three. Only the residue-zero state in each cycle accepts. The empty input reaches both such states through the silent start moves.

| State | On $0$ | On $\varepsilon$ |
| :- | :- | :- |
| $\to S$ | $\emptyset$ | $\{P_0, Q_0\}$ |
| $P_0$ (accept) | $\{P_1\}$ | $\emptyset$ |
| $P_1$ | $\{P_0\}$ | $\emptyset$ |
| $Q_0$ (accept) | $\{Q_1\}$ | $\emptyset$ |
| $Q_1$ | $\{Q_2\}$ | $\emptyset$ |
| $Q_2$ | $\{Q_0\}$ | $\emptyset$ |

Before reading $000$, the live set is $\{P_0, Q_0, S\}$. On the first $0$, the live moves give $\{P_1, Q_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{P_0, Q_0, S\}$ | Initial state or start closure |
| $0$ | $0$ | $\{P_1, Q_1\}$ | $E(\{P_1\}\cup \{Q_1\}\cup \emptyset)$ |
| $0$ | $00$ | $\{P_0, Q_2\}$ | $E(\{P_0\}\cup \{Q_2\})$ |
| $0$ | $000$ | $\{P_1, Q_0\}$ | $E(\{P_1\}\cup \{Q_0\})$ |

$000$ is accepted.

Before reading $00000$, the live set is $\{P_0, Q_0, S\}$. On the first $0$, the live moves give $\{P_1, Q_1\}$.

| Symbol read | Prefix read | Live states after | Why |
| :- | :- | :- | :- |
| Start | $\varepsilon$ | $\{P_0, Q_0, S\}$ | Initial state or start closure |
| $0$ | $0$ | $\{P_1, Q_1\}$ | $E(\{P_1\}\cup \{Q_1\}\cup \emptyset)$ |
| $0$ | $00$ | $\{P_0, Q_2\}$ | $E(\{P_0\}\cup \{Q_2\})$ |
| $0$ | $000$ | $\{P_1, Q_0\}$ | $E(\{P_1\}\cup \{Q_0\})$ |
| $0$ | $0000$ | $\{P_0, Q_1\}$ | $E(\{P_0\}\cup \{Q_1\})$ |
| $0$ | $00000$ | $\{P_1, Q_2\}$ | $E(\{P_1\}\cup \{Q_2\})$ |

$00000$ is rejected.

**Check.** Direct division gives $3=1\cdot 3$ and $5=2\cdot2+1=1\cdot3+2$. Length three qualifies via the second cycle and five fails both tests.

**Answer.** **Start** $S$. **Accept set** $\{P_0, Q_0\}$.
:::

{{fig:l4-rq-a16}} draws the transitions in the solution.

:::diagram l4-rq-a16
NFA for Practice Questions on Regular Languages, first list, Question 16.
:::

:::explain
The entry arrow marks $S$. The accept set is $\{P_0, Q_0\}$, and double circles mark its members. Follow the live paths on $00000$ and look for an accepting endpoint.
:::

## Quick Revision: Non-Determinism in Finite Automata {slides:none} {#l4-rev-nfa}

:::recap The NFA {#l4-rev-definition}
- An NFA is $(Q, \Sigma, \delta, q_0, F)$ with $\delta: Q \times$ ==$\Sigma_\varepsilon$== $\to$ ==$2^Q$==. [Definition](#l4-nfa-formal-definition)
- From one state on one symbol an NFA may have ==zero, one or many== moves; zero moves means the path ==stops==. [ABC NFA](#l4-abc-nfa)
- An ε move changes state ==without reading input==. [ABC NFA](#l4-abc-nfa)
- An NFA accepts $w$ when ==some== path ends in an accept state, and rejects when ==no path does==. [Acceptance](#l4-acceptance)
- On L4-3, $\delta(B, \varepsilon) =$ ==$\{C\}$==; the set ==$\{B, C\}$== is the ε-closure $E(\{B\})$. [ABC NFA](#l4-abc-nfa)
:::

:::recap The slides' machines {#l4-rev-machines}
| Machine | Language | Fact to recall | Where |
| :- | :- | :- | :- |
| L4-3 (A, B, C) | strings with a ==1== | accepts $010$ with live set ==$\{A, B, C\}$== | [ABC NFA](#l4-abc-nfa) |
| L4-4 ($q_1$ to $q_4$) | strings containing ==$101$ or $11$== | live set after $010110$ is ==$\{q_1, q_3, q_4\}$== | [Tree](#l4-computation-tree) |
| L4-9 | third last symbol 1 | NFA 4 states, DFA ==8== states | [Third last](#l4-third-last) |
| L4-10 | length divisible by 2 or 5 | ==ε moves== choose the cycle; accepts $\varepsilon$ | [Divisible](#l4-div-2-or-5) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| nondeterministic finite automaton | NFA; NFAs; non-deterministic finite automaton | #l4-non-determinism-in-finite-automata | A finite automaton that may have zero, one or several moves on a symbol, and moves on ε; it accepts when some path ends in an accept state. |
| non-determinism | nondeterminism; nondeterministic | #l4-nondeterminism | Having several possible moves at once, all followed side by side. |
| computation path | computation paths; path | #l4-nondeterminism | One sequence of choices of an NFA on an input, one move at each step. |
| ε move | epsilon transition; ε moves; epsilon move | #l4-nondeterminism | A move that changes state without reading an input symbol. |
| $\Sigma_\varepsilon$ | | #l4-abc-nfa | The input alphabet with the empty string added, $\Sigma \cup \{\varepsilon\}$: the possible labels of an NFA edge. |
| computation tree | | #l4-computation-tree | A tree of all paths of an NFA on one input: one level per symbol read, one node per state a path is in. |
| live | | #l4-computation-tree | A state is live after a symbol when some path of the NFA is in it at that point. |
| power set | $2^Q$ | #l4-nfa-formal-definition | The set of all subsets of a set; $2^Q$ has $2^{|Q|}$ members. |
| L(N) | | #l4-acceptance | The language of an NFA $N$: the set of strings $N$ accepts. |
| Several moves, or none | | | hide |
| Paths run side by side | | | hide |
| Moves on ε | | | hide |
| Acceptance by some path | | | hide |
| Zero, one or many moves | | | hide |
| Labels come from $\Sigma_\varepsilon$ | | | hide |
| An ε move keeps both states | | | hide |
:::
