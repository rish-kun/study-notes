# Minimization of DFA {slides:L10-1} {#l10-minimization-of-dfa}

Two Deterministic Finite Automata (DFA) can accept exactly the same language while one of them has many more states than it needs. This chapter shows how to find the states that do the same job and merge them. The result is a DFA with the fewest possible states for its language. The method compares states by the strings they accept, first strings of length 0, then 1, then 2, until nothing changes.

## Recap of the Regular Languages So Far {slides:L10-2} {#l10-recap}

[Slide 2](#slide:L10-2) recalls where the course stands before minimization. Each point is taught in its own chapter:

- **Models**: DFAs ([part 1](#l1-dfa-formal-definition)), NFAs ([part 2](#l4-nfa-formal-definition)) and regular expressions ([part 4](#l6-re-formal-definition)).
- **They all describe the same class**, the regular languages.
- **Conversions**: NFA to DFA by the subset construction ([part 3](#l5-subset-construction)), regular expression to NFA ([part 5](#l7-re-to-nfa)), and DFA to regular expression through a GNFA ([part 5](#l7-gnfa)).
- **Closure properties**: union, star, intersection, difference, complement and reversal ([part 6](#l9-closure-regular-operations)). The slide also lists "subset". That cannot mean closure under taking subsets: $\{0^n1^n \mid n \ge 0\}$ is a subset of the regular language $\{0, 1\}^*$ and is not regular ([part 8](#l11-non-regular-languages)).

## Why Minimize {slides:L10-3} {#l10-why}

A DFA built by a construction, such as the subset construction, often has states that repeat each other's work. Every extra state costs memory in a program and wires in a circuit.

[Slide 3](#slide:L10-3) puts it this way. **Every DFA accepts a unique language**, but **in general there may be many DFAs for one language**. **In practice we want the DFA with the minimal number of states.** For example, a 2-state DFA recognizes the strings of even length: one state means "even so far", the other "odd so far". The 3-state DFA of Slide 12 recognizes the same strings, and minimization turns it into the 2-state one.

## Which States Can Be Merged {slides:L10-4} {#l10-merge-idea}

Two states can be merged when nobody reading the input could ever tell which of the two the machine is in. [Slide 4](#slide:L10-4) says: **two states can be merged if they behave the same, in terms of acceptance, on the same input string**. Starting from each of the two states and reading the same string, either both runs end in accept states, or both end in non-accept states. That must hold for every string.

### A Four-State Example {slides:L10-5} {#l10-example-four}

[Slide 5](#slide:L10-5) gives a small DFA in which two states can be merged. Its start state is $q_0$ and its only accept state is $q_3$:

| State | on 0 | on 1 |
| :- | :- | :- |
| $\to q_0$ | $q_1$ | $q_3$ |
| $q_1$ | $q_2$ | $q_1$ |
| $q_2$ | $q_1$ | $q_3$ |
| $q_3$ (accept) | $q_3$ | $q_1$ |

The slide compares two pairs.

- **$q_0$ and $q_2$ behave the same.** Both are non-accepting, and on each symbol they go to the same state: on 0 to $q_1$, on 1 to $q_3$. After the first symbol their runs are identical, so every string gives the same answer from both. They are **equivalent**.
- **$q_2$ and $q_3$ do not.** The slide's reason: on 1, $q_2$ goes to the accept state $q_3$, while $q_3$ goes to the non-accept state $q_1$; so the string $1$ is accepted from $q_2$ and rejected from $q_3$. A shorter reason also works: $q_3$ accepts and $q_2$ does not, so even the empty string tells them apart.

{slides:L10-6}

[Slide 6](#slide:L10-6) merges $q_0$ and $q_2$ into one state $[q_0q_2]$. {{fig:l10-four-state}} shows the DFA before and after.

:::diagram l10-four-state
The DFA of Slide 5 (left) and its minimal DFA of Slide 6 (right): the equivalent states $q_0$ and $q_2$, shaded blue, become the single state $[q_0q_2]$.
:::

:::explain
On the left, $q_0$ and $q_2$ are blue: both send 0 to $q_1$ and 1 to $q_3$. On the right they are one blue state $[q_0q_2]$, which keeps those two arrows. The arrow from $q_1$ on 0, which went to $q_2$, now goes to $[q_0q_2]$. $q_3$ is the accept state on both sides. Count the states on each side, and find the arrow that changed its target.
:::

The merged state takes the moves both states shared, and every arrow that entered $q_0$ or $q_2$ now enters $[q_0q_2]$. The start state is the merged state that contains $q_0$. So the minimal DFA has 3 states: $[q_0q_2]$, $q_1$ and $q_3$.

## State Equivalence {slides:L10-7} {#l10-state-equivalence}

"Behave the same on every string" needs a precise form before it can be checked. It uses the extended transition function: $\delta(p, w)$ is the state reached from $p$ by reading the whole string $w$, one symbol after another, with $\delta(p, \varepsilon) = p$.

[Slide 7](#slide:L10-7) defines two states $p$ and $q$ to be **equivalent**, also called **indistinguishable** and written $p \equiv q$, as follows. No string leads from one of them to an accept state and from the other to a non-accept state. In symbols, for every $w \in \Sigma^*$:

$$
\delta(p, w) \in F \iff \delta(q, w) \in F
$$

The slide writes this as two conditions joined by "or": "$\delta(p, w) \in F$ implies $\delta(q, w) \in F$, or $\delta(p, w) \notin F$ implies $\delta(q, w) \notin F$". The two must hold **together**, so "or" is an erratum for "and". With "or", a state $p$ from which every string is rejected would count as equivalent to every other state, because the first condition would hold for free.

{slides:L10-8}

[Slide 8](#slide:L10-8) gives the opposite. $p$ and $q$ are **distinguishable**, not equivalent, if some string $w$ has

$$
\delta(p, w) \in F \text{ and } \delta(q, w) \notin F, \quad \text{or} \quad \delta(p, w) \notin F \text{ and } \delta(q, w) \in F
$$

Such a $w$ is a **separating string** for $p$ and $q$; the slide says $p$ and $q$ are separated by a string of length $k$, where $k = |w|$. In the four-state example, $\varepsilon$ separates $q_2$ and $q_3$.

{slides:L10-9}

Checking every string is impossible, since there are infinitely many. So [Slide 9](#slide:L10-9) looks at short strings first. $p$ and $q$ are **$k$-equivalent**, written $p \equiv_k q$, if **no string of length at most $k$ separates them**. Its three consequences:

- **$k$-equivalent states are also $(k-1)$-, $(k-2)$-, ..., 0-equivalent**: a string of length at most $k - 1$ also has length at most $k$.
- **Equivalent states are always 0-equivalent**: equivalence rules out every separating string, the empty one included.
- **Any two final states are 0-equivalent, and any two non-final states are 0-equivalent**, but they need not be 1-equivalent. The only string of length 0 is $\varepsilon$, and $\varepsilon$ separates exactly a final state from a non-final one.

### The Chain A to E {slides:L10-10} {#l10-chain}

States can agree on all short strings and still differ on a longer one, as [Slide 10](#slide:L10-10) shows. Its machine reads only the symbol 0: $A \xrightarrow{0} B \xrightarrow{0} C \xrightarrow{0} D \xrightarrow{0} E$, with $E$ accepting. Moves the drawing leaves out go to a dead state, which accepts nothing, so this is a partial DFA. {{fig:l10-chain}} redraws it.

:::diagram l10-chain
The chain of Slide 10: five states on the symbol 0, only $E$ accepting. $A$ and $B$ agree on every string of length at most 2 and are separated by $000$.
:::

:::explain
The states sit in a row, $A$ at the start and $E$, with the double circle, at the end. Each arrow reads one 0. Below the chain, the blue bracket marks the three moves from $A$, which end at $D$; the amber bracket marks the three moves from $B$, which end at $E$. Find how many 0s it takes from each state to reach $E$.
:::

From $A$, the strings $\varepsilon$, $0$ and $00$ end in $A$, $B$ and $C$; from $B$ they end in $B$, $C$ and $D$. None of those six states accepts, so no string of length 0, 1 or 2 separates $A$ and $B$: **$A \equiv_2 B$**. But $\delta(A, 000) = D \notin F$ and $\delta(B, 000) = E \in F$, so $000$ separates them: they are **not 3-equivalent**, and so not equivalent.

## The Minimization Algorithm {slides:L10-11} {#l10-minimization-algorithm}

The chain shows that we may need longer and longer strings to tell states apart. A **$k$-equivalence class** is a maximal group of states whose members agree on every acceptance test with a string of length at most $k$. Maximal means that the group includes all states that agree on those tests. Write $E_k$ for the set of these classes. The algorithm builds one level from the previous level.

The key fact (an addition that makes the slides' step 2 work): **$p \equiv_{k+1} q$ exactly when $p \equiv_k q$ and, for every symbol $a$, $\delta(p, a) \equiv_k \delta(q, a)$.** The reason: a string of length $1$ to $k + 1$ is one symbol $a$ followed by a string of length at most $k$. Reading it from $p$ and from $q$ means first moving to $\delta(p, a)$ and $\delta(q, a)$, then reading the short rest. So no such string separates $p$ and $q$ exactly when, for each $a$, no short string separates $\delta(p, a)$ and $\delta(q, a)$.

A state is **reachable** if some string takes the DFA from its start state to that state. In the four-state example, reading $00$ reaches $q_2$ via $q_1$, and reading $1$ reaches $q_3$. The empty string reaches $q_0$, so all four states take part in the refinement.

[Slide 11](#slide:L10-11) and [Slides 15 to 17](#slide:L10-15) describe the **equivalence class algorithm**. The card adds a reachability step so the resulting DFA has only states it can visit from the start.

{slides:L10-15..17}

:::steps Minimizing a DFA by $k$-equivalence {#l10-min-steps}
1. **Keep reachable states.** Mark $q_0$. Follow the moves from each newly marked state on every input symbol and mark their targets. When there are no newly marked states left to check, discard the unmarked states.
2. **Build $E_0$** ([Slide 11](#slide:L10-11), [Slide 16](#slide:L10-16)). Group the marked states by whether they accept the empty string. Keep only nonempty groups.
3. **Build $E_{k+1}$ from $E_k$** ([Slide 16](#slide:L10-16)). Within each class, group states by the classes their moves reach. Use the same order of input symbols for every state. Two states stay together if their lists of successor classes match. Different lists put the states in different groups.
4. **Check whether the classes changed** ([Slide 17](#slide:L10-17)).
   - *$E_{k+1} = E_k$:* Go to step 5. Applying step 3 to the same classes gives the same result, so the classes agree on tests of every length.
   - *$E_{k+1} \ne E_k$:* Go back to step 3 with $k + 1$.
5. **Build the minimal DFA** ([Slide 11](#slide:L10-11), step 3). Make one state per final class of reachable states. The class containing $q_0$ is the start state. A class accepts if its members accept. On each symbol, send the class to the class reached by any member's move. Step 4 guarantees that all members agree on the destination class.
:::

Each round either increases the number of classes or stops. Each class contains at least one reachable state, so their number is bounded by the number of reachable states.

:::widget dfa-min preset=l10-5 k=0
Run the steps on the four-state DFA of Slide 5: at E1 the class {q0, q1, q2} splits, and at E2 nothing changes, leaving the three states of Slide 6.
:::

### A Three-State Example {slides:L10-12} {#l10-three-state}

The first run of the algorithm needs only one round. [Slide 12](#slide:L10-12) takes the DFA with $q_0$ (start, accept): 0 to $q_1$, 1 to $q_2$; and $q_1$, $q_2$: 0 and 1 to $q_0$.

**Given.** States $q_0$, $q_1$, $q_2$; $F = \{q_0\}$; the moves above.

**Find.** The equivalence classes and the minimal DFA.

**Method.** The steps card: $E_0$ by acceptance, then split by the classes of the successors.

1. **$E_0$.** $\varepsilon$ separates $q_0$ from $q_1$ and $q_2$, so $E_0 = \{\{q_0\}, \{q_1, q_2\}\}$.

{slides:L10-13}

2. **$E_1$** ([Slide 13](#slide:L10-13)). A class with one state cannot split, so only $\{q_1, q_2\}$ is checked. On 0, $q_1$ goes to $q_0$ and $q_2$ goes to $q_0$: same class. On 1, both go to $q_0$: same class. So they stay together: $E_1 = \{\{q_0\}, \{q_1, q_2\}\}$.

{slides:L10-14}

3. **Stop** ([Slide 14](#slide:L10-14)). $E_1 = E_0$, so these are the equivalence classes.

**Check.** Find the language another way. Every move from $q_0$ leaves it and every move from $q_1$ or $q_2$ returns to it, so the machine is back in $q_0$ exactly after an even number of symbols. The language is the strings of even length, which the 2-state machine "even so far, odd so far" recognizes. So 2 states are enough, as the classes say.

**Answer.** Two classes, so the minimal DFA has **2 states**: $q_0$ (start, accept) and $[q_1q_2]$, with every symbol moving between them. {{fig:l10-three-state}} shows both machines.

:::diagram l10-three-state
The DFA of Slide 12 (left) and its minimal DFA of Slide 14 (right): $q_1$ and $q_2$ always return to $q_0$, so they merge into $[q_1q_2]$.
:::

:::explain
On the left, $q_0$ is the start and accept state; it sends 0 to $q_1$ and 1 to $q_2$, and both send 0 and 1 back. $q_1$ and $q_2$ are shaded amber. On the right they are one amber state, and both arrows carry the labels 0 and 1. Find the length of a string that ends in $q_0$ on the right.
:::

:::widget dfa-min preset=l10-12 k=0
Step from E0 to E1 and watch the class {q1, q2}: for each symbol, check that both successors land in the same class.
:::

### The Eight-State Example {slides:L10-18} {#l10-eight-state}

A bigger DFA may need several rounds. In the eight-state DFA of [Slide 18](#slide:L10-18), one group splits at length 2. The walkthrough reproduces the slide's refinement before pruning unreachable states. {{fig:l10-eight-state}} shows the DFA over $\{0, 1\}$ with start $q_0$ and sole accept state $q_2$.

:::diagram l10-eight-state
The eight-state DFA of Slide 18: start $q_0$, accept state $q_2$; $q_3$, shaded grey, has no arrow coming in.
:::

:::explain
$q_0$ has the start arrow and $q_2$ the double circle. The top row holds $q_0$ to $q_3$ and the bottom row $q_4$ to $q_7$. $q_3$ is grey: arrows leave it, but none enters it from another state. Find the two arrows that leave $q_6$, and the states they reach.
:::

**Given.** The transition table, read from the slide:

| State | on 0 | on 1 |
| :- | :- | :- |
| $\to q_0$ | $q_1$ | $q_5$ |
| $q_1$ | $q_6$ | $q_2$ |
| $q_2$ (accept) | $q_0$ | $q_2$ |
| $q_3$ | $q_2$ | $q_6$ |
| $q_4$ | $q_7$ | $q_5$ |
| $q_5$ | $q_2$ | $q_6$ |
| $q_6$ | $q_6$ | $q_4$ |
| $q_7$ | $q_6$ | $q_2$ |

**Find.** $E_0$, $E_1$, $E_2$, $E_3$ and the minimal DFA.

**Method.** To refine a class, write each state's successor class in the current $E_k$ on 0 first, then on 1.

{pin:l10-eight-state}

Each row of the tables reads two arrows from the [eight-state DFA](#fig:l10-eight-state).

**$E_0$** ([Slide 18](#slide:L10-18)). The empty string separates $q_2$ from every other state: $E_0 = \{\{q_2\}, \{q_0, q_1, q_3, q_4, q_5, q_6, q_7\}\}$. Call the accept class $F$ and the other class $N$.

{slides:L10-19}

**$E_1$** ([Slide 19](#slide:L10-19)). For each state of $N$, the classes of its successors on 0 and on 1:

| State | on 0 goes to | its class | on 1 goes to | its class | Why |
| :- | :- | :-: | :- | :-: | :- |
| $q_0$ | $q_1$ | $N$ | $q_5$ | $N$ | pair (N, N) |
| $q_1$ | $q_6$ | $N$ | $q_2$ | $F$ | pair (N, F) |
| $q_3$ | $q_2$ | $F$ | $q_6$ | $N$ | pair (F, N) |
| $q_4$ | $q_7$ | $N$ | $q_5$ | $N$ | pair (N, N) |
| $q_5$ | $q_2$ | $F$ | $q_6$ | $N$ | pair (F, N) |
| $q_6$ | $q_6$ | $N$ | $q_4$ | $N$ | pair (N, N) |
| $q_7$ | $q_6$ | $N$ | $q_2$ | $F$ | pair (N, F) |

States with the same pair stay together: $(N, N)$ gives $\{q_0, q_4, q_6\}$, $(N, F)$ gives $\{q_1, q_7\}$, $(F, N)$ gives $\{q_3, q_5\}$. So $E_1 = \{\{q_2\}, \{q_0, q_4, q_6\}, \{q_1, q_7\}, \{q_3, q_5\}\}$, as on the slide.

{slides:L10-20}

**$E_2$** ([Slide 20](#slide:L10-20)). Name the classes of $E_1$: $F = \{q_2\}$, $X = \{q_0, q_4, q_6\}$, $Y = \{q_1, q_7\}$, $Z = \{q_3, q_5\}$. Check each class with more than one state:

| State | on 0, class in $E_1$ | on 1, class in $E_1$ | Why |
| :- | :-: | :-: | :- |
| $q_0$ | $q_1$: $Y$ | $q_5$: $Z$ | pair (Y, Z) |
| $q_4$ | $q_7$: $Y$ | $q_5$: $Z$ | pair (Y, Z) |
| $q_6$ | $q_6$: $X$ | $q_4$: $X$ | pair (X, X): splits off |
| $q_1$ | $q_6$: $X$ | $q_2$: $F$ | pair (X, F) |
| $q_7$ | $q_6$: $X$ | $q_2$: $F$ | pair (X, F) |
| $q_3$ | $q_2$: $F$ | $q_6$: $X$ | pair (F, X) |
| $q_5$ | $q_2$: $F$ | $q_6$: $X$ | pair (F, X) |

Only $X$ splits: $q_6$ leaves $q_0$ and $q_4$. So $E_2 = \{\{q_2\}, \{q_0, q_4\}, \{q_6\}, \{q_1, q_7\}, \{q_3, q_5\}\}$.

The slide argues the split with the string $01$: $\delta(q_0, 01) = q_2 \in F$ and $\delta(q_4, 01) = q_2 \in F$, but $\delta(q_6, 01) = q_4 \notin F$. That string is a separating string of length 2, and it agrees with the table: on 0, $q_6$ stays in $X$ while $q_0$ and $q_4$ go to $Y$, and on 1 from there, $Y$ reaches $F$ while $X$ does not. For the classes that do not split, the slide shows one string each ($00$ for $\{q_1, q_7\}$, $01$ for $\{q_3, q_5\}$). One string agreeing proves nothing by itself; what keeps a class together is the per-symbol check of the table.

{slides:L10-21}

**$E_3$** ([Slide 21](#slide:L10-21)). Name the classes of $E_2$: $F$, $P = \{q_0, q_4\}$, $S = \{q_6\}$, $Y = \{q_1, q_7\}$, $Z = \{q_3, q_5\}$.

| State | on 0, class in $E_2$ | on 1, class in $E_2$ | Why |
| :- | :-: | :-: | :- |
| $q_0$ | $q_1$: $Y$ | $q_5$: $Z$ | pair (Y, Z) |
| $q_4$ | $q_7$: $Y$ | $q_5$: $Z$ | pair (Y, Z) |
| $q_1$ | $q_6$: $S$ | $q_2$: $F$ | pair (S, F) |
| $q_7$ | $q_6$: $S$ | $q_2$: $F$ | pair (S, F) |
| $q_3$ | $q_2$: $F$ | $q_6$: $S$ | pair (F, S) |
| $q_5$ | $q_2$: $F$ | $q_6$: $S$ | pair (F, S) |

No class splits, so $E_3 = E_2$ and the algorithm stops.

{pin:none}

{slides:L10-22}

[Slide 22](#slide:L10-22) collects the levels, drawn in {{fig:l10-eight-classes}}.

:::diagram l10-eight-classes
The classes of the eight-state DFA level by level: each row is one $E_k$, and cells with the same colour and letter are one class. $q_6$ leaves $q_0$ and $q_4$ at $E_2$, and $E_3$ repeats $E_2$.
:::

:::explain
The columns are the states $q_0$ to $q_7$ and the rows are $E_0$ to $E_3$. The green F is $q_2$ on every row. In row $E_1$ the grey N cells split into blue X, amber Y and violet Z. In row $E_2$ the blue cell of $q_6$ turns into a red S. Compare rows $E_2$ and $E_3$ cell by cell.
:::

The slide's table names each state by the members of its final class. The start state is $[q_0q_4]$ and the accept state is $q_2$.

| State | on 0 | on 1 |
| :- | :- | :- |
| $\to [q_0q_4]$ | $[q_1q_7]$ | $[q_3q_5]$ |
| $[q_1q_7]$ | $q_6$ | $q_2$ |
| $[q_3q_5]$ | $q_2$ | $q_6$ |
| $q_2$ (accept) | $[q_0q_4]$ | $q_2$ |
| $q_6$ | $q_6$ | $[q_0q_4]$ |

**Check.** Rebuild each row from one member of the class. $q_4$ on 0 goes to $q_7 \in [q_1q_7]$ and on 1 to $q_5 \in [q_3q_5]$, as the first row says for $q_0$. $q_7$ on 0 goes to $q_6$ and on 1 to $q_2$, matching $q_1$. $q_3$ on 0 goes to $q_2$ and on 1 to $q_6$, matching $q_5$. $q_6$ on 1 goes to $q_4 \in [q_0q_4]$. All 10 cells agree with the original table. A program also ran the original DFA and this one on every string up to length 11, and they accept the same strings.

**Answer.** The minimal DFA has **5 states**, down from 8. {{fig:l10-eight-min}} draws it.

:::diagram l10-eight-min
The minimal DFA of Slide 22: five states, $[q_0q_4]$ the start state and $q_2$ the accept state.
:::

:::explain
$[q_0q_4]$ has the start arrow; $q_2$ has the double circle and a loop on 1. $[q_1q_7]$ sends 0 to $q_6$ and 1 to $q_2$; $[q_3q_5]$ does the opposite. $q_6$ loops on 0 and returns to $[q_0q_4]$ on 1. Find the walk of $01$ from the start and check that it ends in the accept state.
:::

**Pruning $q_3$.** No arrow enters $q_3$, so it is unreachable. Its class survives because $q_5$ is reached from the start by $1$. Pruning first gives the same five-state DFA, with $[q_3q_5]$ renamed $[q_5]$ in the [slide's result](#fig:l10-eight-min). In {{q:l10-q-unreachable}}, pruning removes a whole class.

:::widget dfa-min preset=l10-18 k=0
Step through E0 to E3. Before each step, predict which class splits by writing the successor classes of each state; at the end, check the five-state machine against the table.
:::

:::pitfall Two mistakes in minimizing
- **Keeping a class together because one string gives the same answer.** On Slide 20, $q_1$ and $q_7$ both reject $00$, but that alone does not show they are 2-equivalent. Check every symbol against the classes of the current level.
- **Comparing with the next level's classes, or with acceptance only.** Refinement uses the classes of $E_k$. When building $E_2$, the pair $(X, X)$ of $q_6$ differs from $(Y, Z)$ of $q_0$ although all four successors are non-accepting.
:::

{slides:L10-23}

:::question The practice DFA {#l10-q-practice}
From Slide L10-23: generate the minimal DFA of the following DFA over $\Sigma = \{a, b\}$ using the state equivalence method. Start $q_0$; accept states $q_0$ and $q_2$; moves $q_0$: $a$ to $q_1$, $b$ to $q_3$; $q_1$: $a$ to $q_2$, $b$ to $q_4$; $q_2$: $a$ to $q_1$, $b$ to $q_3$; $q_3$: $a$ to $q_4$, $b$ to $q_0$; $q_4$: $a$ and $b$ to $q_4$.
:::

:::solution
**Given.**

| State | on $a$ | on $b$ |
| :- | :- | :- |
| $\to q_0$ (accept) | $q_1$ | $q_3$ |
| $q_1$ | $q_2$ | $q_4$ |
| $q_2$ (accept) | $q_1$ | $q_3$ |
| $q_3$ | $q_4$ | $q_0$ |
| $q_4$ | $q_4$ | $q_4$ |

**Find.** $E_0, E_1, \dots$ until no change, and the minimal DFA.

**Method.** Split by acceptance, then by the classes of the successors on $a$ and $b$, until a level repeats.

1. **$E_0$.** Accept states $\{q_0, q_2\}$ and the rest $\{q_1, q_3, q_4\}$. Call them $A$ and $R$.
2. **$E_1$.** The successor classes in $E_0$:

| State | on $a$ | on $b$ | Why |
| :- | :-: | :-: | :- |
| $q_0$ | $q_1$: $R$ | $q_3$: $R$ | pair (R, R) |
| $q_2$ | $q_1$: $R$ | $q_3$: $R$ | pair (R, R): stays with $q_0$ |
| $q_1$ | $q_2$: $A$ | $q_4$: $R$ | pair (A, R) |
| $q_3$ | $q_4$: $R$ | $q_0$: $A$ | pair (R, A) |
| $q_4$ | $q_4$: $R$ | $q_4$: $R$ | pair (R, R) |

   $R$ splits three ways, so $E_1 = \{\{q_0, q_2\}, \{q_1\}, \{q_3\}, \{q_4\}\}$.
3. **$E_2$.** Only $\{q_0, q_2\}$ has two states. On $a$ both go to $q_1$ and on $b$ both go to $q_3$: the same states, so the same classes. $E_2 = E_1$: stop.
4. **The minimal DFA.** Four states: $[q_0q_2]$ (start, accept), $q_1$, $q_3$, $q_4$, with $[q_0q_2]$: $a$ to $q_1$, $b$ to $q_3$; $q_1$: $a$ to $[q_0q_2]$, $b$ to $q_4$; $q_3$: $a$ to $q_4$, $b$ to $[q_0q_2]$; $q_4$: $a$ and $b$ to $q_4$.

**Check.** Run $aa$ and $abb$ on both machines. Original: $aa$ goes $q_0 \to q_1 \to q_2$, accepted; minimal: $[q_0q_2] \to q_1 \to [q_0q_2]$, accepted. Original: $abb$ goes $q_0 \to q_1 \to q_4 \to q_4$, rejected; minimal: $[q_0q_2] \to q_1 \to q_4 \to q_4$, rejected. The same answers.

**Answer.** The minimal DFA has **4 states**: $q_0$ and $q_2$ merge into $[q_0q_2]$, and $q_1$, $q_3$ and the dead state $q_4$ stay apart.
:::

:::widget dfa-min preset=l10-23 k=0
Try the practice problem yourself first, then step through to compare your E0 and E1.
:::

:::question Separating strings {#l10-q-separating}
In the eight-state DFA of Slide 18, find a shortest separating string for each pair: (a) $q_0$ and $q_1$; (b) $q_1$ and $q_3$; (c) $q_6$ and $q_7$; (d) $q_4$ and $q_6$. Use the levels $E_0$ to $E_2$ to say how long the string must be.
:::

:::solution
**Given.** The table of Slide 18, $F = \{q_2\}$; $E_0$, $E_1$, $E_2$ as computed in the notes.

**Find.** A shortest separating string for each pair.

**Method.** If two states first fall into different classes at level $E_k$, a shortest separating string has length $k$. Find the level, then follow the symbol that caused the split.

1. **(a) $q_0$ and $q_1$.** Together in $E_0$, apart in $E_1$: length 1. On 1, $q_0$ goes to $q_5 \notin F$ and $q_1$ goes to $q_2 \in F$. The string $1$ separates them.
2. **(b) $q_1$ and $q_3$.** Apart in $E_1$: length 1. On 0, $q_1$ goes to $q_6 \notin F$ and $q_3$ goes to $q_2 \in F$. The string $0$ separates them.
3. **(c) $q_6$ and $q_7$.** Apart in $E_1$: length 1. On 1, $q_6$ goes to $q_4 \notin F$ and $q_7$ goes to $q_2 \in F$. The string $1$ separates them.
4. **(d) $q_4$ and $q_6$.** Together in $E_1$, apart in $E_2$: length 2. On 0, $q_4$ goes to $q_7$ and $q_6$ goes to $q_6$, which part (c) separated by $1$. So $01$ separates $q_4$ and $q_6$: $\delta(q_4, 01) = q_2 \in F$ and $\delta(q_6, 01) = q_4 \notin F$.

**Check.** A program searched all strings by length for each pair and found the same lengths: 1, 1, 1 and 2, with the strings $1$, $0$, $1$ and $01$.

**Answer.** (a) $1$, (b) $0$, (c) $1$, (d) $01$.
:::

:::question Remove unreachable states first {#l10-q-unreachable}
A DFA over $\{0, 1\}$ has start state $A$ and accept states $B$ and $C$. Its moves are $A$: 0 to $B$, 1 to $A$; $B$: 0 to $B$, 1 to $A$; $C$: 0 and 1 to $C$.

- (a) Mark the reachable states and identify any state to discard.
- (b) Run the refinement and give the minimal DFA.
- (c) What would refinement keep if you skipped the reachability step?
:::

:::solution
**Given.** $A$: 0 to $B$, 1 to $A$; $B$: 0 to $B$, 1 to $A$; $C$: 0 and 1 to $C$. $F = \{B, C\}$, start $A$.

**Find.** (a) The reachable states. (b) The minimal DFA. (c) The classes you get if you skip pruning.

**Method.** Mark states from the start, then group reachable states by acceptance and refine by successor classes.

**(a) Reachable states.** Mark $A$ first. Its move on 0 marks $B$ and its move on 1 returns to $A$. From $B$, 0 returns to $B$ and 1 goes to $A$. Both targets are already marked. Discard $C$ because it was never marked.

**(b) Minimal DFA.**

1. **$E_0$.** $B$ accepts the empty string and $A$ rejects it, so $E_0 = \{\{A\}, \{B\}\}$.
2. **$E_1$.** Each class has one member, so $E_1 = E_0$ and refinement stops.
3. **Moves.** Both classes go to $\{B\}$ on 0 and to $\{A\}$ on 1. The start class is $\{A\}$ and the accept class is $\{B\}$.

**(c) If you skip pruning.** $E_0$ puts $B$ and $C$ together because both accept. On 0 each stays in that class. On 1, $B$ goes to $A$ and $C$ stays in $\{B,C\}$, so $E_1 = \{\{A\},\{B\},\{C\}\}$. The three singleton classes give $E_2 = E_1$, leaving a class the start cannot reach.

**Check.** Read the language directly from the original moves out of $A$ and $B$. A nonempty input ends in $B$ exactly when its last symbol is 0. The two-state DFA has that behavior, as $10$ ends in $\{B\}$ and $01$ ends in $\{A\}$.

**Answer.** (a) $A$ and $B$ are reachable. (b) The minimal DFA has **2 states**, with start $\{A\}$ and accept state $\{B\}$. (c) Skipping pruning leaves a third class, $\{C\}$.
:::

:::question Are two DFAs equivalent? {#l10-q-equivalent-dfas}
DFA $M_1$ is the three-state DFA of Slide 12. DFA $M_2$ has states $r_0$, $r_1$, $r_2$ and $r_3$, start $r_0$, accept states $r_0$ and $r_2$. Every symbol moves $r_0 \to r_1 \to r_2 \to r_3 \to r_0$. Decide whether $L(M_1) = L(M_2)$ by minimizing both.
:::

:::solution
**Given.** $M_1$: minimal form found in the notes, 2 states, $q_0$ (start, accept) and $[q_1q_2]$, every symbol switching between them. $M_2$: a ring of 4 states, accepting $r_0$ and $r_2$.

**Find.** Whether the two languages are equal.

**Method.** Minimize $M_2$ and compare it with the minimal $M_1$, renaming states; equal minimal DFAs mean equal languages.

1. **$E_0$ of $M_2$.** $\{\{r_0, r_2\}, \{r_1, r_3\}\}$.
2. **$E_1$.** $r_0$ goes to $r_1$ and $r_2$ goes to $r_3$, both in $\{r_1, r_3\}$, on every symbol. $r_1$ goes to $r_2$ and $r_3$ goes to $r_0$, both in $\{r_0, r_2\}$. No split: $E_1 = E_0$.
3. **Minimal $M_2$.** Two states, $[r_0r_2]$ (start, accept) and $[r_1r_3]$, every symbol switching between them.
4. **Compare.** Rename $[r_0r_2]$ as $q_0$ and $[r_1r_3]$ as $[q_1q_2]$: the two minimal DFAs are the same machine.

**Check.** Run $011$, of length 3, on the originals: $M_1$ goes $q_0 \to q_1 \to q_0 \to q_2$, rejected; $M_2$ goes $r_0 \to r_1 \to r_2 \to r_3$, rejected. Run $01$: $M_1$ ends in $q_0$, accepted; $M_2$ ends in $r_2$, accepted.

**Answer.** **Yes**, $L(M_1) = L(M_2)$: both minimize to the same 2-state DFA, the strings of even length.
:::

:::question How many levels can minimization need? {#l10-q-chain-levels}
Complete the chain of Slide 10 into a DFA over $\{0\}$ by adding a dead state $X$: $A \to B \to C \to D \to E \to X$ on 0, and $X$ loops on 0; only $E$ accepts. Run the equivalence algorithm level by level and say how many states the minimal DFA has.
:::

:::solution
**Given.** States $A, B, C, D, E, X$ over $\{0\}$; moves on 0: $A \to B$, $B \to C$, $C \to D$, $D \to E$, $E \to X$, $X \to X$; $F = \{E\}$.

**Find.** $E_0, E_1, \dots$ and the size of the minimal DFA.

**Method.** One symbol, so each state has one successor; split a class when the successors' classes differ.

1. **$E_0$.** $\{E\}$ and $\{A, B, C, D, X\}$.
2. **$E_1$.** In the second class, $D$ goes to $E$ (the accept class) while $A$, $B$, $C$, $X$ go to $B$, $C$, $D$, $X$, all in the non-accept class. $D$ splits off: $\{E\}, \{D\}, \{A, B, C, X\}$.
3. **$E_2$.** $C$ goes to $D$, alone in its class; $A$, $B$, $X$ go to $B$, $C$, $X$, all in $\{A, B, C, X\}$. $C$ splits off: $\{E\}, \{D\}, \{C\}, \{A, B, X\}$.
4. **$E_3$.** $B$ goes to $C$; $A$ and $X$ go to $B$ and $X$. $B$ splits off: $\{E\}, \{D\}, \{C\}, \{B\}, \{A, X\}$.
5. **$E_4$.** $A$ goes to $B$, $X$ goes to $X$: different classes. $\{A\}$ and $\{X\}$ split.
6. **$E_5$.** Every class has one state: no change, stop.

**Check.** The levels match the separating strings: $D$ leaves at level 1 because $0$ takes $D$ to $E$; $A$ leaves $X$ at level 4 because $0000$ takes $A$ to $E$ while $X$ never accepts. And $A \equiv_2 B$, $A \not\equiv_3 B$ agrees with Slide 10.

**Answer.** Five rounds of splitting, $E_0$ to $E_4$, then $E_5 = E_4$. All 6 states stay apart, so this DFA is already **minimal, with 6 states**.
:::

:::question Why stopping is safe {#l10-q-why-stop}
Slide 17 says the algorithm can stop as soon as $E_k = E_{k+1}$. A classmate worries that a split might still appear at a later level, as in the chain of Slide 10 where $A$ and $B$ only separate at length 3. Explain why stopping is safe, and why the chain is no counterexample.
:::

:::solution
**Answer.** $E_{k+2}$ is computed from $E_{k+1}$ by the same rule that computed $E_{k+1}$ from $E_k$. If $E_{k+1} = E_k$, the input is the same, so the output is the same: $E_{k+2} = E_{k+1}$. By the same argument every later level equals $E_k$. In the chain, the classes change at every level until $A$ and $B$ separate, so the algorithm never stops early there.

**Why.**

1. Refinement uses the fixed moves $\delta$ and the classes of the current level.
2. So $E_{k+1}$ is a function of $E_k$ alone. If $E_{k+1} = E_k$, applying the same function again gives $E_{k+2} = E_{k+1} = E_k$.
3. In the completed chain ({{q:l10-q-chain-levels}}), the levels are all different: $E_1$ splits off $D$, $E_2$ splits off $C$, $E_3$ splits off $B$. A long separating string shows up as a long run of levels that keep changing, never as a level that repeats and then changes.
4. For example $E_2$ there is $\{E\}, \{D\}, \{C\}, \{A, B, X\}$, and $E_3$ differs from it, so the algorithm does not stop at $k = 2$.

**Common wrong answer.** "Stop when a level has no class of size 1 left to check." The stopping test is that two consecutive levels are equal, whatever the class sizes.
:::

## Tutorial and Question Bank Practice {slides:none} {#l10-sheet-practice}

The tutorial and question bank problems use the methods from this chapter.

:::question Distinguishability table {#l10-q-t4-1a}
From Tutorial 4, Question 1a. Draw the table of distinguishabilities for this DFA. The start is $q_1$ and the accepting states are $q_3,q_6$.

| State | $0$ | $1$ |
| :- | :- | :- |
| $q_1$ | $q_2$ | $q_6$ |
| $q_2$ | $q_1$ | $q_3$ |
| $q_3$ | $q_2$ | $q_4$ |
| $q_4$ | $q_4$ | $q_2$ |
| $q_5$ | $q_4$ | $q_5$ |
| $q_6$ | $q_5$ | $q_4$ |
:::

:::solution
**Given.** The six rows specify the successor of each state on each binary symbol.

**Find.** A distinguishability table.

**Method.** Mark a pair once there is a suffix accepted from one member and rejected from the other. Prepending a symbol that leads to a marked pair extends its witness.

1. In round zero, mark every mixed pair: a pair containing one member of $\{q_3,q_6\}$ and one member of $\{q_1,q_2,q_4,q_5\}$. The suffix is $\varepsilon$.
2. With prefix $1$, either of $q_1,q_2$ reaches an accepting state, while either of $q_4,q_5$ reaches a rejecting one. Mark $(q_1,q_4),(q_1,q_5),(q_2,q_4),(q_2,q_5)$ with $1$.
3. The pair $(q_3,q_6)$ goes on $0$ to $(q_2,q_5)$, so record $01$. The pair $(q_4,q_5)$ goes on $1$ to $(q_2,q_5)$, so record $11$.
4. On $1$, the last pair $(q_1,q_2)$ reaches $(q_6,q_3)$, already separated by $01$. Record $101$.

The upper triangle contains a shortest witness in each cell. The lower triangle duplicates the same pairs.

| | $q_2$ | $q_3$ | $q_4$ | $q_5$ | $q_6$ |
| :- | :- | :- | :- | :- | :- |
| $q_1$ | $101$ | $\varepsilon$ | $1$ | $1$ | $\varepsilon$ |
| $q_2$ | | $\varepsilon$ | $1$ | $1$ | $\varepsilon$ |
| $q_3$ | | | $\varepsilon$ | $\varepsilon$ | $01$ |
| $q_4$ | | | | $11$ | $\varepsilon$ |
| $q_5$ | | | | | $\varepsilon$ |

**Check.** Run the longer witnesses from their two starting states. On $01$, $q_3$ visits $q_2,q_3$ while $q_6$ visits $q_5,q_5$. On $11$, $q_4$ visits $q_2,q_3$ while $q_5$ stays at $q_5$. On $101$, $q_1$ visits $q_6,q_5,q_5$ while $q_2$ visits $q_3,q_2,q_3$.

**Answer.** Every distinct pair is distinguishable, with witnesses shown in the table.
:::

:::question Minimum-state equivalent DFA {#l10-q-t4-1b}
From Tutorial 4, Question 1b. Construct the minimum-state equivalent DFA for the machine in {{q:l10-q-t4-1a}}.
:::

:::solution
**Given.** In state order $q_1$ through $q_6$, the $0$ successors are $q_2,q_1,q_2,q_4,q_4,q_5$ and the $1$ successors are $q_6,q_3,q_4,q_2,q_5,q_4$. Start at $q_1$ and accept at $q_3,q_6$.

**Find.** The minimal machine, including its transitions.

**Method.** Retain reachable states and collapse those whose future acceptance agrees for every suffix.

1. From $q_1$ reach $q_1,q_2,q_3,q_4,q_5,q_6$ using $\varepsilon,0,01,11,10,1$, respectively.
2. Initial classes are $36$ and $1245$, with digits standing for state indices. After testing one symbol, the accepting class stays intact. In the rejecting class, $q_1,q_2$ go to an accepting state on $1$, and $q_4,q_5$ do not. This gives $36,12,45$.
3. Test successors against these three classes. In $36$ the $0$ successors lie in $12$ and $45$. In $45$ the $1$ successors lie in $12$ and $45$. In $12$ the $0$ successors stay in $12$ and the $1$ successors lie in $36$. The new classes are $3,6,12,4,5$.
4. In $12$ the $1$ successors now go to separate classes $6$ and $3$. This splits the last pair. The quotient retains the original transition table.

| State | $0$ | $1$ |
| :- | :- | :- |
| $q_1$ (start) | $q_2$ | $q_6$ |
| $q_2$ | $q_1$ | $q_3$ |
| $q_3$ (accept) | $q_2$ | $q_4$ |
| $q_4$ | $q_4$ | $q_2$ |
| $q_5$ | $q_4$ | $q_5$ |
| $q_6$ (accept) | $q_5$ | $q_4$ |

**Check.** The witnesses in {{q:l10-q-t4-1a}} give a separate lower bound: the six reachable prefixes must reach different states since each pair has different acceptance on an extension. For example, $01$ goes $q_1,q_2,q_3$ and accepts. The input $10$ goes $q_1,q_6,q_5$ and rejects.

**Answer.** The given DFA already has the minimum of **6 states**.
:::

:::question Prefix with length divisible by three {#l10-q-rq-a6}
From Practice Questions on Regular Languages, first list, Question 6. Find the number of states in a minimal DFA over $\{0,1\}$ that accepts strings starting with $10$ and having length congruent to $0\bmod 3$.
:::

:::solution
**Given.** Two initial symbols are prescribed and the whole length is counted modulo 3.

**Find.** The least possible state count.

**Method.** Verify the prefix before entering a three-state length cycle.

1. Let $S$ expect the first $1$, and $I$ expect the following $0$. If either expectation fails, enter a rejecting state $X$ that cannot recover. After $10$ the length is 2, so enter $R_2$. In $R_i$, the verified prefix is in place and the current length has residue $i$.

| State | $0$ | $1$ |
| :- | :- | :- |
| $S$ (start) | $X$ | $I$ |
| $I$ | $R_2$ | $X$ |
| $R_0$ (accept) | $R_1$ | $R_1$ |
| $R_1$ | $R_2$ | $R_2$ |
| $R_2$ | $R_0$ | $R_0$ |
| $X$ | $X$ | $X$ |

2. The visits on $101$ are $S,I,R_2,R_0$, accepting. The visits on $110$ are $S,I,X,X$, rejecting.
3. Reach $S,I,R_2,R_0,R_1,X$ with $\varepsilon,1,10,100,1000,0$. The shortest accepting suffix lengths from those states are $3,2,1,0,2,\infty$, where $\infty$ means no accepting suffix. These lengths separate all reachable pairs except $(I,R_1)$. That pair is separated by $10$, which accepts from $R_1$ but enters $X$ on the first symbol from $I$.

**Check.** Prefix testing and length testing agree with direct membership. In particular $10$ clears the prefix but ends at residue 2, and $000$ clears the length test but fails the prefix. Each belongs to a different rejecting state in the table.

**Answer.** **6 states**.
:::

{{fig:l10-rq-a18-source}} shows the drawing supplied with the question.

:::diagram l10-rq-a18-source
Seven-state DFA from the first list, Question 18.
:::

:::explain
Start at $1$ on the left. The $a$ and $b$ branches first reach $2$ and $3$. The double circle on the right is state $6$. Its $a$ edge curves back to $4$.
:::

:::question Minimizing the seven-state machine {#l10-q-rq-a18}
From Practice Questions on Regular Languages, first list, Question 18. Find a minimum equivalent finite automaton for {{fig:l10-rq-a18-source}}.
:::

:::solution
**Given.** The start is state $1$, state $6$ accepts, and the table gives the picture's successors.

| State | $a$ | $b$ |
| :- | :- | :- |
| $1$ | $2$ | $3$ |
| $2$ | $4$ | $5$ |
| $3$ | $6$ | $7$ |
| $4$ | $4$ | $5$ |
| $5$ | $6$ | $7$ |
| $6$ | $4$ | $5$ |
| $7$ | $6$ | $7$ |

**Find.** A minimum equivalent DFA.

**Method.** Start with acceptance classes and split them when transitions go to different classes.

1. Reach states $1$ through $7$ with $\varepsilon,a,b,aa,ab,ba,bb$, respectively.
2. Start with $\{6\}$ versus all other states. On $a$, states $3,5,7$ move to $6$, while $1,2,4$ do not. On $b$ all rejecting states go to a rejecting state.
3. Let $S=\{1,2,4\}$, $T=\{3,5,7\}$ and $F=\{6\}$. For each symbol, each member of one class has its successor in the class shown below. Thus these classes remain intact after any further tests.

| Class | $a$ | $b$ |
| :- | :- | :- |
| $S$ (start) | $S$ | $T$ |
| $T$ | $F$ | $T$ |
| $F$ (accept) | $S$ | $T$ |

4. On $ba$ the quotient goes $S,T,F$ and accepts. On $bb$ it goes $S,T,T$ and rejects.

**Check.** The source accepts precisely a final $a$ whose preceding symbol is $b$. Every $b$ enters a member of $T$, and the only edges into $6$ are $a$ edges from those states. Consequently the prefixes $\varepsilon,b,ba$ require separate states: $\varepsilon$ as suffix separates the accepting prefix and $a$ separates the two rejecting prefixes.

**Answer.** The minimum DFA has **3 states**, given by the quotient table.
:::

:::question Classes for exactly one 1 {#l10-q-rq-b5}
From Practice Questions on Regular Languages, second list, Question 5. Let $L$ be generated by $0^*10^*$ and accepted by a DFA $M$ whose states are all reachable. The equivalence relation $R(M)$ has \_\_\_\_ classes.
:::

:::solution
**Given.** The expression requires one $1$. The sheet leaves $R(M)$ undefined. For state minimization, read it as the relation that compares acceptance on every future suffix. We also consider equality of the state reached by two words.

**Find.** The number of equivalence classes.

**Method.** Associate each reachable state with the remaining language after its reaching prefix.

1. After zero $1$s, the remaining language is $0^*10^*$. It contains suffix $1$ and excludes $\varepsilon$.
2. After one $1$, the remaining language is $0^*$. It contains $\varepsilon$ and excludes suffix $1$.
3. After two or more $1$s, no suffix can restore acceptance. This remaining language excludes both witnesses. The three cases are reached by $\varepsilon,1,11$, and their remaining languages are distinct.

**Check.** The following machine tracks the count directly. On $101$ it visits $C_0,C_1,C_1,C_2$ and rejects. On $010$ the visits are $C_0,C_0,C_1,C_1$, so it accepts.

| Count state | $0$ | $1$ |
| :- | :- | :- |
| $C_0$ (start) | $C_0$ | $C_1$ |
| $C_1$ (accept) | $C_1$ | $C_2$ |
| $C_2$ | $C_2$ | $C_2$ |

If $R(M)$ instead relates words that reach the same state of the given DFA, each reachable state contributes one class. Reachability alone does not determine the count. For example, split $C_0$ into $E$ and $O$ according to whether the initial run of zeros is even or odd.

| Modified state | $0$ | $1$ |
| :- | :- | :- |
| $E$ (start) | $O$ | $C_1$ |
| $O$ | $E$ | $C_1$ |
| $C_1$ (accept) | $C_1$ | $C_2$ |
| $C_2$ | $C_2$ | $C_2$ |

Now $\varepsilon,0,1,11$ reach four different states. Both $E$ and $O$ still represent zero ones, so the language is unchanged. The word $01$ takes $E,O,C_1$ and accepts. The word $011$ continues to $C_2$ and rejects.

**Common wrong answer.** **2** for future acceptance. The zero and two-or-more cases both reject the empty suffix, but suffix $1$ distinguishes them.

**Answer.** **3 classes** under future acceptance. Under equality of reached states, the number depends on $M$.
:::

{{fig:l10-rq-b11-source}} shows the drawing supplied with the question.

:::diagram l10-rq-b11-source
Eight-state DFA from the second list, Question 11.
:::

:::explain
The start is $q_0$, at the left. The double circle is $q_3$. The long curve on the right points from $q_7$ to $q_3$. The long curve on the left points from $q_3$ back to $q_0$.
:::

:::question Minimizing the eight-state diagram {#l10-q-rq-b11}
From Practice Questions on Regular Languages, second list, Question 11. Find the minimum-state DFA equivalent to the DFA in {{fig:l10-rq-b11-source}}.
:::

:::solution
**Given.** The binary DFA starts in $q_0$. State $q_3$ is the sole accepting state.

| State | $0$ | $1$ |
| :- | :- | :- |
| $q_0$ | $q_1$ | $q_0$ |
| $q_1$ | $q_0$ | $q_2$ |
| $q_2$ | $q_3$ | $q_1$ |
| $q_3$ | $q_3$ | $q_0$ |
| $q_4$ | $q_3$ | $q_5$ |
| $q_5$ | $q_6$ | $q_4$ |
| $q_6$ | $q_5$ | $q_6$ |
| $q_7$ | $q_6$ | $q_3$ |

**Find.** The minimum equivalent DFA.

**Method.** First retain states reachable from $q_0$. Then refine by acceptance on successively longer suffixes.

1. The prefixes $\varepsilon,0,01,010$ reach $q_0,q_1,q_2,q_3$, respectively. Both successors of every one of those states stay among the four, so $q_4,q_5,q_6,q_7$ are unreachable.
2. Start with $\{q_3\}$ and $\{q_0,q_1,q_2\}$. On $0$, $q_2$ reaches acceptance while $q_0$ and $q_1$ remain rejecting. On $1$, all three go to a rejecting state. Separate $q_2$.
3. The remaining pair is $q_0,q_1$. On $1$, $q_0$ returns to $q_0$, while $q_1$ reaches the now separate $q_2$. The partition becomes discrete.

| State | $0$ | $1$ |
| :- | :- | :- |
| $q_0$ (start) | $q_1$ | $q_0$ |
| $q_1$ | $q_0$ | $q_2$ |
| $q_2$ | $q_3$ | $q_1$ |
| $q_3$ (accept) | $q_3$ | $q_0$ |

**Check.** Direct runs give $q_0,q_1,q_2,q_3$ on $010$ and $q_0,q_1,q_2,q_1$ on $011$. Starting from $q_0$ and $q_1$ separately, suffix $10$ ends in $q_1$ and $q_3$, respectively. Suffix $0$ separates $q_2$ from $q_0,q_1$, and $\varepsilon$ separates $q_3$ from the rest.

**Answer.** The minimum DFA consists of **$q_0,q_1,q_2,q_3$** with their transitions as shown.
:::

:::question Positive multiples in unary {#l10-q-rq-d8}
From Practice Questions on Regular Languages, fourth list, Question 8. Over $\{a\}$ let $L=\{a^{nk}\mid k>0\}$, with $n$ a positive integer constant. What is the minimum number of DFA states? Give the answer in terms of $k$ or $n$ as appropriate.
:::

:::solution
**Given.** The allowed lengths are the positive multiples of $n$, and $\varepsilon$ must be rejected.

**Find.** The least state count for fixed $n$.

**Method.** Use a rejecting start for length zero and then a cycle for residues of positive lengths.

1. The cycle states are $R_0,\ldots,R_{n-1}$, with $R_0$ accepting. The special start is $S$. The indexed table includes the case $n=1$.

| State | $a$ |
| :- | :- |
| $S$ (start) | $R_{1\bmod n}$ |
| $R_i$ for $0\le i<n$ | $R_{(i+1)\bmod n}$ |

2. The input $a^n$ takes one step to $R_{1\bmod n}$ and advances one residue per remaining symbol to $R_0$. For example at $n=3$, $aaa$ runs $S,R_1,R_2,R_0$ and accepts. At $n=3$, $aa$ runs $S,R_1,R_2$ and rejects. For $n=1$ the empty input rejects at $S$ while $a$ reaches $R_0$.
3. Reach $R_0$ with $a^n$ and every other $R_i$ with $a^i$. Their shortest accepting suffix lengths are zero for $R_0$ and $n-i$ for positive $i$. The corresponding length from $S$ is $n$. These are all distinct, so no pair can merge.

**Check.** Among the prefixes $\varepsilon,a,\ldots,a^n$, a pair with distinct residues is separated by completing the positive-length member of the pair to the next multiple, using the empty suffix if it already accepts. The remaining pair $\varepsilon$ and $a^n$ is separated by the empty suffix.

**Answer.** **$n+1$ states**.
:::

:::question Permutation products {#l10-q-rq-d16}
From Practice Questions on Regular Languages, fourth list, Question 16. Let $\Sigma$ be the set of all bijections of $\{1,2,3,4,5\}$ to itself, and let $\mathrm{id}(j)=j$ for each $j$. For $x=x_1\cdots x_n\in\Sigma^n$, $n\ge0$, set $\pi(x)=x_1\circ\cdots\circ x_n$, where $\circ$ denotes composition. For $L=\{x\in\Sigma^*\mid \pi(x)=\mathrm{id}\}$, the minimum number of DFA states is \_\_\_\_.
:::

:::solution
**Given.** Each input symbol is a permutation. The empty product is $\mathrm{id}$.

**Find.** The minimum number of states.

**Method.** Store the product so far. Use a permutation that undoes the current product to test whether state merging can work.

1. The states are all permutations $g\in\Sigma$. For each state and each alphabet symbol $x$, the transition is specified by the indexed table. The product updates on the right to match the order in the question.

| State | $x\in\Sigma$ |
| :- | :- |
| $g\in\Sigma$ | $g\circ x$ |

2. Start and accept at $\mathrm{id}$. Each $g$ is reached by the one-letter word $g$. Appending $g^{-1}$ yields $\mathrm{id}$ from $g$. If $h\circ g^{-1}=\mathrm{id}$, composing on the right by $g$ gives $h=g$, so this suffix distinguishes $g$ from every different $h$.
3. Choose images of $1,2,3,4,5$ in order. There are $5,4,3,2,1$ choices because chosen images cannot be reused. Their product is $5\cdot4\cdot3\cdot2\cdot1=120$.

**Check.** For the permutation $s$ swapping $1$ and $2$ and fixing the rest, the one-symbol word $s$ runs from $\mathrm{id}$ to $s$ and rejects. On $ss$ the second swap restores every element, so the run returns to $\mathrm{id}$ and accepts. The inverse test already forces distinct states for every symbol.

**Common wrong answer.** **5**. Remembering the image of a single element can miss a swap of two different elements. For example $s$ and $\mathrm{id}$ agree on $3$ but disagree in acceptance.

**Answer.** **120 states**.
:::

:::question Second from the right {#l10-q-rq-d19}
From Practice Questions on Regular Languages, fourth list, Question 19. Construct a minimal DFA over $\{a,b\}$ for strings whose second symbol from the right is $a$.
:::

:::solution
**Given.** Acceptance depends on the last two letters, and strings shorter than two letters reject.

**Find.** A minimal DFA.

**Method.** Remember the last two letters and shift the pair as each new symbol arrives. Pad the empty initial memory with $b$s, which cannot create a false second-last $a$ before two actual symbols arrive.

| State | $a$ | $b$ |
| :- | :- | :- |
| $bb$ (start) | $ba$ | $bb$ |
| $ba$ | $aa$ | $ab$ |
| $ab$ (accept) | $ba$ | $bb$ |
| $aa$ (accept) | $aa$ | $ab$ |

1. On $bab$, the states are $bb,bb,ba,ab$ and the machine accepts. On $bba$, they are $bb,bb,bb,ba$ and it rejects. After one letter the first stored letter is still a padding $b$.
2. Each state is reachable using its pair as input. If two states differ in their first letter, the empty suffix separates them. If their first letters agree, their second letters differ. Appending $b$ moves those different letters into the first position and separates the states.

**Check.** The four possible two-letter words give two accepted endings, $aa,ab$, and two rejected endings, $ba,bb$. Appending one letter tests the old last letter, which confirms why the two rejected endings cannot be merged even though they have the same current verdict.

**Answer.** The displayed DFA is minimal with **4 states**.
:::

## Quick Revision: Minimization of DFA {slides:none} {#l10-rev-minimization}

:::recap Equivalence {#l10-rev-equivalence}
- $p \equiv q$ when, for every $w$, $\delta(p, w) \in F$ ==exactly when== $\delta(q, w) \in F$ (Slide 7's "or" should be "and"). [Equivalence](#l10-state-equivalence)
- A string that leads one to accept and the other to reject is a ==separating string==. [Equivalence](#l10-state-equivalence)
- $p \equiv_k q$: no separating string of length ==at most $k$==. [Equivalence](#l10-state-equivalence)
- In the chain, $A \equiv_2 B$ but $000$ separates them, so they are ==not 3-equivalent==. [Chain](#l10-chain)
:::

:::recap The algorithm {#l10-rev-algorithm}
- First keep only states ==reachable from the start==. [Algorithm](#l10-minimization-algorithm)
- Build $E_0$ by ==acceptance of the empty string==. Omit empty groups. [Algorithm](#l10-minimization-algorithm)
- Within a class of $E_k$, $p, q$ stay together when their successors on ==every symbol== land in the same class as each other. [Algorithm](#l10-minimization-algorithm)
- Stop when ==$E_{k+1} = E_k$==. Make one state per final class. [Algorithm](#l10-minimization-algorithm)
:::

:::recap Results {#l10-rev-results}
| DFA | States before | States after | Where |
| :- | :-: | :-: | :- |
| Slide 5 | 4 | ==3==: $[q_0q_2]$ merged | [Example](#l10-example-four) |
| Slide 12 | 3 | ==2==: $[q_1q_2]$ merged | [Three states](#l10-three-state) |
| Slide 18 | 8 | ==5==: $[q_0q_4]$, $[q_1q_7]$, $[q_5]$, $q_2$, $q_6$ after pruning $q_3$ | [Eight states](#l10-eight-state) |
| Slide 23 | 5 | ==4==: $[q_0q_2]$ merged | [Practice](#l10-q-practice) |
:::

:::terms
| Term | Also written as | Defined at | Card text |
| :- | :- | :- | :- |
| minimal DFA | minimal DFAs | #l10-why | A DFA with the fewest states among all DFAs for its language. |
| equivalent states | indistinguishable; indistinguishable states | #l10-state-equivalence | Two states from which every string gets the same answer, accept or reject. |
| distinguishable | | #l10-state-equivalence | Two states that some string separates: it is accepted from one and rejected from the other. |
| separating string | separating strings | #l10-state-equivalence | A string accepted from one of two states and rejected from the other. |
| k-equivalent | $\equiv_k$; k-equivalence | #l10-state-equivalence | Two states that no string of length at most $k$ separates. |
| extended transition function | $\delta(p, w)$ | #l10-state-equivalence | The state reached from $p$ by reading the whole string $w$; $\delta(p, \varepsilon) = p$. |
| equivalence classes | equivalence class; $E_k$ | #l10-minimization-algorithm | Maximal groups of equivalent states. At level $E_k$, members agree on tests of length at most $k$. |
| equivalence class algorithm | | #l10-minimization-algorithm | Keep reachable states and form nonempty groups by acceptance. Split by successor classes until a level repeats, then make one state per class. |
| unreachable | unreachable state | #l10-minimization-algorithm | A state that no input leads to from the start state. |
| partial DFA | | #l10-chain | A DFA drawing with some moves left out; they are understood to go to a dead state. |
| Models | | | hide |
| Conversions | | | hide |
:::
